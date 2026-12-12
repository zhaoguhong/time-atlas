import { deepStrictEqual } from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import type { PolityFeature } from '../types'
import { fromOrdinal, toOrdinal } from './history'
import provenance from '../../public/data/provenance.json'
import { unpackTerritories } from './territory-codec'
import { activeMapFeatures, polityOrder, mapTerritoryWindow } from './maps'

const mapData = (id: string): PolityFeature[] =>
  JSON.parse(
    readFileSync(new URL(`../../.cache/map-archives/${id}.geojson`, import.meta.url), 'utf8'),
  ).features

describe('historical map source corrections', () => {
  it('shows Wei, Shu and Wu in 230 without extending Han beyond its end', () => {
    const active = activeMapFeatures(mapData('three'), 230)
    const names = new Set(active.map((feature) => feature.properties.name))
    expect(names.has('Han Dynasty')).toBe(false)
    for (const name of ['Cao Wei', 'Shu Han', 'Eastern Wu']) expect(names.has(name)).toBe(true)
    const legend = [...new Map(active.map((f) => [f.properties.name, f.properties])).values()].sort(
      polityOrder,
    )
    expect(legend.slice(0, 3).map((p) => p.name)).toEqual(
      expect.arrayContaining(['Cao Wei', 'Shu Han', 'Eastern Wu']),
    )
  })
  it('discloses display-name corrections while preserving the original records', () => {
    const source = mapData('jin')
    const before = JSON.stringify(source)
    const jin = activeMapFeatures(source, 350).find((f) => f.properties.name === 'Western Jin')!
    expect(jin.properties.nameZh).toBe('东晋')
    expect(jin.properties.displayNote).toContain('原始名称和时间区间保留')
    expect(JSON.stringify(source)).toBe(before)
    const wu = activeMapFeatures(mapData('han'), 208).find(
      (f) => f.properties.name === 'Eastern Wu',
    )!
    expect(wu.properties.nameZh).toBe('孙氏势力')
    expect(wu.properties.name).toBe('Eastern Wu')
  })
  it('keeps distinct branches, homonyms and government forms in the Chinese labels', () => {
    const cases = [
      ['spring', -600, 'Cao', '曹国'],
      ['song', 1060, 'Qocho Kingdom', '高昌回鹘'],
      ['song', 1060, 'Eastern Kara-Khanids', '东喀喇汗王朝'],
      ['song', 1060, 'Western Karakhanid Khanate', '西喀喇汗王朝'],
      ['song', 1060, 'Great Seljuk Empire', '塞尔柱帝国'],
      ['qing', 1850, 'French Second Republic', '法兰西第二共和国'],
    ] as const
    for (const [period, year, raw, name] of cases) {
      const feature = activeMapFeatures(mapData(period), year).find(
        (f) => f.properties.name === raw,
      )
      expect(feature?.properties.nameZh, raw).toBe(name)
    }
  })
  it('qualifies the overextended Ngô source at the year boundary', () => {
    const features = mapData('song')
    const at = (year: number) =>
      activeMapFeatures(features, year).find((f) => f.properties.name === 'Ngô Dynasty')!.properties
    expect(at(965).nameZh).toBe('越南吴朝')
    expect(at(966).nameZh).toBe('越南北部（归属待核）')
    expect(at(966).displayNote).toContain('十二使君')
    expect(at(966).id).toBe(at(965).id)
  })
  it('keeps source qualifications in details rather than ancient map names', () => {
    for (const [period, year, original, label] of [
      ['shang', -1200, 'Shang Dynasty', '商'],
      ['western-zhou', -1000, 'Zhou Dynasty', '周'],
      ['spring', -500, 'Later Zhou', '周王室'],
    ] as const) {
      const source = mapData(period)
      const before = JSON.stringify(source)
      const displayed = activeMapFeatures(source, year).find((f) => f.properties.name === original)!
      expect(displayed).toBeDefined()
      expect(displayed.properties.nameZh).toBe(label)
      expect(displayed.properties.displayNote).toMatch(/来源|原始记录/)
      expect(JSON.stringify(source)).toBe(before)
    }
  })
  it('does not present a combined period polygon as a single dynasty', () => {
    const source = mapData('song')
    const combined = source.find(
      (feature) => feature.properties.name === '(Five Dynasties and Ten Kingdoms)',
    )!
    const displayed = activeMapFeatures(source, 960).find(
      (feature) => feature.properties.id === combined.properties.id,
    )!
    expect(displayed.properties.nameZh).toBe('五代十国')
    expect(displayed.properties.displayNote).toContain('不是一个统一政权')
    expect(displayed.geometry).toEqual(combined.geometry)
    expect(displayed.properties.from).toBe(combined.properties.from)
    expect(combined.properties.nameZh).toBe('(Five Dynasties and Ten Kingdoms)')
  })
})

it('resolves every window to the original features, in source order, without a year zero', () => {
  for (const epoch of provenance.epochs) {
    for (const chunk of epoch.chunks) {
      const source: PolityFeature[] = JSON.parse(
        readFileSync('public/data/maps/' + chunk.file, 'utf8'),
      ).features
      const span = chunk.bytes > 2 * 1024 * 1024 ? 5 : 20
      for (let year = chunk.from; year <= chunk.to;) {
        const { url, next } = mapTerritoryWindow(year)
        const until = fromOrdinal(Math.min(toOrdinal(chunk.to), toOrdinal(year) + span - 1))
        const file = 'public' + url
        const packed = JSON.parse(readFileSync(file, 'utf8'))
        deepStrictEqual(
          unpackTerritories(packed),
          source.filter(({ properties: p }) => p.from <= until && p.to >= year),
          file,
        )
        expect(mapTerritoryWindow(until).url).toBe(url)
        year = fromOrdinal(toOrdinal(until) + 1)
        expect(next).toBe(year > provenance.range[1] ? null : year)
      }
    }
  }
})
