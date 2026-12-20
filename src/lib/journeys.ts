import { prepareQuery, type SearchQuery } from './search-text'
import { personSearchRank } from './search'
import type { FeatureCollection, LineString } from 'geojson'
import type { HistoryEvent, JourneyNode, JourneyView, Person, PersonJourney } from '../types'
import { clampYear, eventHasCertainYear, formatYear, MAX_YEAR, toOrdinal } from './history'
import { eventRegion } from './time-pillar'
import { periods } from '../data/periods'
import { shortMapLabel } from './map-labels'
import { splitMapLeg } from './topic-routes'

/** Genuine catalogue events around the observation year, separate from activity records. */
export function journeyEraEvents(
  events: HistoryEvent[],
  personId: string,
  year: number,
  location: string,
) {
  const place = shortMapLabel(location)
  const observation = toOrdinal(year)
  const nearby = events
    .map((event) => ({
      event,
      distance: Math.max(
        toOrdinal(event.year) - observation,
        observation - toOrdinal(event.endYear ?? event.year),
        0,
      ),
      personal: event.people.includes(personId),
      local: place.length > 0 && event.location.includes(place),
    }))
    .filter((item) => item.distance <= 5)
  nearby.sort(
    (a, b) =>
      a.distance - b.distance ||
      Number(b.personal) - Number(a.personal) ||
      Number(b.local) - Number(a.local) ||
      b.event.importance - a.event.importance ||
      a.event.year - b.event.year ||
      a.event.id.localeCompare(b.event.id),
  )
  const groups = {
    china: { title: `${formatYear(year)} · 中国史`, events: [] as HistoryEvent[] },
    world: { title: `${formatYear(year)} · 世界史`, events: [] as HistoryEvent[] },
    uncertainChina: { title: '中国史 · 约略或有争议的纪年', events: [] as HistoryEvent[] },
    uncertainWorld: { title: '世界史 · 约略或有争议的纪年', events: [] as HistoryEvent[] },
    context: { title: '跨越这一年的史事', events: [] as HistoryEvent[] },
    nearby: { title: `${formatYear(year)}前后五年的史事`, events: [] as HistoryEvent[] },
  }
  for (const { event, distance } of nearby) {
    if (distance) groups.nearby.events.push(event)
    else if (event.endYear && event.endYear !== event.year) groups.context.events.push(event)
    else {
      const china = eventRegion(event) === 'china'
      const section = eventHasCertainYear(event)
        ? china
          ? groups.china
          : groups.world
        : china
          ? groups.uncertainChina
          : groups.uncertainWorld
      section.events.push(event)
    }
  }
  // Keep the five-year fallback for years without an overlapping record.
  const current = [
    groups.china,
    groups.world,
    groups.uncertainChina,
    groups.uncertainWorld,
    groups.context,
  ].filter((group) => group.events.length)
  return current.length ? current : groups.nearby.events.length ? [groups.nearby] : []
}

export function activeJourneyNode(nodes: JourneyNode[], year: number, selectedId?: string | null) {
  const selected = nodes.find((node) => node.id === selectedId && node.year === year)
  return selected ?? nodes.filter((node) => node.year <= year).at(-1) ?? null
}
export function visibleJourneyNodes(view: JourneyView) {
  if (view.overview || view.showFuture) return view.nodes
  const index = view.nodes.findIndex((node) => node.id === view.activeId)
  return index < 0 ? [] : view.nodes.slice(0, index + 1)
}
export function journeyGap(nodes: JourneyNode[], index: number) {
  return index > 0 ? toOrdinal(nodes[index].year) - toOrdinal(nodes[index - 1].year) : 0
}
export function journeySegments(view: JourneyView): FeatureCollection<LineString> {
  const nodes = visibleJourneyNodes(view)
  const activeIndex = view.nodes.findIndex((node) => node.id === view.activeId)
  const features: FeatureCollection<LineString>['features'] = []
  for (let index = 1; index < nodes.length; index++) {
    const from = nodes[index - 1],
      to = nodes[index]
    if (to.breakBefore) continue
    if (from.coordinates.every((value, dimension) => value === to.coordinates[dimension])) continue
    const status =
      view.overview || index < activeIndex ? 'past' : index === activeIndex ? 'current' : 'future'
    // Direction follows the source's chronological order, including repeated cities.
    for (const coordinates of splitMapLeg(from.coordinates, to.coordinates)) {
      features.push({
        type: 'Feature',
        properties: {
          fromId: from.id,
          toId: to.id,
          fromYear: from.year,
          toYear: to.year,
          status,
          focused: activeIndex >= 0,
        },
        geometry: { type: 'LineString', coordinates },
      })
    }
  }
  return { type: 'FeatureCollection', features }
}
export function journeyEvents(nodes: JourneyNode[], personId: string): HistoryEvent[] {
  return nodes.map((node) => ({
    ...node,
    category: '文化',
    background: node.summary,
    impact: '',
    people: [personId],
    importance: 5,
  }))
}
export function personFocusYear(
  person: Person,
  year: number,
  journey?: PersonJourney,
  maximum = MAX_YEAR,
  related: readonly HistoryEvent[] = [],
) {
  const era = periods.find((period) => period.id === person.era)
  const inLife =
    (person.birth === null || year >= person.birth) &&
    (person.death === null || year <= person.death)
  const completeDates = person.birth !== null && person.death !== null
  if (inLife && (completeDates || (era && year >= era.from && year <= era.to))) return year
  // A related event anchors the view only. It cannot supply a lifespan or a journey stop.
  if (
    inLife &&
    related.some((event) => event.year <= year && year <= (event.endYear ?? event.year))
  )
    return year
  const anchor = journey?.nodes[0]?.year ?? person.birth ?? person.death ?? era?.focus
  if (anchor !== undefined) return clampYear(anchor, maximum)
  const dates = related.map((event) => event.year).filter((date) => date <= maximum)
  return dates.length ? Math.min(...dates) : clampYear(year, maximum)
}
export function matchesPerson(person: Person, query: string | SearchQuery) {
  return (
    personSearchRank(person, typeof query === 'string' ? prepareQuery(query) : query) !== undefined
  )
}
