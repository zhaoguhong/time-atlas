"""Load pinned Terrarium samples and draw shaded relief on a local kilometre grid."""

import datetime
import hashlib
import io
import json
import math
import subprocess
from concurrent.futures import ThreadPoolExecutor

import numpy as np
from PIL import Image

BASE = 'https://elevation-tiles-prod.s3.amazonaws.com/terrarium/'


def world(lon, lat, zoom):
    n = 256 * 2**zoom
    return (
        (lon + 180) / 360 * n - 0.5,
        (1 - np.arcsinh(np.tan(np.radians(lat))) / np.pi) / 2 * n - 0.5,
    )


def get_tile(name, locked, cache):
    path = cache / name
    if path.exists():
        data = path.read_bytes()
    else:
        path.parent.mkdir(parents=True, exist_ok=True)
        for _ in range(3):
            reply = subprocess.run(
                [
                    'curl',
                    '--fail',
                    '--silent',
                    '--show-error',
                    '--location',
                    '--max-time',
                    '45',
                    BASE + name,
                ],
                capture_output=True,
                check=False,
            )
            log = {
                'url': BASE + name,
                'time': datetime.datetime.now(datetime.UTC).isoformat(),
                'exit': reply.returncode,
                'bytes': len(reply.stdout),
                'sha256': hashlib.sha256(reply.stdout).hexdigest()
                if reply.returncode == 0
                else None,
                'error': reply.stderr.decode(errors='replace'),
            }
            with (cache / 'attempts.jsonl').open('a') as stream:
                stream.write(json.dumps(log) + '\n')
            if not reply.returncode:
                break
        reply.check_returncode()
        data = reply.stdout
    digest = hashlib.sha256(data).hexdigest()
    if locked is not None and locked.get(name) != digest:
        raise ValueError('Unpinned or changed elevation tile: ' + name)
    with Image.open(io.BytesIO(data)) as raw:
        if raw.size != (256, 256) or raw.mode != 'RGB':
            raise ValueError('Expected 256x256 Terrarium RGB data: ' + name)
        rgb = np.asarray(raw).astype(np.float32)
    if not path.exists():
        path.write_bytes(data)
    return name, digest, rgb[:, :, 0] * 256 + rgb[:, :, 1] + rgb[:, :, 2] / 256 - 32768


def read_dem(initialize_lock, *, lock, cache, center, side, zoom, px, attribution=None):
    km = np.array([111.195 * math.cos(math.radians(center[1])), 111.195])
    lock.parent.mkdir(parents=True, exist_ok=True)
    # A local, equally spaced equirectangular grid keeps distances comparable in the relief view.
    axis = (np.arange(px) / (px - 1) - 0.5) * side
    x, y = world(center[0] + axis / km[0], center[1] - axis / km[1], zoom)
    tx = range(int(x[0] // 256), int((x[-1] + 1) // 256) + 1)
    ty = range(int(y[0] // 256), int((y[-1] + 1) // 256) + 1)
    names = [f'{zoom}/{i}/{j}.png' for j in ty for i in tx]
    locked = json.loads(lock.read_text())['sha256'] if lock.exists() else None
    if locked is None and not initialize_lock:
        raise ValueError('Missing terrain source lock. Inspect the source before using --lock.')
    samples = np.empty((len(ty) * 256, len(tx) * 256), dtype=np.float32)
    hashes = {}
    with ThreadPoolExecutor(max_workers=5) as pool:
        for index, (name, digest, grid) in enumerate(
            pool.map(lambda n: get_tile(n, locked, cache), names)
        ):
            j, i = divmod(index, len(tx))
            samples[j * 256 : (j + 1) * 256, i * 256 : (i + 1) * 256] = grid
            hashes[name] = digest
    if locked is None:
        lock.write_text(
            json.dumps(
                {
                    'source': attribution or 'Mapzen / Tilezen Terrain Tiles · SRTM (USGS)',
                    'url': BASE,
                    'attribution': 'https://github.com/tilezen/joerd/blob/master/docs/attribution.md',
                    'sha256': hashes,
                },
                indent=2,
            )
            + '\n'
        )
    if locked is not None and hashes != locked:
        raise ValueError('Tile set differs from the lock')
    x -= tx[0] * 256
    y -= ty[0] * 256
    col = x.astype(int)
    row = y.astype(int)[:, None]
    fx = (x - col).astype(np.float32)
    fy = (y[:, None] - row).astype(np.float32)
    dem = (1 - fy) * ((1 - fx) * samples[row, col] + fx * samples[row, col + 1]) + fy * (
        (1 - fx) * samples[row + 1, col] + fx * samples[row + 1, col + 1]
    )
    print(f'{len(names)} verified tiles. Elevation {dem.min():.0f}–{dem.max():.0f} m.')
    return dem


def blur(field, radius):
    result = field
    for axis in [0, 1]:
        padded = np.pad(result, [(radius, radius) if d == axis else (0, 0) for d in [0, 1]], 'edge')
        c = padded.cumsum(axis=axis, dtype=np.float64)
        idx = np.arange(result.shape[axis])
        a = c.take(idx + 2 * radius, axis)
        b = c.take(np.maximum(idx - 1, 0), axis)
        if axis == 0:
            b[0, :] = 0
        else:
            b[:, 0] = 0
        result = ((a - b) / (2 * radius + 1)).astype(np.float32)
    return result


def plot_relief(field, *, side, grid_size, photo, terrain, steps=None, tints=None, water=None):
    px = field.shape[0]
    # Hypsometric tints plus multi-scale NW illumination. The grid is data, not a satellite photograph.
    scale = side * 1000 / (px - 1)
    steps = steps or [200, 400, 600, 800, 1000, 1250, 1500, 1750, 2050, 2350, 2700, 3150, 3650, 4200]
    tints = tints or [
        '#7cad9e',
        '#86b2a0',
        '#92b597',
        '#a4b98b',
        '#b8c497',
        '#c8c699',
        '#d5c396',
        '#dcbb90',
        '#d1aa84',
        '#c79a7d',
        '#b78e78',
        '#c1a799',
        '#eee3d7',
        '#faf6ec',
    ]
    rgb = np.array([[int(t[i : i + 2], 16) for i in (1, 3, 5)] for t in tints])
    light = 0
    for weight, heights, exaggeration in [
        (0.46, field, 2.2),
        (0.34, blur(field, 3), 2.6),
        (0.20, blur(field, 12), 5.2),
    ]:
        dy, dx = np.gradient(heights, scale / exaggeration)
        sun = (0.88 + 0.64 * dx + 0.48 * dy) / np.sqrt(dx * dx + dy * dy + 1)
        light = light + weight * (np.maximum(-0.52, sun) - 0.88)
    shade = np.clip(1 + light * 0.76, 0.32, 1.35)
    color = np.zeros((px, px, 3), dtype=np.uint8)
    for i, ambient in enumerate([8, 28, 34]):
        channel = np.interp(field, steps, rgb[:, i])
        color[:, :, i] = np.clip(ambient + shade * (channel - ambient), 0, 255).astype(np.uint8)
    if water is not None:
        # A single sea tint, independent of the elevation source's varying
        # bathymetry coverage. Inland basins below sea level stay on land.
        color[water] = [106, 160, 182]
    Image.fromarray(color).save(photo, quality=88, method=6)
    # One metre units, little endian. A smaller grid keeps mobile vertex counts bounded.
    idx = np.rint(np.linspace(0, px - 1, grid_size)).astype(int)
    mesh = np.rint(blur(field, 2)[np.ix_(idx, idx)]).astype('<u2')
    terrain.write_bytes(mesh.tobytes())
