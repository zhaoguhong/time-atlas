"""Build the classroom's regional SVG from the locally cached, locked Natural Earth land."""
from pathlib import Path
import hashlib
import json
import math

from shapely import union_all
from shapely.geometry import box, shape

root = Path(__file__).resolve().parents[1]
filename = 'ne_10m_land.geojson'
locked = json.loads((root / 'data/sources.lock.json').read_text())['sources']
source = next(entry for entry in locked if entry['filename'] == filename)
raw = (root / 'data/raw' / filename).read_bytes()
if hashlib.sha256(raw).hexdigest() != source['sha256']:
    raise ValueError(f'{filename}: SHA-256 differs from data/sources.lock.json')

# Bounds of the SVG image in GrainLessonMap.tsx; include the extra land/sea
# visible at the sides of short projectors and in tall portrait layouts.
west, south, east, north = 106, 37, 128, 42
region = box(west, south, east, north)
land = union_all([shape(f['geometry']).intersection(region) for f in json.loads(raw)['features']])
land = land.simplify(0.002, preserve_topology=True).normalize()

def mercator_lat(lat):
    return math.degrees(math.asinh(math.tan(math.radians(lat))))

def x(lon):
    return 100 * (lon - west)

def y(lat):
    return 100 * (mercator_lat(north) - mercator_lat(lat))

def ring_path(ring):
    points = [f'{x(lon):.2f},{y(lat):.2f}' for lon, lat in list(ring.coords)[:-1]]
    return 'M' + ' '.join(points) + 'Z'

paths = [ring_path(ring) for poly in land.geoms for ring in [poly.exterior, *poly.interiors]]
width, height = x(east), y(south)
grid = [f'M{x(half / 2):.1f},0v{height:.2f}' for half in range(west * 2, east * 2 + 1)]
grid += [f'M0,{y(half / 2):.2f}h{width:.1f}' for half in range(south * 2, north * 2 + 1)]
svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width:.2f} {height:.2f}" preserveAspectRatio="none">
  <title>渤海湾及周边现代海岸示意</title>
  <desc>Natural Earth 1:10m 陆地。海岸按现代地理资料绘制。</desc>
  <rect width="100%" height="100%" fill="#bddcdf"/>
  <path d="{"".join(paths)}" fill="#eee9d8" fill-rule="evenodd" stroke="#58868a" stroke-width=".46" stroke-linejoin="round"/>
  <path d="{"".join(grid)}" fill="none" stroke="#66877d" stroke-opacity=".25" stroke-width=".23" stroke-dasharray="1.6 1.6"/>
</svg>
'''
(root / 'src/assets/articles/grain-lesson-coast.svg').write_text(svg, encoding='utf-8')
