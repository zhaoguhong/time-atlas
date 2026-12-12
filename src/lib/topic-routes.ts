import type { TopicRoute, RouteCoordinate } from '../data/topic-routes'

export const routeColors = [
  '#a94729',
  '#376f97',
  '#72558c',
  '#477162',
  '#9a742b',
  '#984e74',
  '#087d85',
  '#5261a3',
  '#687931',
]

/** Keep a continuous west/east voyage when crossing ±180°, including the return port. */
export function routeGeometry(route: TopicRoute) {
  const stops: RouteCoordinate[] = []
  const legs: RouteCoordinate[][] = []
  let previous: RouteCoordinate | undefined
  route.stops.forEach((stop, i) => {
    const leg: RouteCoordinate[] = previous ? [previous] : []
    for (const point of [...(i ? (stop.via ?? []) : []), stop.coordinates]) {
      const longitude = previous ? longitudeNear(point[0], previous[0]) : point[0]
      previous = [longitude, point[1]]
      leg.push(previous)
    }
    stops.push(previous!)
    if (i) legs.push(leg)
  })
  return { stops, legs, line: legs.flatMap((leg, i) => (i ? leg.slice(1) : leg)) }
}

/** Keep the next point on the nearest copy of the world's longitude. */
export function longitudeNear(longitude: number, reference: number) {
  while (longitude - reference > 180) longitude -= 360
  while (longitude - reference < -180) longitude += 360
  return longitude
}

/** Split a directed segment so it can be drawn in a single world. */
export function splitMapLeg(from: RouteCoordinate, to: RouteCoordinate): RouteCoordinate[][] {
  const normalize = (x: number) => ((((x + 180) % 360) + 360) % 360) - 180
  const a: RouteCoordinate =
    from[0] >= -180 && from[0] <= 180 ? from : [normalize(from[0]), from[1]]
  const b: RouteCoordinate = [longitudeNear(to[0], a[0]), to[1]]
  if (b[0] <= 180 && b[0] >= -180) return [[a, b]]
  const edge = b[0] > 180 ? 180 : -180
  const latitude = a[1] + (b[1] - a[1]) * ((edge - a[0]) / (b[0] - a[0]))
  return [
    [a, [edge, latitude]],
    [
      [-edge, latitude],
      [normalize(b[0]), b[1]],
    ],
  ]
}

export function routeMapSegments(route: TopicRoute): RouteCoordinate[][] {
  return routeGeometry(route).legs.flatMap((leg, i) =>
    route.stops[i + 1].breakBefore
      ? []
      : leg.slice(1).flatMap((point, j) => splitMapLeg(leg[j], point)),
  )
}
