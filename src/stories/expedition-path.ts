import grid from '../data/generated/expedition.json'
import rivers from '../data/generated/story-rivers.json'
import type { Outcome } from '../lib/expedition'
import { projectGround, type Ground, type View } from './relief'

export function makeRoute(origin: Outcome['origin']) {
  const feeder = grid.feeders[origin]
  const offset = (feeder.length - 1) / 2
  const points = [...feeder.slice(0, -1), ...grid.main]
  const stops = [
    { name: origin as string, km: 0 },
    ...grid.stops.map((s) => ({ name: s.name, km: s.km + offset })),
  ]
  const length = (points.length - 1) / 2
  const at = (km: number) => {
    const sample = Math.max(0, Math.min(points.length - 1, km * 2))
    const i = Math.floor(sample)
    if (sample === i) return points[i]
    return points[i].map((v, j) => v + (points[i + 1][j] - v) * (sample - i))
  }
  return { origin, stops, points, length, at }
}
export type ExpeditionRoute = ReturnType<typeof makeRoute>

export function locationName({ stops }: ExpeditionRoute, km: number) {
  const stop = stops.find((s) => s.km >= km)
  if (!stop || stop.km === km) return stop?.name ?? '五丈原'
  const prior = stops[stops.indexOf(stop) - 1]
  return prior.name + '至' + stop.name + '之间'
}
export const regionalRivers = rivers
  .filter((r) => r.river === 'han' || r.river === 'wei')
  .flatMap((r) => {
    const line = r.points
      .map(([lon, lat]) => [
        (lon - grid.center[0]) * grid.scale[0],
        (grid.center[1] - lat) * grid.scale[1],
        r.river === 'han' ? 500 : 440,
      ])
      .filter(([x, y]) => Math.abs(x) < 116 && Math.abs(y) < 116)
    return line.length > 1 ? [line] : []
  })

export function frameRoute(
  points: Ground[],
  width: number,
  height: number,
  bearing: number,
  tilt: number,
): View {
  const camera = { x: 0, y: 0, zoom: 1, bearing, tilt }
  const box = { cx: 0, cy: 0, width, height }
  const projected = points.map((p) => projectGround(p, camera, box))
  const left = Math.min(...projected.map((p) => p.x)),
    right = Math.max(...projected.map((p) => p.x))
  const top = Math.min(...projected.map((p) => p.y)),
    bottom = Math.max(...projected.map((p) => p.y))
  const x = (left + right) / 2,
    y = (top + bottom) / 2 / Math.cos((tilt * Math.PI) / 180)
  const cos = Math.cos((bearing * Math.PI) / 180),
    sin = Math.sin((bearing * Math.PI) / 180)
  const zoom = Math.max(
    0.2,
    Math.min(width / Math.max(28, right - left), height / Math.max(20, bottom - top)),
  )
  return { x: x * cos + y * sin, y: y * cos - x * sin, zoom, bearing, tilt }
}
