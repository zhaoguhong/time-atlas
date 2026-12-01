import { layoutMapLabels } from './map-labels'
import type { Map as LibreMap } from 'maplibre-gl'

// Representative points inside Natural Earth's named geographic regions (1:10m).
const landforms: [string, number, number][] = [
  ['祁连山', 99.05, 38.02],
  ['天山', 78.76, 41.96],
  ['塔克拉玛干沙漠', 82.77, 38.91],
  ['昆仑山', 86.28, 36.4],
  ['帕米尔高原', 74.07, 38.29],
  ['喜马拉雅山', 80.47, 30.54],
]

export function addSilkRoadTerrain(map: LibreMap) {
  const tiles = [`${import.meta.env.BASE_URL}images/terrain/{z}/{x}/{y}.webp`]
  map.addSource('relief-world', { type: 'raster', tiles, tileSize: 512, maxzoom: 2 })
  map.addSource('relief-detail', {
    type: 'raster',
    tiles,
    tileSize: 512,
    minzoom: 3,
    maxzoom: 5,
    bounds: [-24, -40, 136, 52],
  })
  for (const id of ['relief-world', 'relief-detail'])
    map.addLayer({ id, type: 'raster', source: id, paint: { 'raster-fade-duration': 0 } })
}

export function styleSilkRoadTerrain(map: LibreMap, dark: boolean) {
  for (const id of ['relief-world', 'relief-detail']) {
    map.setPaintProperty(id, 'raster-brightness-max', dark ? 0.68 : 1)
    map.setPaintProperty(id, 'raster-saturation', dark ? -0.17 : -0.06)
  }
}

/** Lay out physical names and route stops together so a town never covers a mountain name. */
export function silkRoadLabelLayout(map: LibreMap): typeof layoutMapLabels {
  const labels = landforms.map(([name, lng, lat]) => {
    const element = document.createElement('span')
    element.className = 'silk-landform-name'
    element.textContent = name
    map.getCanvasContainer().append(element)
    return { element, lng, lat, width: element.offsetWidth, height: element.offsetHeight }
  })
  return (points, viewport, obstacles) => {
    const areas =
      map.getZoom() >= 1.95
        ? labels.map(({ lng, lat, width, height }) => {
            const { x, y } = map.project([lng, lat])
            return { x, y, width, height, areaLabel: true, priority: 1 }
          })
        : []
    const positions = layoutMapLabels([...points, ...areas], viewport, obstacles)
    labels.forEach(({ element }, index) => {
      const position = positions[points.length + index]
      element.hidden = !position
      if (position) element.style.transform = `translate(${position.x}px, ${position.y}px)`
    })
    return positions.slice(0, points.length)
  }
}
