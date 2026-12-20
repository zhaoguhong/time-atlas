import { preferencesKey, readStoredPreferences } from './reading-storage'
import { periods } from '../data/periods'
import type { EventScope, HistoryEvent, Person, Preferences, Period } from '../types'

export const MIN_YEAR = -10000
export const TERRITORY_MAX_YEAR = 1912
export const TRANSITION_MAX_YEAR = 1950
export const MAX_YEAR =
  import.meta.env?.MODE === 'public' ? TERRITORY_MAX_YEAR : TRANSITION_MAX_YEAR
export const PILLAR_MAX_YEAR = 2000
export const modernReadingPeriod: Period = {
  id: 'modern-reading',
  name: '20世纪',
  short: '20世纪',
  from: TRANSITION_MAX_YEAR + 1,
  to: PILLAR_MAX_YEAR,
  focus: 1969,
  color: '#658a87',
  subtitle: '现代历史 · 事件阅读',
  summary: '沿已收录的思想、战争、社会、科学与文化节点阅读20世纪；这一分段不代表统一的政权时期。',
}
export const DEFAULT_YEAR = 230
export const toOrdinal = (year: number) => (year > 0 ? year - 1 : year)
export const fromOrdinal = (ordinal: number) => (ordinal >= 0 ? ordinal + 1 : ordinal)
export const formatYear = (year: number) =>
  year < 0 ? `公元前 ${Math.abs(year)} 年` : `公元 ${year} 年`
export const compactYear = (year: number) => (year < 0 ? `前${Math.abs(year)}` : `${year}`)
/** Cliopatria has several raw endpoints encoded as 0, with no documented era mapping. */
export function formatSourceRange(from: number, to: number) {
  const endpoint = (year: number) => (year === 0 ? '年代待核（源值 0）' : compactYear(year))
  return `${endpoint(from)} — ${endpoint(to)}`
}

export type ReferenceCoverage = 'inactive' | 'loading' | 'failed' | 'empty' | 'outside' | 'visible'
export function referenceDescription(year: number, coverage: ReferenceCoverage) {
  if (year > TERRITORY_MAX_YEAR) return `${year}年疆界待补，参考年份提供地点与史事。`
  switch (coverage) {
    case 'inactive':
      return '可打开地图查看参考年份的疆域记录。'
    case 'loading':
      return `正在核对${formatYear(year)}的疆域图层…`
    case 'failed':
      return '参考图层载入失败，仍可对照这段时期的史事。'
    case 'empty':
      return `${formatYear(year)}暂无可用疆域轮廓，可对照这段时期的史事。`
    case 'outside':
      return `${formatYear(year)}有疆域记录，当前视野内没有可见的参考边线。`
    case 'visible':
      return `蓝色虚线表示${formatYear(year)}的疆域记录。`
  }
}
export const formatEventDate = (event: Pick<HistoryEvent, 'dateLabel' | 'year'>) =>
  event.dateLabel ?? formatYear(event.year)
// Keep the primary date in compact labels, leaving axis conversions and other notes to the reader.
export function compactEventDate(event: Pick<HistoryEvent, 'dateLabel' | 'year' | 'endYear'>) {
  if (event.dateLabel)
    return event.dateLabel
      .split('·')[0]
      .replace(/\s+/g, '')
      .replace(/公元前/g, '前')
  const end =
    event.endYear !== undefined && event.endYear !== event.year
      ? `—${compactYear(event.endYear)}`
      : ''
  return `${compactYear(event.year)}${end}年`
}
export function eventHasCertainYear(event: HistoryEvent) {
  // A date note may qualify a single-year anchor even without a custom label.
  const labelledYear = event.dateLabel
    ?.replace(/\s+/g, '')
    .match(/^(?:公元)?(前?\d+)年(?:\d{1,2}月(?:\d{1,2}(?:—\d{1,2})?日)?)?$/)?.[1]
  return (
    (event.endYear ?? event.year) === event.year &&
    !event.dateNote &&
    (!event.dateLabel || labelledYear === compactYear(event.year))
  )
}
// A dated link into an interval belongs to that year, not just its first year.
export function eventObservationYear(event: Pick<HistoryEvent, 'year' | 'endYear'>, year: number) {
  return year && event.year <= year && year <= (event.endYear ?? event.year) ? year : event.year
}
export function eventDateRelation(event: HistoryEvent, year: number) {
  if ((event.endYear ?? event.year) > event.year) return '阶段记录'
  return eventHasCertainYear(event) ? eventRelation(event.year, year) : '约定纪年'
}
export const clampYear = (year: number, maximum = MAX_YEAR) =>
  Math.min(maximum, Math.max(MIN_YEAR, Math.round(year) || (year < 0 ? -1 : 1)))
export const clampPillarYear = (year: number) => clampYear(year, PILLAR_MAX_YEAR)
export const periodAt = (year: number) =>
  year > TRANSITION_MAX_YEAR
    ? modernReadingPeriod
    : (periods.find((p) => year >= p.from && year <= p.to) ?? periods[0])
export const lifeDates = (person: Person) =>
  `${person.birth === null ? '?' : compactYear(person.birth)} — ${person.death === null ? '?' : compactYear(person.death)}${person.lifeDateNote ? '（纪年有异说）' : ''}`

export function eventsInPeriod(events: HistoryEvent[], year: number) {
  const period = periodAt(year)
  return events.filter(
    (event) => (event.endYear ?? event.year) >= period.from && event.year <= period.to,
  )
}

export function nearbyEvents(events: HistoryEvent[], year: number) {
  return [...eventsInPeriod(events, year)].sort(
    (a, b) =>
      Math.abs(toOrdinal(a.year) - toOrdinal(year)) -
        Math.abs(toOrdinal(b.year) - toOrdinal(year)) || a.year - b.year,
  )
}

export function eventsInScope(events: HistoryEvent[], year: number, scope: EventScope, radius = 5) {
  const candidates =
    scope === 'period'
      ? eventsInPeriod(events, year)
      : events.filter(
          (event) =>
            toOrdinal(event.year) <= toOrdinal(year) + (scope === 'year' ? 0 : radius) &&
            toOrdinal(event.endYear ?? event.year) >=
              toOrdinal(year) - (scope === 'year' ? 0 : radius),
        )
  return [...candidates].sort((a, b) =>
    scope === 'period'
      ? a.year - b.year
      : Math.abs(toOrdinal(a.year) - toOrdinal(year)) -
          Math.abs(toOrdinal(b.year) - toOrdinal(year)) || a.year - b.year,
  )
}
export function eventRelation(eventYear: number, year: number) {
  const distance = toOrdinal(eventYear) - toOrdinal(year)
  return distance === 0 ? '当年' : `${distance < 0 ? '早' : '晚'} ${Math.abs(distance)} 年`
}
export function scopeDescription(year: number, scope: EventScope, maximum = MAX_YEAR) {
  if (scope === 'year') return `${formatYear(year)} · 当年事件`
  if (scope === 'period') {
    const period = periodAt(year)
    return `${period.name} · ${compactYear(period.from)}—${compactYear(period.to)}`
  }
  return `${compactYear(clampYear(fromOrdinal(toOrdinal(year) - 5), maximum))}—${compactYear(clampYear(fromOrdinal(toOrdinal(year) + 5), maximum))} · 前后五年`
}

export function parseHash(hash: string) {
  const params = new URLSearchParams(hash.replace(/^#/, ''))
  const maximum = params.get('visual') === 'pillar' ? PILLAR_MAX_YEAR : MAX_YEAR
  const rawYear = params.get('year')
  const year =
    rawYear !== null && /^-?\d+$/.test(rawYear) ? clampYear(Number(rawYear), maximum) : undefined
  const event = params.get('event')
  const person = params.get('person')
  const rawScope = params.get('scope')
  const scope: EventScope | undefined =
    rawScope === 'year' || rawScope === 'nearby' || rawScope === 'period' ? rawScope : undefined
  const rawCompare = params.get('compare')
  const compare =
    rawCompare !== null && /^-?\d+$/.test(rawCompare) ? clampYear(Number(rawCompare)) : undefined
  return {
    year,
    event,
    person,
    scope,
    compare,
    dynasty: params.get('dynasty'),
    journey: params.get('journey'),
    point: params.get('point'),
    future: params.get('future') === '1',
    tour: params.get('tour'),
    step: /^-?\d+$/.test(params.get('step') ?? '') ? Number(params.get('step')) : undefined,
  }
}

export const defaultPreferences: Preferences = {
  year: DEFAULT_YEAR,
  cities: true,
  events: true,
  bookmarks: [],
  scope: 'nearby',
}
export function readPreferences(): Preferences {
  const data = readStoredPreferences()
  return {
    year:
      typeof data.year === 'number' && Number.isFinite(data.year)
        ? clampYear(data.year)
        : DEFAULT_YEAR,
    compactTimeline: typeof data.compactTimeline === 'boolean' ? data.compactTimeline : undefined,
    cities: typeof data.cities === 'boolean' ? data.cities : true,
    events: typeof data.events === 'boolean' ? data.events : true,
    bookmarks: data.bookmarks,
    scope: data.scope === 'year' || data.scope === 'period' ? data.scope : 'nearby',
  }
}

export function writePreferences(preferences: Omit<Preferences, 'bookmarks'>) {
  try {
    // A map update must not roll back a bookmark saved in a different tab.
    const { bookmarks } = readStoredPreferences()
    localStorage.setItem(preferencesKey, JSON.stringify({ ...preferences, bookmarks }))
  } catch {
    /* Browsing also works when storage is unavailable. */
  }
}
