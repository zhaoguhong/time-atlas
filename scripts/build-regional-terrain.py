"""Generate regional meshes and shaded relief for the interactive atlas, from Terrarium data."""
import argparse
import math
import json
from pathlib import Path

import numpy as np

import terrain_grid


def ocean_mask(area):
    import shapely
    from shapely.geometry import shape

    from natural_earth import features

    lon, lat = area['center']
    unit = 111.195
    axis = np.linspace(-0.5, 0.5, area['pixels']) * area['km']
    x = lon + axis / (unit * math.cos(math.radians(lat)))
    y = lat - axis / unit
    region = shapely.box(x[0], y[-1], x[-1], y[0])
    land = shapely.union_all([
        polygon.intersection(region)
        for polygon in (shape(f['geometry']) for f in features('ne_50m_land.geojson'))
        if region.intersects(polygon)
    ])
    shapely.prepare(land)
    sea = ~shapely.intersects_xy(land, x[None, :], y[:, None])
    if not 0.05 < sea.mean() < 0.6:
        raise ValueError('Unexpected ocean coverage')
    return sea


def build(name, area, initialize):
    directory = Path('public/images/topic-films/regions')
    directory.mkdir(parents=True, exist_ok=True)
    coast = area.get('coastal', False)
    dem = terrain_grid.read_dem(
        initialize,
        lock=Path(f'data/regions/{name}.lock.json'),
        cache=Path('data/raw/regions'),
        center=area['center'],
        side=area['km'],
        zoom=area['zoom'],
        px=area.get('pixels', 1440),
        attribution='Mapzen / Tilezen Terrain Tiles · USGS GMTED2010 & SRTM · NOAA ETOPO1' if coast else None,
    )
    water = None
    if coast:
        # These meshes are unsigned. The only transects we expose here
        # cross inland regions above sea level.
        water = ocean_mask(area)
        dem[water] = 0
        np.maximum(dem, 0, out=dem)
    # The other footprints are inland and above sea level. Reject large voids.
    # An isolated negative return would otherwise wrap in the unsigned mesh.
    bad = dem < 0
    if not np.isfinite(dem).all() or bad.mean() > 0.0005 or not 1500 < dem.max() < 9000:
        raise ValueError(f'Unexpected regional terrain for {name}')
    if bad.any():
        padded = np.pad(dem, 3, mode='edge')
        for y, x in np.argwhere(bad):
            nearby = padded[y:y + 7, x:x + 7]
            valid = nearby[nearby >= 0]
            if len(valid) < 25:
                raise ValueError(f'Insufficient neighbors for {name} {x}, {y}')
            dem[y, x] = np.median(valid)
        print(f'{name}: replaced {bad.sum()} isolated negative samples with local medians')

    terrain_grid.plot_relief(
        dem,
        side=area['km'],
        grid_size=area['size'],
        water=water,
        photo=directory / f'{name}.webp',
        terrain=Path(f'public/data/{name}-terrain.bin'),
        steps=[0, 80, 170, 350, 600, 900, 1250, 1600, 2000, 2400, 3150, 3900, 4700, 5400],
        tints=[
            '#75aa98', '#83afa0', '#9ebf9e', '#afc894', '#bcc594', '#cfc490', '#ded098',
            '#dfbe87', '#cfab78', '#be916b', '#ad8066', '#b99b88', '#e9dfd0', '#faf6ec',
        ],
    )


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--lock', action='store_true', help='Write missing tile locks')
    parser.add_argument('--area')
    args = parser.parse_args()
    areas = json.loads(Path('data/regions/areas.json').read_text())
    if args.area is not None:
        areas = {args.area: areas[args.area]}
    for region, config in areas.items():
        print(region, flush=True)
        build(region, config, args.lock)
