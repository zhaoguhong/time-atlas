import type { HistoryEvent, Person } from '../types'
import { eventAtPlace, namesPlace, type Place } from './exploration'
import { normalizeSearchText, prepareQuery, type SearchQuery } from './search-text'
export interface EventSearchMatch {
  rank: number
  reason?: string
  participantId?: string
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
    notes:
      event.peopleNotes &&
      event.people.flatMap((id) => {
        const note = event.peopleNotes?.[id]
        return note ? [{ id, note, text: normalizeSearchText(note) }] : []
      }),
  }
}

function matchField(
  event: HistoryEvent,
  fields: ReturnType<typeof prepareEvent>,
  text: string,
  peopleById?: ReadonlyMap<string, Person>,
  placesByName?: ReadonlyMap<string, Place | undefined>,
): EventSearchMatch | undefined {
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
}

/** Match all action terms within a single explicitly linked person's note. */
function matchParticipation(
  ids: string[],
  notes: NonNullable<ReturnType<typeof prepareEvent>['notes']>,
  people: ReadonlyMap<string, Person>,
  terms: string[],
  actions: string[],
): EventSearchMatch | undefined {
  const matching = notes.filter(({ text }) => actions.every((term) => text.includes(term)))
  if (!matching.length) return
  const named = terms.filter((term) =>
    ids.some((id) => {
      const person = people.get(id)
      return person && preparePerson(person).names.includes(term)
    }),
  )
  const participants = matching.flatMap(({ id, note }) => {
    const person = people.get(id)
    if (!person || !named.every((term) => preparePerson(person).names.includes(term))) return []
    return [{ id, name: person.name, note }]
  })
  if (!participants.length) return
  const first = participants[0]
  const reason =
    participants.length === 1
      ? `参与说明 · ${first.note.startsWith(first.name) ? first.note : first.name + '　' + first.note}`
      : `${participants.map((p) => p.name).join('、')}的参与说明提及“${actions[0]}”`
  return participants.length === 1
    ? { rank: 6, reason, participantId: first.id }
    : { rank: 6, reason }
}

/** Preserve normal field ranking. Consult participation notes only for missing terms. */
export function eventSearchMatch(
  event: HistoryEvent,
  query: string | SearchQuery,
  peopleById?: ReadonlyMap<string, Person>,
  placesByName?: ReadonlyMap<string, Place | undefined>,
): EventSearchMatch | undefined {
  const { text, terms } = typeof query === 'string' ? prepareQuery(query) : query
  if (!text) return { rank: 0 }
  let fields = eventFields.get(event)
  if (!fields) {
    fields = prepareEvent(event)
    eventFields.set(event, fields)
  }
  const full = matchField(event, fields, text, peopleById, placesByName)
  if (full) return full
  const { notes } = fields
  if (terms.length <= 1 && (!notes?.length || !peopleById)) return
  let weakest: EventSearchMatch = { rank: 1 }
  const actions: string[] = []
  for (const term of terms) {
    const match = terms.length > 1 && matchField(event, fields, term, peopleById, placesByName)
    if (match) {
      if (match.rank > weakest.rank) weakest = match
    } else {
      if (
        !notes?.length ||
        !peopleById ||
        term.length < 2 ||
        placesByName?.has(term) ||
        /^-?\d+$/.test(term)
      )
        return
      actions.push(term)
    }
  }
  if (!actions.length) return weakest
  if (notes && peopleById)
    return matchParticipation(event.people, notes, peopleById, terms, actions)
}

export function matchesEvent(
  event: HistoryEvent,
  query: string,
  peopleById?: ReadonlyMap<string, Person>,
) {
  return eventSearchMatch(event, query, peopleById) !== undefined
}
