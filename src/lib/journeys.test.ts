import { describe, expect, it } from 'vitest'
import { journeys, journeyByPerson } from '../data/journeys'
import { events, people, personById } from '../data/content'
import {
  activeJourneyNode,
  journeyEraEvents,
  journeySegments,
  matchesPerson,
  personFocusYear,
  visibleJourneyNodes,
} from './journeys'
import type { JourneyView } from '../types'
import { journeyEraLabel } from './person-era'

function view(id: string, year: number, point: string | null = null, future = false): JourneyView {
  const journey = journeyByPerson.get(id)!
  return {
    personId: id,
    name: personById.get(id)!.name,
    nodes: journey.nodes,
    activeId: activeJourneyNode(journey.nodes, year, point)?.id ?? null,
    showFuture: future,
  }
}
describe('evidence-based person journeys', () => {
  it('does not copy a campaign marker or advice given before departure into a journey', () => {
    const south = events.find((e) => e.id === 'early-plus-zhuge-south')!
    const stop = journeyByPerson.get('zhugeliang')!.nodes.find((n) => n.year === 225)!
    expect(stop.location).toContain('滇池')
    expect(stop.coordinates).not.toEqual(south.coordinates)
    expect(journeyByPerson.get('ma-su')?.nodes.some((n) => n.year === 225)).toBeFalsy()
  })

  it('separates the observation year from disputed dating and spanning records', () => {
    const groups = journeyEraEvents(events, 'sushi', 1082, '黄州')
    const section = (id: string) =>
      groups.find((g) => g.events.some((event) => event.id === id))?.title
    expect(section('sushi-red-cliff')).toMatch(/1082.*中国史/)
    expect(section('gualba-count')).toMatch(/1082.*世界史/)
    expect(section('vi-long-marriage')).toMatch(/世界史.*争议/)
    expect(section('odo-imprisoned')).toMatch(/世界史.*争议/)
    expect(section('world-srivijaya')).toContain('跨越')
    expect(section('durham-walcher')).toBeUndefined()
    expect(
      journeyEraEvents(events, 'sushi', 1080, '黄州')
        .find((g) => g.title.includes('世界史'))
        ?.events.map((e) => e.id),
    ).toContain('durham-walcher')
  })

  it('spans the BCE/CE boundary without a year zero and keeps the five-year fallback', () => {
    const sample = { ...events[0], endYear: undefined, year: -1 }
    expect(journeyEraEvents([sample], '', 5, '')[0].events).toEqual([sample])
    expect(journeyEraEvents([sample], '', 6, '')).toEqual([])
    expect(journeyEraEvents([{ ...sample, endYear: 2 }], '', 1, '')[0].title).toContain('跨越')
  })

  it('uses a linked event for navigation without supplying missing life dates', () => {
    const focus = (id: string, year: number) =>
      personFocusYear(
        personById.get(id)!,
        year,
        undefined,
        1950,
        events.filter((e) => e.people.includes(id)),
      )
    expect(focus('kham-thanh', 200)).toBe(1082)
    expect(focus('berenguer-ramon-ii', 200)).toBe(1082)
    expect(focus('william-conqueror', 1080)).toBe(1080)
    expect(focus('william-conqueror', 200)).toBe(1087)
    expect(journeyByPerson.has('kham-thanh')).toBe(false)
  })

  it('labels the whole documented life without using the map year', () => {
    expect(journeyEraLabel(personById.get('sushi')!, journeyByPerson.get('sushi')!)).toBe('北宋')
    expect(journeyEraLabel(personById.get('liqingzhao')!, journeyByPerson.get('liqingzhao')!)).toBe(
      '北宋至南宋',
    )
    expect(journeyEraLabel(personById.get('confucius')!, journeyByPerson.get('confucius')!)).toBe(
      '春秋',
    )
    expect(
      journeyEraLabel(
        personById.get('category-person-darwin')!,
        journeyByPerson.get('category-person-darwin')!,
      ),
    ).toBe('欧洲 · 十九世纪')
  })

  it('includes the requested journeys and retires only Liu Zongyuan’s playable trail', () => {
    for (const id of ['libai', 'liqingzhao', 'q714061', 'linzexu', 'confucius', 'zhenghe'])
      expect(journeyByPerson.has(id), id).toBe(true)
    expect(journeyByPerson.has('q337773')).toBe(false)
    expect(personById.get('q337773')?.name).toBe('柳宗元')
    expect(new Set(journeys.map((journey) => journey.personId)).size).toBe(journeys.length)
    const ids = journeys.flatMap((journey) => journey.nodes.map((node) => node.id))
    expect(new Set(ids).size).toBe(ids.length)
  })
  it('retains independent episodes rather than treating appointments and other people’s actions as visits', () => {
    const zhuge = journeyByPerson.get('zhugeliang')!
    expect(zhuge.nodes.filter((node) => node.year === 228).map((node) => node.location)).toEqual([
      '祁山 · 今礼县附近',
      '汉中',
      '陈仓 · 今宝鸡陈仓一带',
    ])
    expect(zhuge.nodes.some((node) => /街亭/.test(node.location))).toBe(false)
    const su = journeyByPerson.get('sushi')!
    expect(su.nodes.filter((node) => node.year === 1097).map((node) => node.id)).toEqual([
      'sushi-tengzhou',
      'sushi-danzhou',
    ])
  })
  it('never uses Kangxi’s associated military or diplomatic event locations as his presence', () => {
    const kangxi = journeyByPerson.get('kangxi')!
    expect(kangxi.nodes.map((node) => node.location).join(' ')).not.toMatch(/台湾|尼布楚|昭莫多/)
    expect(kangxi.nodes.find((node) => node.id === 'kangxi-shaoxing')?.year).toBe(1689)
    expect(kangxi.nodes.find((node) => node.id === 'kangxi-duolun')?.year).toBe(1691)
    expect(new Set(kangxi.nodes.map((node) => node.coordinates.join(','))).size).toBeGreaterThan(6)
  })
  it('tracks Su Shi through Huangzhou, Huizhou and Danzhou at the documented years', () => {
    const su = journeyByPerson.get('sushi')!
    expect(activeJourneyNode(su.nodes, 1080)?.id).toBe('sushi-huangzhou')
    expect(activeJourneyNode(su.nodes, 1094)?.id).toBe('sushi-huizhou')
    expect(activeJourneyNode(su.nodes, 1097)?.id).toBe('sushi-danzhou')
    expect(
      su.nodes
        .filter((node) => node.year === 1094)
        .map((node) => node.location)
        .join(' '),
    ).not.toMatch(/汝州|英州/)
    // 英州 is a documented stop on the return in 1100, not the unfulfilled 1094 appointment.
  })
  it('keeps multiple records in the same year in source order, including return visits', () => {
    const nodes = journeyByPerson.get('sushi')!.nodes
    expect(nodes.filter((node) => node.year === 1079).map((node) => node.id)).toEqual([
      'sushi-huzhou',
      'sushi-arrest',
      'sushi-prison',
    ])
    expect(activeJourneyNode(nodes, 1079, 'sushi-huzhou')?.location).toContain('湖州')
    expect(activeJourneyNode(nodes, 1079)?.location).toContain('开封')
    const selected = view('sushi', 1057, 'sushi-exam')
    expect(visibleJourneyNodes(selected).map((node) => node.id)).toEqual([
      'sushi-birth',
      'sushi-chengdu-1055',
      'sushi-exam',
    ])
    const returned = journeySegments(view('sushi', 1057, 'sushi-mourning')).features.at(-1)!
    expect(returned.geometry.coordinates).toEqual([
      [114.31, 34.8],
      [103.85, 30.08],
    ])
  })
  it('orders every directed segment chronologically and omits zero-length city segments', () => {
    for (const journey of journeys) {
      const v = view(journey.personId, journey.nodes.at(-1)!.year)
      for (const segment of journeySegments(v).features) {
        const from = journey.nodes.find((node) => node.id === segment.properties!.fromId)!
        const to = journey.nodes.find((node) => node.id === segment.properties!.toId)!
        if (Math.abs(from.coordinates[0] - to.coordinates[0]) <= 180)
          expect(segment.geometry.coordinates).toEqual([from.coordinates, to.coordinates])
        else {
          const [start, end] = segment.geometry.coordinates
          expect(Math.abs(start[0] - end[0])).toBeLessThanOrEqual(180)
          expect(Math.abs(start[0]) === 180 || Math.abs(end[0]) === 180).toBe(true)
        }
        expect(from.year).toBeLessThanOrEqual(to.year)
        expect(from.coordinates).not.toEqual(to.coordinates)
      }
    }
  })
  it('connects every distinct pair of recorded places in overview', () => {
    const v = { ...view('sushi', 1037), activeId: null, overview: true }
    const linked = journeySegments(v).features.map(({ properties }) => properties!.toId)
    expect(linked).toEqual(
      v.nodes
        .slice(1)
        .filter((node, i) =>
          node.coordinates.some((value, axis) => value !== v.nodes[i].coordinates[axis]),
        )
        .map((node) => node.id),
    )
  })
  it('does not disclose future journey records until explicitly enabled', () => {
    expect(journeySegments(view('kangxi', 1661)).features).toEqual([])
    expect(visibleJourneyNodes(view('sushi', 1080)).some((node) => node.year > 1080)).toBe(false)
    expect(
      journeySegments(view('sushi', 1080, null, true)).features.some(
        (f) => f.properties!.status === 'future',
      ),
    ).toBe(true)
  })
  it('keeps Zhang Qian’s same-year visits in source order and excludes his deputies’ destinations', () => {
    const nodes = journeyByPerson.get('zhangqian')!.nodes
    expect(nodes.filter((node) => node.year === -128).map((node) => node.id)).toEqual([
      'zhangqian-dayuan',
      'zhangqian-kangju',
      'zhangqian-yuezhi',
      'zhangqian-daxia',
    ])
    expect(nodes.filter((node) => node.year >= -119).map((node) => node.id)).toEqual([
      'zhangqian-wusun',
      'zhangqian-second-return',
    ])
    expect(nodes.map((node) => node.location).join(' ')).not.toMatch(/身毒|安息/)
  })
  it('requires source citations, chronological ordering and lifetime-compatible nodes', () => {
    for (const journey of journeys) {
      const person = personById.get(journey.personId)!
      expect(person).toBeDefined()
      expect(journey.nodes.map((node) => node.year)).toEqual(
        [...journey.nodes.map((node) => node.year)].sort((a, b) => a - b),
      )
      expect(new Set(journey.nodes.map((node) => node.id)).size).toBe(journey.nodes.length)
      for (const node of journey.nodes) {
        expect(Number.isInteger(node.year) && node.year !== 0, node.id).toBe(true)
        expect(node.coordinates[0], node.id).toBeGreaterThanOrEqual(-180)
        expect(node.coordinates[0], node.id).toBeLessThanOrEqual(180)
        expect(node.coordinates[1], node.id).toBeGreaterThanOrEqual(-85)
        expect(node.coordinates[1], node.id).toBeLessThanOrEqual(85)
        expect(node.sources.length).toBeGreaterThan(0)
        expect(node.locationNote.length).toBeGreaterThan(0)
        if (person.birth !== null) expect(node.year).toBeGreaterThanOrEqual(person.birth)
        if (person.death !== null) expect(node.year).toBeLessThanOrEqual(person.death)
      }
    }
  })
  it('finds major people and aliases without depending on event participation', () => {
    for (const query of [
      '苏轼',
      '苏东坡',
      '蘇軾',
      '李白',
      '李清照',
      '孔子',
      '王羲之',
      '辛弃疾',
      '曹雪芹',
      '徐霞客',
      '康熙',
      '玄烨',
    ])
      expect(
        people.some((person) => matchesPerson(person, query)),
        query,
      ).toBe(true)
    expect(people.length).toBeGreaterThan(500)
    expect(personFocusYear(personById.get('kangxi')!, 230, journeyByPerson.get('kangxi'))).toBe(
      1654,
    )
    expect(personFocusYear(personById.get('sushi')!, 1080, journeyByPerson.get('sushi'))).toBe(1080)
  })
})
