import { expect, test } from 'vitest'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { gzipSync } from 'node:zlib'
import { events, people } from '../data/content'
import { events as eventIndex, people as peopleIndex } from '../data/catalog'
import sourceFiles from '../data/generated/reading-sources.json'
import { periods } from '../data/periods'
import { profiles } from '../data/learning'
import { eventsInPeriod, modernReadingPeriod } from './history'
import { eventAtPlace, places } from './exploration'
import compactCatalog from '../data/generated/reading-catalog.json'
import { expandCatalog } from '../data/expand-catalog'

test('catalog rejects mismatched ID order, truncated columns and missing dictionary entries', () => {
  expect(() => expandCatalog({ ...compactCatalog, order: 'stale' })).toThrow(
    'Mismatched catalog IDs',
  )
  const events = compactCatalog.events
  expect(() => expandCatalog({ ...compactCatalog, events: { ...events, year: [] } })).toThrow(
    'Incomplete catalog column',
  )
  const locationNote = { ...events.locationNote, dictionary: [] }
  expect(() => expandCatalog({ ...compactCatalog, events: { ...events, locationNote } })).toThrow(
    'Invalid catalog dictionary',
  )
})

test('catalog rejects invalid link offsets, misaligned notes and incomplete relations', () => {
  const table = compactCatalog.events
  const row = table.people.findIndex((ids) => ids.length > 0)
  const replaced = (column: unknown[], value: unknown) =>
    column.map((item, i) => (i === row ? value : item))
  for (const invalid of [-1, people.length, 0.25, '0', null])
    expect(() =>
      expandCatalog({
        ...compactCatalog,
        events: { ...table, people: replaced(table.people, [invalid]) },
      }),
    ).toThrow('Invalid catalog link')
  const wrongNotes = { values: replaced(table.peopleNotes.values, []) }
  expect(() =>
    expandCatalog({ ...compactCatalog, events: { ...table, peopleNotes: wrongNotes } }),
  ).toThrow('Incomplete catalog participation')
  for (const invalid of [
    [events.length, '标题', '注'],
    [0, '缺注'],
  ]) {
    const relatedEvents = { values: replaced(table.relatedEvents.values, [invalid]) }
    expect(() => expandCatalog({ ...compactCatalog, events: { ...table, relatedEvents } })).toThrow(
      /Invalid catalog/,
    )
  }
})

test('every deferred article exactly preserves its authoritative record and hash', () => {
  for (const [records, indexes] of [
    [events, eventIndex],
    [people, peopleIndex],
  ] as const) {
    expect(indexes.map((record) => record.id)).toEqual(records.map((record) => record.id))
    expect(new Set(indexes.map((record) => record.readingPath)).size).toBe(records.length)
    records.forEach((record, i) => {
      expect(indexes[i].readingPath).toMatch(
        /^data\/reading\/(events|people)\/[a-zA-Z0-9_-]+\.json$/,
      )
      const text = readFileSync(`public/${indexes[i].readingPath}`, 'utf8')
      expect(JSON.parse(text)).toEqual(record)
      expect(indexes[i].readingPath).toContain(
        createHash('sha256').update(text).digest('hex').slice(0, 16),
      )
    })
  }
})

test('catalog retains every navigation, chronology and evidence-note field', () => {
  events.forEach((event, i) => {
    const { details, narrative, background, impact, sources, roleSources, ...metadata } = event
    const {
      readingPath,
      background: _background,
      impact: _impact,
      sources: _sources,
      ...indexed
    } = eventIndex[i]
    expect(indexed).toEqual(metadata)
    expect(eventIndex[i].sources).toEqual([])
    expect(eventIndex[i].background).toBe('')
    expect(eventIndex[i].impact).toBe('')
  })
  people.forEach((person, i) => {
    const { biography, sources, roleSources, ...metadata } = person
    const {
      readingPath,
      biography: _biography,
      sources: _sources,
      biographyLength,
      ...indexed
    } = peopleIndex[i]
    expect(indexed).toEqual(metadata)
    expect(biographyLength).toBe(biography.length)
    expect(peopleIndex[i].biography).toBe(person.summary)
    expect(peopleIndex[i].sources).toEqual([])
  })
})

test('every place and period requests exactly its event citations, preserving order and notes', () => {
  const citations = new Map(events.map((event) => [event.id, event.sources]))
  const files: Record<string, string> = sourceFiles
  const groups: string[] = []
  function verify(key: string, ids: string[]) {
    if (!ids.length) return
    groups.push(key)
    const hash = files[key]
    expect(hash, key).toMatch(/^[a-f0-9]{16}$/)
    const text = readFileSync(`public/data/reading-sources/reading-sources-${hash}.json`, 'utf8')
    expect(createHash('sha256').update(text).digest('hex').slice(0, 16)).toBe(hash)
    const data = JSON.parse(text)
    expect(Object.keys(data)).toEqual([...new Set(ids)])
    expect(ids.map((id) => data[id])).toEqual(ids.map((id) => citations.get(id)))
    expect(gzipSync(text).length, key).toBeLessThan(32 * 1024)
  }
  for (const place of places) {
    const related = eventIndex.filter((event) => eventAtPlace(event, place))
    verify(
      `place-${place.id}`,
      related.map((event) => event.id),
    )
  }
  for (const period of [...periods, modernReadingPeriod]) {
    const ids =
      profiles[period.id]?.steps ?? eventsInPeriod(eventIndex, period.from).map((event) => event.id)
    verify(`period-${period.id}`, ids)
  }
  expect(Object.keys(files).sort()).toEqual(groups.sort())
})

test('the compact catalog stays substantially smaller than the compatible runtime records', () => {
  const compact = readFileSync('src/data/generated/reading-catalog.json')
  const expanded = Buffer.from(JSON.stringify({ events: eventIndex, people: peopleIndex }))
  expect(compact.byteLength).toBeLessThan(expanded.byteLength * 0.7)
  expect(gzipSync(compact).byteLength).toBeLessThan(gzipSync(expanded).byteLength * 0.85)
})
