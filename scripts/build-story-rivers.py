"""Rebuild simplified modern river reference lines (Natural Earth 1:10m)."""

import json
from pathlib import Path

from shapely.geometry import box, shape
from shapely.ops import linemerge

from natural_earth import features

RIVERS = {1: 'yangtze', 18: 'yangtze', 270: 'han', 873: 'wei', 95: 'yellow', 538: 'jialing', 15: 'jinsha',
          66: 'yellow-upper', 458: 'huai'}


def lines():
    region = box(99, 24, 124, 40)
    items = {name: [] for name in RIVERS.values()}
    for feature in features('ne_10m_rivers_lake_centerlines.geojson'):
        name = RIVERS.get(feature['properties']['rivernum'])
        if not name:
            continue
        # Only the middle reach is used at Heyang. Do not draw today's lower
        # course through a story about the Tang.
        area = {
            'yellow': box(109, 33, 114.6, 36.6),
            'yellow-upper': box(94, 31, 112, 42),
        }.get(name, region)
        clipped = shape(feature['geometry']).intersection(area)
        items[name].extend(clipped.geoms if hasattr(clipped, 'geoms') else [clipped])
    for name, segments in items.items():
        if not segments:
            raise ValueError(f'Missing river in the selected area: {name}')
        merged = linemerge(segments).simplify(0.009)
        for line in getattr(merged, 'geoms', [merged]):
            if line.length > 0.025:
                yield {
                    'river': name,
                    'points': [[round(x, 4), round(y, 4)] for x, y in line.coords],
                }


if __name__ == '__main__':
    output = Path('src/data/generated/story-rivers.json')
    output.write_text(json.dumps(list(lines()), separators=(',', ':')) + '\n')
