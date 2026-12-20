import type { HistoryEvent, HistoryRegion, Person } from '../types'
import {
  compactEventDate,
  eventHasCertainYear,
  fromOrdinal,
  PILLAR_MAX_YEAR as MAX_YEAR,
  MIN_YEAR,
  toOrdinal,
} from './history'

export type PillarSide = 'compare' | 'china' | 'world'
export type PillarEntry =
  | HistoryEvent
  | (Pick<
      HistoryEvent,
      'id' | 'year' | 'endYear' | 'dateLabel' | 'importance' | 'title' | 'summary'
    > & {
      stop: import('./person-era').LifeStop
      region?: never
      category?: never
    })
export type PillarLayout = PillarSide | 'person'
export const pillarDateLabel = compactEventDate

export const historyRegions: Record<HistoryRegion, string> = {
  china: '中国',
  europe: '欧洲',
  'west-asia': '西亚',
  'central-asia': '中亚',
  'south-asia': '南亚',
  'east-asia': '东亚其他地区',
  'southeast-asia': '东南亚',
  africa: '非洲',
  americas: '美洲',
  oceania: '大洋洲',
}
const existingWorld: Record<string, HistoryRegion> = {
  'gobekli-tepe': 'west-asia',
  'jericho-neolithic': 'west-asia',
  catalhoyuk: 'west-asia',
  'choirokoitia-village': 'west-asia',
  'kuk-early-farming': 'oceania',
  'sannai-maruyama': 'east-asia',
  'uruk-city': 'west-asia',
  'uruk-writing': 'west-asia',
  'egypt-unification': 'africa',
  'dholavira-city': 'south-asia',
  'moenjodaro-city': 'south-asia',
  'caral-city': 'americas',
  'skara-brae': 'europe',
  'djoser-step-pyramid': 'africa',
  'khufu-pyramid': 'africa',
}
export const eventRegion = (event: Pick<HistoryEvent, 'id' | 'region'>): HistoryRegion =>
  event.region ?? existingWorld[event.id] ?? 'china'
export const pillarMatches = (event: HistoryEvent, side: PillarSide, region: string) => {
  const r = eventRegion(event)
  return (
    (side === 'compare' || (side === 'china' ? r === 'china' : r !== 'china')) &&
    (r === 'china' || region === 'all' || r === region)
  )
}
export const MIN_SPAN = 4
export const MAX_SPAN = toOrdinal(MAX_YEAR) - toOrdinal(MIN_YEAR)
export const clampSpan = (span: number) =>
  Number.isFinite(span) ? Math.min(MAX_SPAN, Math.max(MIN_SPAN, span)) : 600
export function pillarWindow(year: number, span: number) {
  span = clampSpan(span)
  const bottom = Math.max(
    toOrdinal(MIN_YEAR),
    Math.min(toOrdinal(MAX_YEAR) - span, toOrdinal(year) - span / 2),
  )
  return { bottom, top: bottom + span, span }
}
export function pillarTicks(bottom: number, top: number, height: number) {
  const rough = (top - bottom) / Math.max(2, Math.floor(height / 90))
  const power = 10 ** Math.floor(Math.log10(Math.max(1, rough)))
  const step =
    [1, 2, 2.5, 5, 10].map((n) => Math.ceil(n * power)).find((n) => n >= rough) ?? power * 10
  const ticks: number[] = []
  for (let n = Math.ceil(fromOrdinal(bottom) / step) * step; n <= fromOrdinal(top); n += step) {
    // At one-year intervals CE 1 already follows BCE 1. Wider grids need an era marker.
    if (n === 0 && step === 1) continue
    const year = n === 0 ? 1 : n
    if (toOrdinal(year) >= bottom && toOrdinal(year) <= top) ticks.push(year)
  }
  return ticks
}
// Editorial landmarks only break ties within the existing importance level.
// Dates, event content and map rankings remain unchanged.
const landmarks = new Set([
  'liangzhu-city',
  'shang-begins',
  'muye',
  'zhou-east',
  'kongzi-teaching',
  'shangyang',
  'qin-unifies',
  'han-founded',
  'zhangqian',
  'eastern-han',
  'chibi',
  'jin-unifies',
  'sui-unifies',
  'tang-founded',
  'an-lushan',
  'song-founded',
  'jingkang',
  'yuan-founded',
  'ming-founded',
  'qing-enters',
  'opium-war',
  'xinhai',
  'republic-founded',
  'uruk-writing',
  'egypt-unification',
  'moenjodaro-city',
  ...[
    'hammurabi',
    'cyrus',
    'athens',
    'buddhism',
    'alexander',
    'augustus',
    'west-rome',
    'hijra',
    'abbasid',
    'charlemagne',
    'mansa-musa',
    'black-death',
    'renaissance',
    'ottoman-constantinople',
    'columbus',
    'reformation',
    'newton',
    'industrial',
    'french-revolution',
    'meiji',
    'berlin-africa',
  ].map((id) => `world-${id}`),
])
export interface PillarCard {
  event: PillarEntry
  y: number
  anchorY: number
  side: 'china' | 'world' | 'person'
  hidden: PillarEntry[]
}
/** Importance-first packing; all omitted records remain reachable in their nearest cluster. */
export function layoutPillar(
  events: HistoryEvent[],
  year: number,
  span: number,
  height: number,
  cardHeight: number,
  side: PillarSide,
  selectedId?: string,
  gap = 10,
): PillarCard[] {
  return layoutPillarWindow(
    events,
    pillarWindow(year, span),
    height,
    cardHeight,
    side,
    selectedId,
    gap,
    year,
  )
}

/** Pack an explicit time tile without clamping its scale at the history boundaries. */
export function layoutPillarWindow(
  events: PillarEntry[],
  window: { bottom: number; top: number; span: number },
  height: number,
  cardHeight: number,
  side: PillarLayout,
  selectedId?: string,
  gap = 10,
  year = fromOrdinal((window.bottom + window.top) / 2),
  featured?: ReadonlySet<string>,
): PillarCard[] {
  const { bottom, top } = window
  const visible = events.filter(
    (e) => toOrdinal(e.year) <= top && toOrdinal(e.endYear ?? e.year) >= bottom,
  )
  const result: PillarCard[] = []
  const lanes = side === 'compare' ? (['world', 'china'] as const) : ([side] as const)
  for (const lane of lanes) {
    const candidates = visible.filter(
      (e) => lane === 'person' || (eventRegion(e) === 'china' ? 'china' : 'world') === lane,
    )
    const cards: PillarCard[] = []
    const anchor = (e: PillarEntry) =>
      Math.max(0, Math.min(height, ((top - toOrdinal(e.year)) / (top - bottom)) * height))
    const ranked = candidates.map((event) => ({
      event,
      anchorY: anchor(event),
      distance: Math.abs(toOrdinal(event.year) - toOrdinal(year)),
      minimumDistance: Infinity,
      baseScore:
        Number(event.id === selectedId) * 10000 +
        Number(featured?.has(event.id) ?? false) * 2000 +
        event.importance * 200 +
        Number(landmarks.has(event.id)) * 20,
    }))
    const capacity = Math.max(1, Math.floor((height + gap) / (cardHeight + gap)))
    // Scores only change when a card is accepted. Update the nearest anchor
    // incrementally and keep the existing ranking when a proposal is rejected.
    const sortRanked = () => {
      const score = ({ baseScore, minimumDistance }: (typeof ranked)[number]) =>
        baseScore + (cards.length ? (minimumDistance / height) * 80 : 0)
      ranked.sort(
        (a, b) =>
          score(b) - score(a) || a.distance - b.distance || a.event.id.localeCompare(b.event.id),
      )
    }
    sortRanked()
    while (ranked.length && cards.length < capacity) {
      const { event, anchorY } = ranked.shift()!
      const proposed: PillarCard[] = [
        ...cards.map((c) => ({ ...c })),
        { event, anchorY, y: 0, side: lane, hidden: [] },
      ].sort((a, b) => a.anchorY - b.anchorY || a.event.id.localeCompare(b.event.id))
      proposed.forEach((c, i) => {
        const desired = Math.max(cardHeight / 2, Math.min(height - cardHeight / 2, c.anchorY))
        c.y = Math.max(desired, i ? proposed[i - 1].y + cardHeight + gap : cardHeight / 2)
      })
      for (let i = proposed.length - 1; i >= 0; i--) {
        proposed[i].y = Math.min(
          proposed[i].y,
          i === proposed.length - 1
            ? height - cardHeight / 2
            : proposed[i + 1].y - cardHeight - gap,
        )
      }
      if (
        proposed.every(
          (c) =>
            c.y >= cardHeight / 2 &&
            Math.abs(
              c.y - Math.max(cardHeight / 2, Math.min(height - cardHeight / 2, c.anchorY)),
            ) <=
              cardHeight * 1.1,
        )
      ) {
        cards.splice(0, cards.length, ...proposed)
        if (cards.length === capacity) break
        for (const candidate of ranked)
          candidate.minimumDistance = Math.min(
            candidate.minimumDistance,
            Math.abs(anchorY - candidate.anchorY),
          )
        sortRanked()
      }
    }
    const chosen = new Set(cards.map((c) => c.event.id))
    for (const event of candidates) {
      if (chosen.has(event.id)) continue
      const y = anchor(event)
      let nearest: PillarCard | undefined
      let distance = Infinity
      for (const card of cards) {
        const delta = Math.abs(y - card.anchorY)
        if (delta < distance) {
          distance = delta
          nearest = card
        }
      }
      nearest?.hidden.push(event)
    }
    result.push(...cards.sort((a, b) => a.y - b.y))
  }
  return result
}

// A catalog is immutable for the lifetime of the page. Keep the index local
// to its array so filtered catalogs and newly loaded data never share links.
const readingIndexes = new WeakMap<HistoryEvent[], ReturnType<typeof indexReadings>>()
const generalThemes = new Set(['政治', '战争', '文化', '交流', '社会'])
function indexReadings(events: HistoryEvent[]) {
  const byId = new Map<string, HistoryEvent>()
  const order = new Map<HistoryEvent, number>()
  const byPerson = new Map<string, HistoryEvent[]>()
  const byPlace = new Map<string, HistoryEvent[]>()
  const byTheme = new Map<string, HistoryEvent[]>()
  const china: HistoryEvent[] = []
  const world: HistoryEvent[] = []
  function add(index: Map<string, HistoryEvent[]>, key: string, event: HistoryEvent) {
    const list = index.get(key)
    if (list) list.push(event)
    else index.set(key, [event])
  }
  events.forEach((event, i) => {
    byId.set(event.id, event)
    order.set(event, i)
    const side = eventRegion(event) === 'china' ? china : world
    side.push(event)
    for (const person of event.people) add(byPerson, person, event)
    add(byPlace, event.location, event)
    for (const theme of event.themes ?? []) {
      if (!generalThemes.has(theme)) add(byTheme, theme, event)
    }
  })
  return { byId, order, byPerson, byPlace, byTheme, china, world }
}
function readingIndex(events: HistoryEvent[]) {
  let index = readingIndexes.get(events)
  if (!index) {
    index = indexReadings(events)
    readingIndexes.set(events, index)
  }
  return index
}
export function eventsForPerson(events: HistoryEvent[], id: string): readonly HistoryEvent[] {
  return readingIndex(events).byPerson.get(id) ?? []
}

export function relatedReading(
  event: HistoryEvent,
  events: HistoryEvent[],
  people: Pick<Person, 'id' | 'name'>[] = [],
) {
  const index = readingIndex(events)
  const explicit = (event.relatedEvents ?? []).flatMap((relation) => {
    const target = index.byId.get(relation.id)
    return target ? [{ event: target, label: relation.label, note: relation.note }] : []
  })
  const used = new Set([event.id, ...explicit.map((r) => r.event.id)])
  const distance = (e: HistoryEvent) => Math.abs(toOrdinal(e.year) - toOrdinal(event.year))
  // First match wins. Restore catalog order on ties even when two different
  // people or themes contributed the candidates in a different order.
  const candidates = new Map<HistoryEvent, number>()
  function include(list: HistoryEvent[] | undefined, rank: number) {
    if (!list) return
    for (const other of list) {
      if (used.has(other.id) || candidates.has(other)) continue
      if (rank === 1 && (eventRegion(other) !== eventRegion(event) || distance(other) > 100))
        continue
      candidates.set(other, rank)
    }
  }
  for (const id of event.people) include(index.byPerson.get(id), 0)
  include(index.byPlace.get(event.location), 1)
  for (const theme of event.themes ?? []) include(index.byTheme.get(theme), 2)
  const contextual = [...candidates]
    .sort(
      ([a, rankA], [b, rankB]) =>
        rankA - rankB ||
        distance(a) - distance(b) ||
        b.importance - a.importance ||
        index.order.get(a)! - index.order.get(b)!,
    )
    .slice(0, 3)
    .map(([e, rank]) => {
      if (rank === 0) {
        const names = e.people
          .filter((id) => event.people.includes(id))
          .map((id) => people.find((person) => person.id === id)?.name)
          .filter(Boolean)
        return {
          event: e,
          label: '同一人物',
          note: `共同关联${names.length ? `：${names.join('、')}` : '人物'}；事件关联不代表本人到访。`,
          rank,
        }
      }
      if (rank === 1)
        return {
          event: e,
          label: '同一地点',
          note: `同样以${event.location}为地点参照，不表示两件事存在因果关系。`,
          rank,
        }
      const themes = e.themes!.filter(
        (theme) => event.themes?.includes(theme) && !generalThemes.has(theme),
      )
      return {
        event: e,
        label: '主题对照',
        note: `共同主题：${themes.join('、')}。主题相近，不表示同一历史过程或因果关系。`,
        rank,
      }
    })
  contextual.forEach((r) => used.add(r.event.id))
  const start = toOrdinal(event.year)
  const end = toOrdinal(event.endYear ?? event.year)
  const certainYear = eventHasCertainYear(event)
  const isChina = eventRegion(event) === 'china'
  const comparisons: { event: HistoryEvent; gap: number; rank: number }[] = []
  for (const other of isChina ? index.world : index.china) {
    const otherStart = toOrdinal(other.year)
    const gap = Math.abs(otherStart - start)
    const otherEnd = toOrdinal(other.endYear ?? other.year)
    const overlaps = end > start && otherEnd > otherStart && start <= otherEnd && otherStart <= end
    if ((gap > 30 && !overlaps) || used.has(other.id)) continue
    const sameYear = gap === 0 && certainYear && eventHasCertainYear(other)
    comparisons.push({ event: other, gap, rank: sameYear ? 0 : overlaps ? 1 : 2 })
  }
  const others = comparisons
    .sort((a, b) => a.rank - b.rank || a.gap - b.gap || b.event.importance - a.event.importance)
    .slice(0, 2)
    .map(({ event, rank }) => ({
      event,
      label: rank === 0 ? '同年对照' : rank === 1 ? '年代范围重叠' : '相近年代',
      note: `${rank === 1 ? '两条记录采用的年代范围有交集。' : ''}时间对照，不表示两件事存在因果关系。`,
    }))
  return [...explicit, ...contextual, ...others]
}
