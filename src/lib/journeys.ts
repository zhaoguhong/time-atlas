import { prepareQuery, type SearchQuery } from './search-text'
import { personSearchRank } from './search'
import type { FeatureCollection, LineString } from 'geojson'
import type { HistoryEvent, JourneyNode, JourneyView, Person, PersonJourney } from '../types'
import { clampYear, MAX_YEAR, toOrdinal } from './history'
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
  const exact = nearby.some((item) => item.distance === 0)
  return {
    exact,
    events: nearby
      .filter((item) => !exact || item.distance === 0)
      .sort(
        (a, b) =>
          a.distance - b.distance ||
          Number(b.personal) - Number(a.personal) ||
          Number(b.local) - Number(a.local) ||
          b.event.importance - a.event.importance ||
          a.event.year - b.event.year ||
          a.event.id.localeCompare(b.event.id),
      )
      .map((item) => item.event),
  }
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
) {
  const era = periods.find((period) => period.id === person.era)
  const inLife =
    (person.birth === null || year >= person.birth) &&
    (person.death === null || year <= person.death)
  const completeDates = person.birth !== null && person.death !== null
  if (inLife && (completeDates || (era && year >= era.from && year <= era.to))) return year
  return clampYear(
    journey?.nodes[0]?.year ?? person.birth ?? person.death ?? era?.focus ?? year,
    maximum,
  )
}
export function matchesPerson(person: Person, query: string | SearchQuery) {
  return (
    personSearchRank(person, typeof query === 'string' ? prepareQuery(query) : query) !== undefined
  )
}
