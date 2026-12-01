"""Build local Web Mercator relief tiles from Natural Earth's HYP_HR_SR_W.zip (Pillow)."""
import hashlib
import math
from pathlib import Path
import shutil
import sys
import tempfile
import zipfile

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "public/images/terrain"
SOURCE_SHA256 = "24ce0f166880a2f80f96383be5528304c62363d5024bf55405c7845430e3af4d"
SIZE = 512


def tile_range(zoom):
    n = 2 ** zoom
    if zoom <= 2:
        return range(n), range(n)

    def x(lng):
        return math.floor((lng + 180) * n / 360)

    def y(lat):
        return math.floor((1 - math.asinh(math.tan(math.radians(lat))) / math.pi) * n / 2)

    return range(x(-24), x(136) + 1), range(y(52), y(-40) + 1)


def build(source):
    for zoom in range(6):
        world = SIZE * 2 ** zoom
        level = source.resize((world, world // 2), Image.Resampling.LANCZOS, reducing_gap=2)
        xs, ys = tile_range(zoom)
        for y in ys:
            def source_row(pixel):
                lat = math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * (y * SIZE + pixel) / world))))
                return (90 - lat) * world / 360

            for x in xs:
                left, right = x * SIZE, (x + 1) * SIZE
                mesh = []
                for top in range(0, SIZE, 8):
                    a, b = source_row(top), source_row(top + 8)
                    mesh.append(((0, top, SIZE, top + 8), (left, a, left, b, right, b, right, a)))
                tile = level.transform((SIZE, SIZE), Image.Transform.MESH, mesh, Image.Resampling.BICUBIC)
                directory = OUTPUT / str(zoom) / str(x)
                directory.mkdir(parents=True, exist_ok=True)
                tile.save(directory / f"{y}.webp", quality=82, method=5)


if __name__ == "__main__":
    archive = Path(sys.argv[1])
    with archive.open("rb") as stream:
        if hashlib.file_digest(stream, "sha256").hexdigest() != SOURCE_SHA256:
            raise SystemExit("Unexpected Natural Earth raster archive")
    with zipfile.ZipFile(archive) as source, tempfile.TemporaryFile() as tif:
        with source.open("HYP_HR_SR_W.tif") as stream:
            shutil.copyfileobj(stream, tif)
        tif.seek(0)
        Image.MAX_IMAGE_PIXELS = 21600 * 10800
        with Image.open(tif) as img:
            build(img)
