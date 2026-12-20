import { describe, expect, it } from 'vitest'
import { events } from '../data/content'
import { worldEvents } from '../data/world-events'
import { eventDateRelation, toOrdinal, PILLAR_MAX_YEAR } from './history'
import { parseViewParams } from './navigation'
import {
  clampSpan,
  eventRegion,
  eventsForPerson,
  historyRegions,
  layoutPillar,
  MAX_SPAN,
  pillarMatches,
  pillarTicks,
  pillarDateLabel,
  pillarWindow,
  relatedReading,
} from './time-pillar'

describe('time pillar chronology and disclosure', () => {
  it('preserves catalog order on ties and keeps each reading index independent', () => {
    const base = {
      ...events.find((e) => e.id === 'guandu')!,
      relatedEvents: [],
      year: -1,
      people: ['b', 'a'],
      themes: ['军粮'],
    }
    const first = { ...base, id: 'first', year: 1, people: ['a'] }
    const second = { ...base, id: 'second', year: -2, people: ['b'] }
    const third = { ...base, id: 'third', year: 2 }
    const catalog = [base, first, second, third]
    const reordered = [second, first]
    expect(eventsForPerson(catalog, 'b')).toEqual([base, second, third])
    expect(eventsForPerson(reordered, 'b')).toEqual([second])
    expect(eventsForPerson(reordered, 'missing')).toEqual([])
    expect(relatedReading(base, catalog).map((r) => r.event.id)).toEqual([
      'first',
      'second',
      'third',
    ])
    expect(relatedReading(base, reordered).map((r) => r.event.id)).toEqual(['second', 'first'])
    const explicit = { ...base, relatedEvents: [{ id: third.id, label: '先读', note: '编者选读' }] }
    expect(relatedReading(explicit, catalog).map((r) => r.event.id)).toEqual([
      'third',
      'first',
      'second',
    ])
  })

  it('explains shared people and does not turn broad political tags into a historical relationship', () => {
    const origin = {
      ...events[0],
      id: 'origin',
      year: 1978,
      region: 'china' as const,
      people: ['person'],
      location: '北京',
      themes: ['政治'],
    }
    const linked = { ...origin, id: 'linked', year: 1980, location: '杭州' }
    const unrelated = {
      ...origin,
      id: 'unrelated',
      year: 1979,
      people: [],
      region: 'west-asia' as const,
      location: '德黑兰',
    }
    const result = relatedReading(
      origin,
      [origin, linked, unrelated],
      [{ id: 'person', name: '关联人物' }],
    )
    expect(result.find((entry) => entry.event.id === 'linked')).toMatchObject({
      label: '同一人物',
      note: expect.stringContaining('关联人物'),
    })
    expect(result.find((entry) => entry.event.id === 'unrelated')).toMatchObject({
      label: '相近年代',
      note: expect.stringContaining('不表示两件事存在因果关系'),
    })
  })
  it('keeps primary archaeological dates compact without removing the full reading label', () => {
    const shangshan = events.find((event) => event.id === 'shangshan-culture')!
    expect(pillarDateLabel(shangshan)).toBe('距今约10000—8500年')
    expect(shangshan.dateLabel).toBe('距今约10000—8500年 · 轴上约前8000—前6500年')
    expect(pillarDateLabel(events.find((event) => event.id === 'liangzhu-city')!)).toBe(
      '约前3300年—前2300年',
    )
    expect(pillarDateLabel(events.find((event) => event.id === 'jericho-neolithic')!)).toBe(
      '约前第九—第八千纪',
    )
    expect(pillarDateLabel(events.find((event) => event.id === 'qin-unifies')!)).toBe('前221年')
    expect(pillarDateLabel(events.find((event) => event.id === 'depth-oxford-teaching')!)).toBe(
      '至迟1096年',
    )
    expect(
      pillarDateLabel(events.find((event) => event.id === 'region-persepolis-building')!),
    ).toBe('约前518年起')
  })
  it('compares overlapping spans and reserves same-year comparisons for certain single years', () => {
    const jiahu = events.find((event) => event.id === 'jiahu-settlement')!
    const exams = events.find((event) => event.id === 'exams-end')!
    const revolution = events.find((event) => event.id === 'world-russian-revolution-1905')!
    expect(relatedReading(jiahu, events)).toContainEqual(
      expect.objectContaining({
        event: expect.objectContaining({ id: 'choirokoitia-village' }),
        label: '年代范围重叠',
      }),
    )
    const catalhoyuk = events.find((event) => event.id === 'catalhoyuk')!
    expect(relatedReading(jiahu, [catalhoyuk])[0].label).toBe('年代范围重叠')
    expect(relatedReading(exams, events)).toContainEqual(
      expect.objectContaining({ event: revolution, label: '同年对照' }),
    )
    expect(eventDateRelation({ ...exams, dateLabel: '公元 1905 年' }, 1905)).toBe('当年')
    const dujiangyan = events.find((event) => event.id === 'dujiangyan')!
    expect(eventDateRelation(dujiangyan, dujiangyan.year)).toBe('约定纪年')
    for (const revision of [
      { endYear: 1907, dateLabel: '1905—1907年' },
      { dateLabel: '约1905年' },
      { dateLabel: '至迟1905年' },
      { dateLabel: '1905年起' },
      { dateNote: '采用1905年作为时间轴的参照。' },
    ]) {
      expect(relatedReading(exams, [{ ...revolution, ...revision }])[0].label).toBe('相近年代')
    }
  })
  it('rejects malformed shared filters including inherited object properties', () => {
    for (const region of ['china', '__proto__', 'toString', 'unknown'])
      expect(parseViewParams(`#visual=pillar&region=${region}&span=NaN`).pillarRegion).toBe('all')
    expect(parseViewParams('#visual=pillar&side=world&region=africa&span=80')).toMatchObject({
      visualization: 'pillar',
      pillarSide: 'world',
      pillarRegion: 'africa',
      pillarSpan: 80,
    })
  })
  it('bounds windows and produces readable ticks on either side of the common era', () => {
    for (const year of [-10000, -1, 1, 1500, 1912])
      for (const span of [4, 80, 600, MAX_SPAN]) {
        const w = pillarWindow(year, span)
        expect(w.bottom).toBeGreaterThanOrEqual(toOrdinal(-10000))
        expect(w.top).toBeLessThanOrEqual(toOrdinal(PILLAR_MAX_YEAR))
        const ticks = pillarTicks(w.bottom, w.top, 600)
        expect(ticks).not.toContain(0)
        expect(new Set(ticks).size).toBe(ticks.length)
        expect(ticks.every((t) => toOrdinal(t) >= w.bottom && toOrdinal(t) <= w.top)).toBe(true)
      }
    expect(pillarTicks(-2, 2, 720)).toEqual([-2, -1, 1, 2, 3])
    expect(pillarTicks(toOrdinal(1000), toOrdinal(1912), 600)).toContain(1800)
    expect(clampSpan(Infinity)).toBe(600)
    expect(clampSpan(0)).toBe(4)
  })
  it.each([48, 130, 350, 580])(
    'packs cards without overlaps and retains all in-range events at height %i',
    (height) => {
      for (const year of [-2500, -1, 800, 1500, 1900])
        for (const span of [8, 100, 900, MAX_SPAN])
          for (const [idealHeight, gap] of [
            [44, 4],
            [112, 10],
          ]) {
            const cardHeight = Math.min(idealHeight, height)
            const cards = layoutPillar(
              events,
              year,
              span,
              height,
              cardHeight,
              'compare',
              undefined,
              gap,
            )
            const w = pillarWindow(year, span)
            const expected = events.filter(
              (e) => toOrdinal(e.year) <= w.top && toOrdinal(e.endYear ?? e.year) >= w.bottom,
            )
            const ids = cards.flatMap((c) => [c.event.id, ...c.hidden.map((e) => e.id)])
            expect(new Set(ids).size).toBe(ids.length)
            expect(ids.sort()).toEqual(expected.map((e) => e.id).sort())
            for (const lane of ['world', 'china']) {
              const laneCards = cards.filter((c) => c.side === lane).sort((a, b) => a.y - b.y)
              for (let i = 0; i < laneCards.length; i++) {
                expect(laneCards[i].y - cardHeight / 2).toBeGreaterThanOrEqual(-0.001)
                expect(laneCards[i].y + cardHeight / 2).toBeLessThanOrEqual(height + 0.001)
                if (i)
                  expect(laneCards[i].y - laneCards[i - 1].y).toBeGreaterThanOrEqual(
                    cardHeight + gap - 0.01,
                  )
              }
            }
          }
    },
  )
  it('promotes the selected event and reveals previously clustered events on zoom', () => {
    const broad = layoutPillar(events, 1500, 1000, 550, 100, 'compare')
    const hidden = broad.flatMap((c) => c.hidden).find((e) => e.id === 'world-printing')!
    expect(hidden).toBeDefined()
    expect(
      layoutPillar(events, hidden.year, 15, 550, 100, 'compare', hidden.id).some(
        (c) => c.event.id === hidden.id,
      ),
    ).toBe(true)
  })
  it('classifies old world records and filters the actual event subject rather than coordinates', () => {
    expect(eventRegion(events.find((e) => e.id === 'kuk-early-farming')!)).toBe('oceania')
    const china = events.find((e) => e.id === 'zhangqian')!
    const europe = events.find((e) => e.id === 'world-printing')!
    expect(pillarMatches(china, 'compare', 'africa')).toBe(true)
    expect(pillarMatches(china, 'world', 'all')).toBe(false)
    expect(pillarMatches(europe, 'world', 'europe')).toBe(true)
    expect(pillarMatches(europe, 'world', 'africa')).toBe(false)
  })
  it('provides sourced reading, honest date ranges and resolvable relationships for world events', () => {
    expect(worldEvents.length).toBeGreaterThanOrEqual(100)
    for (const e of worldEvents) {
      expect(e.year).not.toBe(0)
      expect(e.endYear ?? e.year).toBeLessThanOrEqual(1912)
      expect(e.region && historyRegions[e.region]).toBeTruthy()
      expect(
        e.summary.length + e.background.length + e.details!.join('').length + e.impact.length,
      ).toBeGreaterThan(150)
      expect(e.sources.every((s) => s.url.startsWith('https://'))).toBe(true)
      if (e.endYear) expect(e.dateNote && e.dateLabel).toBeTruthy()
      for (const r of e.relatedEvents ?? []) expect(events.some((t) => t.id === r.id)).toBe(true)
      const relations = relatedReading(e, events)
      expect(new Set(relations.map((r) => r.event.id)).size).toBe(relations.length)
      expect(relations.some((r) => r.event.id === e.id)).toBe(false)
    }
    expect(worldEvents.find((e) => e.id === 'world-magna-carta')!.title).toContain('约翰王')
    expect(worldEvents.find((e) => e.id === 'world-meroe')!.dateLabel).toContain('公元 350')
    for (const region of Object.keys(historyRegions).filter((r) => r !== 'china'))
      expect(worldEvents.some((e) => e.region === region)).toBe(true)
  })
})
