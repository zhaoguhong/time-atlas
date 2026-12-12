import type { RouteCoordinate, TopicRoute } from '../data/topic-routes'
import { interpolateJourneyCoordinates } from './playback'

export const TRACK_STEP_MS = 8000
export type CompareView = 'all' | 'shared' | 'different' | 'first' | 'second'
export function compareView(value: string | null): CompareView {
  return value === 'shared' || value === 'different' || value === 'first' || value === 'second'
    ? value
    : 'all'
}

export function canReadInOrder(route?: TopicRoute) {
  return (
    !!route && !route.portsOnly && route.stops.length > 1 && !route.stops.some((s) => s.breakBefore)
  )
}

// Keep the first six seconds for reading. The remaining two follow the actual
// drawing guides in unwrapped Mercator space, including crossings of ±180°.
export function legPosition(leg: RouteCoordinate[], progress: number): RouteCoordinate {
  const y = (lat: number) => (Math.asinh(Math.tan((lat * Math.PI) / 180)) * 180) / Math.PI
  const lengths = leg
    .slice(1)
    .map(([lng, lat], i) => Math.hypot(lng - leg[i][0], y(lat) - y(leg[i][1])))
  const t = Math.max(0, Math.min(1, (progress - 0.75) * 4))
  if (!t) return leg[0]
  let remaining = t * t * (3 - 2 * t) * lengths.reduce((sum, l) => sum + l, 0)
  for (const [i, len] of lengths.entries()) {
    if (len && remaining <= len)
      return interpolateJourneyCoordinates(leg[i], leg[i + 1], remaining / len)
    remaining -= len
  }
  return leg[leg.length - 1]
}
