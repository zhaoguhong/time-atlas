import { describe, expect, it } from 'vitest'
import { placeById } from './exploration'
import { shortMapLabel } from './map-labels'
import { comparePersonTracks, comparisonCities } from './person-track-comparison'
import { trackCollections } from './track-atlas'

const lives = trackCollections.filter((entry) => entry.personId).map((entry) => entry.routes[0])
const life = (person: string) => lives.find(({ id }) => id === 'life-' + person)!
const song = [life('sushi'), life('liqingzhao')]

describe('personal chronology comparisons', () => {
  it('ties each reviewed label to a sourced chronology entry in a known place group', () => {
    const ids = new Set<string>()
    const stops = lives.flatMap((route) => route.stops)
    for (const [id, aliases] of Object.entries(comparisonCities)) {
      const place = placeById.get(id)!
      expect(place).toBeDefined()
      for (const [name, entries] of Object.entries(aliases)) {
        for (const entry of entries) {
          const records = stops.filter((stop) => stop.id === entry)
          expect(records, entry).toHaveLength(1)
          const [stop] = records
          expect(ids.has(entry), entry).toBe(false)
          ids.add(entry)
          expect(shortMapLabel(stop.name)).toBe(name)
          expect(stop.sources.length).toBeGreaterThan(0)
          // 江宁 and 越州 are disambiguated in the chronology itself.
          if (!place.names.includes(name))
            expect(stop.name).toContain(place.name.replace(/一带$/, ''))
        }
      }
    }
  })

  it('keeps exact matches separate and aligns only the reviewed aliases when requested', () => {
    const original = comparePersonTracks(song, false)
    expect(original.names.map(({ name }) => name)).toEqual(['汴京'])
    expect(original.available).toBe(2)
    expect(original.cities).toEqual([])
    const { cities, names } = comparePersonTracks(song, true)
    expect(names).toEqual(original.names)
    expect(cities.map(({ name }) => name)).toEqual(['南京一带', '杭州一带'])
    expect(cities[0].columns.map((stops) => stops.map((s) => [s.dateLabel, s.name]))).toEqual([
      [['1084年', '金陵 · 今南京']],
      [
        ['1128年', '建康 · 今江苏南京'],
        ['1129年', '建康 · 今江苏南京'],
      ],
    ])
    expect(cities[0].columns[0][0].coordinates).not.toEqual(cities[0].columns[1][0].coordinates)
    expect(cities[1].columns.map((stops) => stops.map((s) => s.year))).toEqual([
      [1071, 1089, 1090],
      [1132],
    ])
    expect(cities[1].columns[0][2].name).toBe('杭州 · 西湖')
    const { cities: west } = comparePersonTracks([life('linzexu'), life('xuanzang')], true)
    expect(west[0].columns[1][0].dateLabel).toBe('约629年')
    const { cities: east } = comparePersonTracks([life('wangyangming'), life('liqingzhao')], true)
    expect(east[0].columns[1].map((stop) => stop.year)).toEqual([1130, 1131])
  })

  it('ignores reference points, unverified labels, adjacent towns and mentions in other records', () => {
    for (const pair of [
      ['zhangqian', 'linzexu'],
      ['xuxiake', 'liqingzhao'],
      ['sushi', 'q714061'],
    ])
      expect(comparePersonTracks(pair.map(life), true).cities).toEqual([])
    const linan = song[1].stops.find((stop) => stop.id === 'liqingzhao-record-linan')!
    for (const change of [{ id: 'unreviewed' }, { name: '临安府一带' }, { sources: [] }]) {
      const unverified = { ...song[1], stops: [{ ...linan, ...change }] }
      expect(comparePersonTracks([song[0], unverified], true).cities).toEqual([])
    }
  })

  it('keeps every original stop exactly once, preserving column order for every pair in either mode', () => {
    for (const left of lives) {
      for (const right of lives) {
        if (left === right) continue
        const pair = [left, right]
        for (const matchCity of [false, true]) {
          const { cities, names, other } = comparePersonTracks(pair, matchCity)
          const groups = [...cities, ...names].map((group) => group.columns)
          pair.forEach(({ stops }, i) => {
            const columns = [...groups, other].map((column) => column[i])
            const actual = columns.flat()
            expect(actual).toHaveLength(stops.length)
            expect(new Set(actual)).toEqual(new Set(stops))
            for (const column of columns) {
              const order = column.map((stop) => stops.indexOf(stop))
              expect(order).toEqual(order.slice().sort((a, b) => a - b))
            }
          })
        }
      }
    }
  })
})
