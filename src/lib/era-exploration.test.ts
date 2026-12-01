import { describe, expect, it } from 'vitest'
import { searchYear } from './year-search'
import { personEra } from './person-era'
import { personById } from '../data/catalog'
import { journeyByPerson } from '../data/journeys'
import { PILLAR_MAX_YEAR } from './history'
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
      expect(searchYear(text)?.year, text).toBe(year)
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
      expect(searchYear(text), text).toBeUndefined()
  })
})
describe('person-era camera bounds', () => {
  const person = personById.get('sushi')!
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
