"""Build the Qinling elevation grid and cartographic figures from integer elevation observations.
Run from the repository root. Raw elevation requests stay under data/raw/.
"""

import argparse
import heapq
import itertools
import json
import math
from pathlib import Path

import numpy as np

import terrain_grid

LOCK = Path('data/expedition/terrain.lock.json')
CACHE = Path('data/raw/expedition')
ZOOM = 10
CENTER = (107.30, 33.68)
SIDE = 277  # kilometres
PX = 1920
GRID = 321
KM = np.array([111.195 * math.cos(math.radians(CENTER[1])), 111.195])
OUTPUT = Path('public/images/topic-films/expedition')


def read_dem(initialize_lock):
    dem = terrain_grid.read_dem(
        initialize_lock, lock=LOCK, cache=CACHE, center=CENTER, side=SIDE, zoom=ZOOM, px=PX
    )
    if np.min(dem) < 0 or not 3400 < np.max(dem) < 4000:
        raise ValueError('Unexpected Qinling elevation range')
    return dem


def plot_relief(field):
    OUTPUT.mkdir(parents=True, exist_ok=True)
    terrain_grid.plot_relief(
        field,
        side=SIDE,
        grid_size=GRID,
        photo=OUTPUT / 'qinling.webp',
        terrain=Path('public/data/expedition-terrain.bin'),
    )


def draw_corridor(dem, a, b):
    """Interpolate a diagram through the lower surrounding terrain between two editorial anchors.

    This geometry is only for display. Neither slope nor the computed path length is a claim about
    the course, gradient, surfaces, capacity or travel time of an ancient road.
    """
    cell = SIDE / (PX - 1)
    ax, ay = np.rint(np.asarray(a) / cell + (PX - 1) / 2).astype(int)
    bx, by = np.rint(np.asarray(b) / cell + (PX - 1) / 2).astype(int)
    pad = round(7 / cell)
    west = int(min(ax, bx) - pad)
    north = int(min(ay, by) - pad)
    if west < 0 or north < 0 or max(ax, bx) + pad > PX or max(ay, by) + pad > PX:
        raise ValueError('Route anchors outside the source grid')
    terrain = dem[north : max(ay, by) + pad, west : max(ax, bx) + pad]
    h, w = terrain.shape
    low = terrain.min()
    values = terrain.ravel().tolist()
    source = int((ay - north) * w + ax - west)
    goal = int((by - north) * w + bx - west)
    visited = [False] * (w * h)
    previous = [-1] * (w * h)
    costs = [math.inf] * (w * h)
    costs[source] = 0.0
    pending = [(0.0, source)]
    directions = [
        (dy * w + dx, math.hypot(dx, dy)) for dx in [-1, 0, 1] for dy in [-1, 0, 1] if dx or dy
    ]
    low = float(low)
    while pending:
        cost, here = heapq.heappop(pending)
        if visited[here]:
            continue
        visited[here] = True
        if here == goal:
            break
        row, col = divmod(here, w)
        if row <= 0 or row >= h - 1 or col <= 0 or col >= w - 1:
            continue
        for shift, length in directions:
            nxt = here + shift
            if visited[nxt]:
                continue
            diff = abs(values[here] - values[nxt])
            friction = 1 + (values[nxt] - low) / 430
            price = cost + length * friction + diff * 0.095 + (diff / 34) ** 2 / length
            if price < costs[nxt]:
                previous[nxt] = here
                costs[nxt] = price
                heapq.heappush(pending, (price, nxt))
    if not visited[goal] or source == goal:
        raise ValueError('Could not trace a route between distinct anchors')
    coords = []
    while goal >= 0:
        row, col = divmod(goal, w)
        coords.append((col + west, row + north))
        goal = previous[goal]
    line = (np.array(coords[::-1]) - (PX - 1) / 2) * cell
    line[0], line[-1] = a, b
    return line


def route_data(dem):
    data = json.loads(Path('data/expedition/places.json').read_text())
    coordinates = {place: record['point'] for place, record in data.items()}
    # Approximate valley mouths at the Shimen and Shitou River dams.
    # Modern pass survey: Jian Jin-song, Bulletin of Chinese, 50 (2011), p.232.
    coordinates['褒谷口'] = [106.957, 33.208]
    coordinates['五里坡'] = [107 + 25 / 60 + 42.48 / 3600, 34 + 3 / 60 + 35.57 / 3600]
    coordinates['斜峪关'] = [107.65, 34.16667]
    valley = [
        '褒谷口',
        '马道',
        '武关驿',
        '江口',
        '王家堎',
        '太白',
        '五里坡',
        '桃川',
        '鹦鸽',
        '斜峪关',
    ]
    basin = {'汉中': 15, '勉县': 32, '城固': 41}

    def project(place):
        return (np.asarray(coordinates[place]) - CENTER) * KM * [1, -1]

    def segment(start, end):
        return draw_corridor(dem, project(start), project(end))

    def describe(line, distance):
        lengths = np.r_[0, np.linalg.norm(np.diff(line, axis=0), axis=1).cumsum()]
        km = np.linspace(0, lengths[-1], round(distance * 2) + 1)
        x = np.interp(km, lengths, line[:, 0])
        y = np.interp(km, lengths, line[:, 1])
        col, row = np.rint(np.array([x, y]) * (PX - 1) / SIDE + (PX - 1) / 2).astype(int)
        elevations = dem[row, col]
        return [
            [round(float(e), 2), round(float(s), 2), round(float(z))]
            for e, s, z in zip(x, y, elevations)
        ]

    legs = [segment(p, q) for p, q in itertools.pairwise(valley)]
    length = np.cumsum([0] + [np.linalg.norm(np.diff(line, axis=0), axis=1).sum() for line in legs])
    # Only the overall 235 km between the two mouths comes from the local gazetteer.
    km = np.rint(length * 235 / length[-1]).astype(int)
    exit_leg = segment('斜峪关', '五丈原')
    positions = [{'name': name, 'km': int(d)} for name, d in zip(valley, km)]
    positions.append({'name': '五丈原', 'km': 250})
    main = describe(np.concatenate([line[:-1] for line in legs] + [legs[-1][-1:]]), 235)
    main += describe(exit_leg, 15)[1:]
    feeders = {place: describe(segment(place, '褒谷口'), d) for place, d in basin.items()}
    print(f'Display line {length[-1]:.1f} km. Valley model distance 235 km.')
    print([(stop['name'], stop['km'], main[2 * stop['km']][2]) for stop in positions])
    print('Valley profile', min(z for _, _, z in main), max(z for _, _, z in main))
    return {
        'size': GRID,
        'km': SIDE,
        'center': CENTER,
        'scale': KM.tolist(),
        'feeders': feeders,
        'main': main,
        'stops': positions,
    }


def build(initialize_lock=False):
    grid = read_dem(initialize_lock)
    # Reject isolated low samples well below their immediate surroundings in the Han basin.
    damaged = grid < 240
    if damaged.any():
        local = terrain_grid.blur(grid, 4)
        if np.any(local[damaged] < 300):
            raise ValueError('Low terrain is not isolated; inspect elevation inputs')
        print('Replaced anomalous isolated lows:', int(damaged.sum()))
        grid[damaged] = local[damaged]
    output = route_data(grid)
    plot_relief(grid)
    Path('src/data/generated/expedition.json').write_text(
        json.dumps(output, separators=(',', ':'), ensure_ascii=False) + '\n'
    )


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument(
        '--lock', action='store_true', help='Record the tile checksums on first import.'
    )
    args = parser.parse_args()
    build(initialize_lock=args.lock)
