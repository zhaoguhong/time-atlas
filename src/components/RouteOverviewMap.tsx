import type { SilkRoadView } from '../lib/silk-road-views'
import { useMemo } from 'react'
import { topicRouteById } from '../data/topic-routes'
import RouteMap from './RouteMap'

export default function RouteOverviewMap({
  routeIds,
  silkRoad,
  view,
  onSelect,
}: {
  view?: SilkRoadView
  silkRoad: boolean
  routeIds: string[]
  onSelect: (routeId: string, index: number) => void
}) {
  const routes = useMemo(
    () => routeIds.flatMap((id) => (topicRouteById.has(id) ? [topicRouteById.get(id)!] : [])),
    [routeIds],
  )
  return <RouteMap silkRoad={silkRoad} routes={routes} overview view={view} onSelect={onSelect} />
}
