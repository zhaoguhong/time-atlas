import { describe, expect, it } from 'vitest'
import { searchYears, invalidReignHint } from './year-search'
import { personEra, personEraStops } from './person-era'
import { personById } from '../data/catalog'
import { journeyByPerson } from '../data/journeys'
import { PILLAR_MAX_YEAR, lifeDates } from './history'
import { pillarWindow } from './time-pillar'

describe('year expressions', () => {
  it('resolves signed, civil and bounded reign years', () => {
    for (const [text, year] of [
      ['公元 前 ２２１ 年', -221],
      ['前221年', -221],
      ['-221', -221],
      ['公元1082年', 1082],
      ['北宋元丰五年', 1082],
      ['建安十三年', 208],
      ['元丰元年', 1078],
      ['嘉佑二年', 1057],
      ['康熙六十一年', 1722],
      ['乾隆六十年', 1795],
    ] as const)
      expect(searchYears(text)[0]?.year, text).toBe(year)
    for (const text of [
      '0',
      '公元前0年',
      '元丰九年',
      '元丰十十年',
      '康熙六十二年',
      '乾隆六十一年',
      '前10001年',
      '2001',
      '-前1年',
      '宋元丰五十六',
    ])
      expect(searchYears(text), text).toEqual([])
  })
})
describe('person-era camera bounds', () => {
  const person = personById.get('sushi')!
  it('discloses other chronologies without adding additional life events', () => {
    const zeng = personById.get('early-plus-person-zengshen')!
    expect(lifeDates(zeng)).toContain('纪年有异说')
    const era = personEra(zeng)!
    expect(era).toMatchObject({ from: -505, to: -435, dates: '前505—前435年（有异说）' })
    const points = personEraStops(zeng, era, undefined, [])
    expect(points.map((s) => s.year)).toEqual([-505, -435])
    for (const point of points) expect(point.detail).toMatch(/前507年.*前436年/)
  })
  it('keeps lifespan and verified activity separate, including single-year and partial records', () => {
    expect(personEra(person, journeyByPerson.get(person.id))).toMatchObject({
      from: 1037,
      to: 1101,
      label: '生卒年',
      span: 64,
    })
    const unknown = { ...person, birth: null, death: null }
    expect(personEra(unknown)).toBeNull()
    expect(personEra(unknown, journeyByPerson.get(person.id))).toMatchObject({
      label: '有记录的年代',
    })
    expect(personEra({ ...unknown, death: 1079 })).toMatchObject({
      from: 1079,
      to: 1079,
      dates: '1079年',
      label: '有记录的年代',
    })
    expect(personEra({ ...unknown, birth: 2010 })).toBeNull()
    expect(personEra({ ...person, birth: 1990, death: 2010 })).toMatchObject({
      from: 1990,
      to: PILLAR_MAX_YEAR,
    })
  })
  it('shows both ends of an odd-length span across the common era', () => {
    const era = personEra({ ...person, birth: -3, death: 3 })!
    const window = pillarWindow(era.year, era.span)
    expect(era.year).not.toBe(0)
    expect(window.bottom).toBeLessThanOrEqual(-3)
    expect(window.top).toBeGreaterThanOrEqual(2)
  })
})

it('lists ambiguous eras and bounds each candidate independently', () => {
  expect(searchYears('建興元年').map((c) => c.year)).toEqual([223, 252, 313])
  expect(searchYears('建兴三年').map((c) => c.year)).toEqual([225, 315])
  expect(searchYears('建兴六年')).toEqual([{ year: 228, reign: '蜀汉建兴六年' }])
  expect(searchYears('孫吳建興二年')).toEqual([{ year: 253, reign: '孙吴建兴二年' }])
  expect(searchYears('吴建兴三年')).toEqual([])
  expect(searchYears('建兴十六年')).toEqual([])
  expect(searchYears('蜀汉建兴十五年')[0]?.year).toBe(237)
  expect(searchYears('蜀章武三年')[0]?.year).toBe(223)
  expect(searchYears('魏黄初七年')[0]?.year).toBe(226)
  expect(invalidReignHint('东吴建兴三年')).toEqual({
    alternative: '建兴三年',
    message: expect.stringContaining('孙吴建兴（252—253年）'),
  })
  expect(invalidReignHint('建兴十六年')?.alternative).toBe('建兴元年')
  expect(invalidReignHint('建兴三年')).toBeUndefined()
  expect(invalidReignHint('苏轼0年')).toBeUndefined()
  expect(searchYears('貞觀元年').map((match) => match.year)).toEqual([627, 1102])
  expect(searchYears('唐貞觀二十三年').map((match) => match.year)).toEqual([649])
  expect(searchYears('貞觀二十四年')).toEqual([])
  expect(searchYears('至元元年').map((match) => match.year)).toEqual([1264, 1335])
  expect(searchYears('元狩元年')[0]?.year).toBe(-122)
})
