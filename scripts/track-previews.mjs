// Small static maps keep the directory browsable without mounting one WebGL map per card.
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { decodePack } from './map-packs.mjs'

const width = 300
const height = 150
const themes = {
  people: { water: '#cadaD4', land: '#e8ecdc', stroke: '#afc4b5', ink: ['#3f6e57'] },
  voyages: {
    water: '#c6dee1',
    land: '#e9e9d7',
    stroke: '#a7c1b7',
    ink: ['#216677', '#a36637', '#75557a'],
  },
  trade: { water: '#c9ddda', land: '#f0e6d0', stroke: '#cec2a5', ink: ['#955d35', '#6b7550'] },
}

function extent(points) {
  return points.reduce(
    ([w, s, e, n], [x, y]) => [Math.min(w, x), Math.min(s, y), Math.max(e, x), Math.max(n, y)],
    [Infinity, Infinity, -Infinity, -Infinity],
  )
}

function geography(text, type) {
  const json = JSON.parse(text)
  return json.features.flatMap(({ geometry }) => {
    const parts = geometry.type.startsWith('Multi') ? geometry.coordinates : [geometry.coordinates]
    const paths = type === 'polygon' ? parts.map((polygon) => polygon[0]) : parts
    return paths.map((points) => ({ points, bounds: extent(points) }))
  })
}

// Clip closed polygons to the card before serializing, including polygons that contain it entirely.
function clipRing(points) {
  for (const [axis, edge, side] of [
    [0, -1, 1],
    [0, width + 1, -1],
    [1, -1, 1],
    [1, height + 1, -1],
  ]) {
    const clipped = []
    let old = points.at(-1)
    for (const point of points) {
      const inside = (point[axis] - edge) * side >= 0
      const wasInside = (old[axis] - edge) * side >= 0
      if (inside !== wasInside) {
        const t = (edge - old[axis]) / (point[axis] - old[axis])
        clipped.push([old[0] + t * (point[0] - old[0]), old[1] + t * (point[1] - old[1])])
      }
      if (inside) clipped.push(point)
      old = point
    }
    points = clipped
  }
  return points
}

function path(points, close = false) {
  let last,
    d = ''
  points.forEach((p, i) => {
    if (last && i !== points.length - 1 && Math.hypot(p[0] - last[0], p[1] - last[1]) < 1) return
    d += `${last ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`
    last = p
  })
  return d && close ? d + 'Z' : d
}

function preview(collection, routes, geography, routeMapSegments) {
  const theme = themes[collection.category]
  const people = collection.category === 'people'
  const central = collection.centralMeridian
  const shiftPoint = ([x, y]) => [
    central === undefined ? x : x + 360 * Math.round((central - x) / 360),
    y,
  ]
  const drawings = routes.map((route) => ({
    stops: route.stops.map((s) => shiftPoint(s.coordinates)),
    legs: route.portsOnly ? [] : routeMapSegments(route).map((leg) => leg.map(shiftPoint)),
  }))
  const [w, s, e, n] = extent(drawings.flatMap((r) => [...r.stops, ...r.legs.flat()]))
  const x0 = (w + e) / 2,
    y0 = (s + n) / 2
  const lonRatio = Math.cos((y0 * Math.PI) / 180)
  const scale = Math.min(
    (width - 38) / Math.max((e - w) * lonRatio, 1),
    (height - 32) / Math.max(n - s, 1),
  )
  const project = ([x, y]) => [
    width / 2 + (x - x0) * scale * lonRatio,
    height / 2 - (y - y0) * scale,
  ]
  const left = x0 - width / (2 * scale * lonRatio),
    right = 2 * x0 - left
  const bottom = y0 - height / (2 * scale),
    top = 2 * y0 - bottom
  function shapes(features, polygon) {
    const offsets = central === undefined ? [0] : [-360, 0, 360]
    return offsets
      .map((offset) =>
        features
          .filter(
            ({ bounds: [w, s, e, n] }) =>
              w + offset < right && e + offset > left && s < top && n > bottom,
          )
          .map(({ points }) => {
            const projected = points.map(([x, y]) => project([x + offset, y]))
            return path(polygon ? clipRing(projected) : projected, polygon)
          })
          .join(''),
      )
      .join('')
  }
  const gridStep = [1, 2, 5, 10, 15, 30, 60].find((step) => step * scale >= 27) ?? 60
  let grid = ''
  for (let lng = Math.ceil(left / gridStep) * gridStep; lng < right; lng += gridStep)
    grid += `M${project([lng, y0])[0].toFixed(1)} 0v${height}`
  for (let lat = Math.ceil(bottom / gridStep) * gridStep; lat < top; lat += gridStep)
    grid += `M0 ${project([x0, lat])[1].toFixed(1)}h${width}`
  const ink = drawings
    .map(({ stops, legs }, i) => {
      const color = theme.ink[i % theme.ink.length]
      const trace = legs.map((leg) => path(leg.map(project))).join('')
      const unique = [...new Map(stops.map((point) => [point.join(','), project(point)])).values()]
      const marks = unique
        .map(
          ([x, y]) =>
            `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${people ? 2.4 : 1.7}"/>`,
        )
        .join('')
      return `<path d="${trace}" fill="none" stroke="${color}" stroke-width="1.65" stroke-linecap="round"/><g fill="${color}" stroke="#fff9eb" stroke-width="0.85">${marks}</g>`
    })
    .join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="150" viewBox="0 0 300 150"><title>路线示意图</title><desc>自然地理参照来自 Natural Earth。圆点标出有记录的地点。</desc><rect width="300" height="150" fill="${theme.water}"/><path d="${shapes(geography.land, true)}" fill="${theme.land}" stroke="${theme.stroke}" stroke-width="0.65"/><path d="${shapes(geography.lakes, true)}" fill="${theme.water}"/><path d="${shapes(geography.rivers, false)}" fill="none" stroke="${theme.stroke}" stroke-width="0.7"/><path d="${grid}" fill="none" stroke="#76897a" stroke-width="0.45" stroke-opacity="0.36" stroke-dasharray="2 3"/>${ink}</svg>`
}

export async function prepareTrackPreviews(root, server, writeChanged) {
  const data = join(root, 'public/data')
  const packs = join(root, 'data/map-packs')
  const [manifest, packed, { trackCollections }, { routeMapSegments }] = await Promise.all([
    readFile(join(packs, 'manifest.json'), 'utf8'),
    readFile(join(packs, 'geography.br')),
    server.ssrLoadModule('/src/lib/track-atlas.ts'),
    server.ssrLoadModule('/src/lib/topic-routes.ts'),
  ])
  const metadata = JSON.parse(manifest).packs.find((entry) => entry.file === 'geography.br')
  const inputs = new Map(decodePack(packed, metadata))
  const geo = {
    land: geography(inputs.get('land.geojson'), 'polygon'),
    lakes: geography(inputs.get('lakes.geojson'), 'polygon'),
    rivers: geography(inputs.get('rivers_lake_centerlines.geojson'), 'line'),
  }
  for (const collection of trackCollections) {
    await writeChanged(
      join(data, 'track-previews', `${collection.id}.svg`),
      preview(
        collection,
        collection.category === 'people' ? collection.routes.slice(0, 1) : collection.routes,
        geo,
        routeMapSegments,
      ),
    )
    for (const route of collection.routes.filter((r) => !r.id.startsWith('life-'))) {
      await writeChanged(
        join(data, 'track-previews', `${route.id}.svg`),
        preview(collection, [route], geo, routeMapSegments),
      )
    }
  }
}
