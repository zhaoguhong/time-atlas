import type { TopicRoute, TopicRouteStop } from '../data/topic-routes'
import { placeById } from './exploration'
import { shortMapLabel } from './map-labels'

// Link only reviewed personal chronology entries. A place name in a narrative,
// a nearby coordinate or a route's reference point (e.g. Zhang Qian's capital)
// does not establish a visit. The original locations and dates stay on each stop.
export const comparisonCities: Record<string, Record<string, string[]>> = {
  nanjing: {
    金陵: ['sushi-jinling'],
    建康: ['liqingzhao-record-jiankang-south', 'liqingzhao-record-jiankang-illness'],
    江宁: ['kangxi-nanjing-1684', 'kangxi-nanjing-1699'],
    南京: [
      'kangxi-nanjing-1689',
      'zhenghe-record-first-return',
      'zhenghe-record-ceylon-captives',
      'zhenghe-record-fourth-return',
      'zhenghe-record-nanjing-guard',
    ],
  },
  hangzhou: {
    杭州: ['sushi-hangzhou-first', 'sushi-hangzhou-second', 'sushi-sudi', 'kangxi-hangzhou-1699'],
    临安: ['liqingzhao-record-linan'],
  },
  changan: {
    长安: [
      'sushi-changan-1064',
      'xuanzang-record-changan-depart',
      'xuanzang-record-changan-return',
      'q318998-record-changan-return',
      'q318998-record-changan',
      'q318998-record-changan-death',
      'libai-record-changan',
      'libai-record-leave-changan',
    ],
    西安: ['kangxi-xian-1703', 'linzexu-record-xian-depart'],
  },
  shaoxing: {
    越州: ['liqingzhao-record-yue-first', 'liqingzhao-record-yue-return', 'q714061-record-yuezhou'],
    绍兴: ['kangxi-shaoxing', 'wangyangming-record-shaoxing'],
  },
}

const nameOf = (stop: TopicRouteStop) => shortMapLabel(stop.name)

export function comparePersonTracks(routes: TopicRoute[], matchCity: boolean) {
  const cities = Object.entries(comparisonCities).flatMap(([id, aliases]) => {
    const columns = routes.map(({ stops }) =>
      stops.filter((stop) => stop.sources.length && aliases[nameOf(stop)]?.includes(stop.id)),
    )
    if (columns.some((column) => !column.length) || new Set(columns.flat().map(nameOf)).size < 2)
      return []
    return [{ name: placeById.get(id)!.name, columns }]
  })
  // A city can include both shared and unshared names (南京 and 江宁).
  // Consume its matched stops once, then apply the original name comparison.
  const grouped = new Set(matchCity ? cities.flatMap(({ columns }) => columns.flat()) : [])
  const remaining = routes.map(({ stops }) => stops.filter((stop) => !grouped.has(stop)))
  const [left, right] = remaining.map((stops) => new Set(stops.map(nameOf)))
  const shared = new Set([...left].filter((name) => right.has(name)))
  const names = [...shared].map((name) => ({
    name,
    columns: remaining.map((stops) => stops.filter((stop) => nameOf(stop) === name)),
  }))
  const other = remaining.map((stops) => stops.filter((stop) => !shared.has(nameOf(stop))))
  return { cities: matchCity ? cities : [], available: cities.length, names, other }
}
