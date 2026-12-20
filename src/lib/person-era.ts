import { eventUrl, personUrl } from './record-url'
import type { HistoryEvent, Person, PersonJourney } from '../types'
import { compactYear, fromOrdinal, MIN_YEAR, periodAt, PILLAR_MAX_YEAR, toOrdinal } from './history'
import { clampSpan } from './time-pillar'
import { dynastyById } from '../data/polity-catalog'
import { periods } from '../data/periods'

export function personEra(person: Person, journey?: PersonJourney) {
  const known = [
    person.birth,
    person.death,
    ...(journey?.nodes.map((node) => node.year) ?? []),
  ].filter((year): year is number => year !== null && Number.isInteger(year) && year !== 0)
  if (!known.length) return null
  const from = Math.max(MIN_YEAR, Math.min(...known))
  const to = Math.min(PILLAR_MAX_YEAR, Math.max(...known))
  if (to < from) return null
  const start = toOrdinal(from),
    end = toOrdinal(to)
  const center = Math.round((start + end) / 2)
  const span = clampSpan(2 * Math.max(center - start, end - center))
  const dates = from === to ? compactYear(from) : compactYear(from) + '—' + compactYear(to)
  const label = person.birth === from && person.death === to ? '生卒年' : '有记录的年代'
  return {
    from,
    to,
    year: fromOrdinal(center),
    span,
    dates: dates + (person.lifeDateNote ? '年（有异说）' : '年'),
    label,
  }
}

export type PersonEraView = 'era' | 'person' | 'chronology'
export type PersonEra = NonNullable<ReturnType<typeof personEra>>

const dynastySeries: Record<string, string[]> = {
  han: ['western-han', 'xin', 'eastern-han'],
  song: ['northern-song', 'southern-song'],
}

export function journeyEraLabel(person: Person, journey: PersonJourney) {
  const era = personEra(person, journey)
  if (!era || !periods.some(({ id }) => id === person.era)) return person.era ?? era?.dates
  const first = periodAt(era.from)
  const last = periodAt(era.to)
  if (first.id !== last.id) return `${first.name}至${last.name}`

  const names = (dynastySeries[first.id] ?? [])
    .map((id) => dynastyById.get(id)!)
    .filter(({ from, to }) => from <= era.to && to >= era.from)
    .map(({ name }) => name)
  return names.length ? names.join('至') : first.name
}

export function personEraUrl(base: string, id: string, era: PersonEra) {
  const params = new URLSearchParams({
    visual: 'pillar',
    life: id,
    year: String(era.year),
    span: String(era.span),
    scope: 'period',
  })
  return base + '#' + params
}

export interface LifeStop {
  key: string
  year: number
  title: string
  group: '档案纪年' | '已核对的年谱' | '关联史事'
  detail?: string
  href: string
  linkText: string
  external?: boolean
}

export function personEraStops(
  person: Person,
  era: PersonEra,
  journey: PersonJourney | undefined,
  events: HistoryEvent[],
) {
  const stops: LifeStop[] = []
  const nodes = journey?.nodes ?? []
  for (const [kind, year] of [
    ['出生', person.birth],
    ['逝世', person.death],
  ] as const) {
    if (
      year === null ||
      year < era.from ||
      year > era.to ||
      nodes.some((n) => n.year === year && n.kind === kind)
    )
      continue
    stops.push({
      key: kind === '出生' ? 'birth' : 'death',
      year,
      title: person.lifeDateNote ? kind + '（纪年有异说）' : kind,
      detail: person.lifeDateNote,
      group: '档案纪年',
      href: personUrl(person.id),
      linkText: '查看人物档案与出处',
    })
  }
  for (const node of nodes) {
    if (node.year < era.from || node.year > era.to) continue
    stops.push({
      key: 'node:' + node.id,
      year: node.year,
      title: node.title,
      group: '已核对的年谱',
      detail: [node.location + ' · ' + node.summary, node.dateNote].filter(Boolean).join(' '),
      href: node.sources[0].url,
      linkText: '年谱出处',
      external: true,
    })
  }
  for (const event of events) {
    if (event.year < era.from || event.year > era.to || !event.people.includes(person.id)) continue
    stops.push({
      key: 'event:' + event.id,
      year: event.year,
      title: event.title,
      group: '关联史事',
      href: eventUrl(event.id),
      linkText: '阅读史事 · ' + event.title,
    })
  }
  return stops.sort((a, b) => a.year - b.year)
}
