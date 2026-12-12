import type { HistoryEvent, Person } from '../types'
import { eventUrl, personUrl } from '../lib/record-url'
import routes from './generated/reading-links.json'
import hashes from './generated/reading-hashes.json'

export type CatalogEvent = HistoryEvent & { readingPath: string }
export type CatalogPerson = Person & { readingPath: string; biographyLength: number }

type Columns = Record<
  string,
  unknown[] | { values: unknown[]; nulls?: number[]; dictionary?: string[] }
>

function expand<T>(columns: Columns, ids: string[]): T[] {
  const rows: Record<string, unknown>[] = ids.map((id) => ({ id }))
  for (const [field, column] of Object.entries(columns)) {
    if (field === 'id') throw new Error('Unexpected catalog IDs')
    const dense = Array.isArray(column)
    const values = dense ? column : column.values
    if (values.length !== rows.length) throw new Error('Incomplete catalog column: ' + field)
    const nulls = !dense && column.nulls ? new Set(column.nulls) : undefined
    const dictionary = dense ? undefined : column.dictionary
    values.forEach((value, index) => {
      if (!dense && value === null && !nulls?.has(index)) return
      if (dictionary && value !== null) {
        if (typeof value !== 'number' || typeof dictionary[value] !== 'string')
          throw new Error('Invalid catalog dictionary: ' + field)
        value = dictionary[value]
      }
      rows[index][field] = value
    })
  }
  if (rows.some((row) => !row.id || typeof row.summary !== 'string'))
    throw new Error('Incomplete reading record')
  return rows as T[]
}

function readingPath(kind: 'events' | 'people', id: string, index: number) {
  if (import.meta.env.DEV || import.meta.env.SSR) {
    const hash = hashes[kind][index]
    if (routes.order !== hashes.order || !hash) throw new Error('Mismatched reading hash')
    const fileId = (hashes.fileIds as Record<string, string>)[id] ?? id
    return `data/reading/${kind}/${fileId}-${hash}.json`
  }
  return kind === 'events' ? eventUrl(id) : personUrl(id)
}

export function expandCatalog(catalog: { order: string; events: Columns; people: Columns }) {
  if (catalog.order !== routes.order) throw new Error('Mismatched catalog IDs')
  const events = expand<CatalogEvent>(catalog.events, routes.eventIds)
  events.forEach((event, index) => {
    event.readingPath = readingPath('events', event.id, index)
    event.sources = []
    event.background = ''
    event.impact = ''
  })
  const people = expand<CatalogPerson>(catalog.people, routes.personIds)
  people.forEach((person, index) => {
    person.readingPath = readingPath('people', person.id, index)
    person.sources = []
    person.biography = person.summary
  })
  const eventById = new Map(events.map((event) => [event.id, event]))
  const personById = new Map(people.map((person) => [person.id, person]))
  if (
    eventById.size !== events.length ||
    personById.size !== people.length ||
    people.some((person) => !person.name || !person.role) ||
    events.some(
      (event) =>
        !event.title ||
        !Number.isInteger(event.year) ||
        !event.year ||
        !Array.isArray(event.people) ||
        !Array.isArray(event.coordinates) ||
        event.coordinates.length !== 2 ||
        !event.coordinates.every(Number.isFinite),
    )
  )
    throw new Error('Invalid atlas catalog')
  return { events, people, eventById, personById }
}
export type ReadingCatalog = ReturnType<typeof expandCatalog>
export type CompactCatalog = Parameters<typeof expandCatalog>[0]
