import type { HistoryEvent, Person } from '../types'
import { eventAtPlace, namesPlace, type Place } from './exploration'
import { normalizeSearchText, prepareQuery, type SearchQuery } from './search-text'
export interface EventSearchMatch {
  rank: number
  reason?: string
}

const eventFields = new WeakMap<HistoryEvent, ReturnType<typeof prepareEvent>>()
const personFields = new WeakMap<Person, { names: string[]; role: string }>()

function preparePerson(person: Person) {
  let fields = personFields.get(person)
  if (!fields) {
    const names = [person.name, person.courtesy ?? '', ...(person.aliases ?? [])].map(
      normalizeSearchText,
    )
    fields = { names, role: normalizeSearchText(person.role) }
    personFields.set(person, fields)
  }
  return fields
}

export function personSearchRank(person: Person, query: SearchQuery) {
  const { text, terms } = query
  if (!text) return 0
  const { names, role } = preparePerson(person)
  if (names.includes(text)) return 0
  const inName = (term: string) => names.some((name) => name.includes(term))
  if (inName(text)) return 1
  if (
    role.includes(text) ||
    (terms.length > 1 && terms.every((term) => role.includes(term) || inName(term)))
  )
    return 4
  return undefined
}

function prepareEvent(event: HistoryEvent) {
  return {
    names: [event.title, ...(event.aliases ?? [])].map(normalizeSearchText),
    location: normalizeSearchText(event.location),
    dates: [String(event.year), normalizeSearchText(event.dateLabel ?? '')],
    themes: (event.themes ?? []).map((theme) => ({
      label: theme,
      text: normalizeSearchText(theme),
    })),
    summary: normalizeSearchText(event.summary),
  }
}

/** Search the lightweight catalog; names are resolved only through explicit person links. */
export function eventSearchMatch(
  event: HistoryEvent,
  query: string | SearchQuery,
  peopleById?: ReadonlyMap<string, Person>,
  placesByName?: ReadonlyMap<string, Place | undefined>,
): EventSearchMatch | undefined {
  const prepared = typeof query === 'string' ? prepareQuery(query) : query
  const { text } = prepared
  if (!text) return { rank: 0 }
  let fields = eventFields.get(event)
  if (!fields) {
    fields = prepareEvent(event)
    eventFields.set(event, fields)
  }
  if (fields.names.includes(text)) return { rank: 0 }
  if (fields.names.some((name) => name.includes(text))) return { rank: 1 }
  const place = placesByName?.get(text)
  if (place) {
    // An explicit empty list also overrides a coincidental location substring.
    if (eventAtPlace(event, place))
      return fields.location.includes(text)
        ? { rank: 2 }
        : { rank: 2.5, reason: `地点档案：${place.name}` }
  } else if (fields.location.includes(text) || fields.dates.some((value) => value.includes(text)))
    return { rank: 2 }
  const theme = fields.themes.find((value) => value.text.includes(text))
  if (theme) return { rank: 3, reason: `主题：${theme.label}` }
  if (peopleById) {
    for (const id of event.people) {
      const person = peopleById.get(id)
      if (!person) continue
      const { names } = preparePerson(person)
      if (names.some((name) => name.includes(text)))
        return { rank: 4, reason: `相关人物：${person.name}` }
    }
  }
  if (fields.summary.includes(text) && (!place || namesPlace(event.summary, place)))
    return { rank: 5, reason: `介绍提及“${text.slice(0, 20)}”` }
  // Keep the weakest matching field as the reason. Two title words should not
  // sink below an incidental mention in a summary just because they were spaced.
  if (prepared.terms.length > 1) {
    let weakest: EventSearchMatch = { rank: 1 }
    for (const term of prepared.terms) {
      const match = eventSearchMatch(event, { text: term, terms: [term] }, peopleById, placesByName)
      if (!match) return undefined
      if (match.rank > weakest.rank) weakest = match
    }
    return weakest
  }
  return undefined
}

export function matchesEvent(
  event: HistoryEvent,
  query: string,
  peopleById?: ReadonlyMap<string, Person>,
) {
  return eventSearchMatch(event, query, peopleById) !== undefined
}
