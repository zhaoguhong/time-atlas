import { gzipSync } from 'node:zlib'
import { describe, expect, it } from 'vitest'
import * as catalog from '../data/catalog'
import directory from '../data/generated/track-search.json'
import { journeyByPerson } from '../data/journeys'
import { eventAtPlace, placeById } from './exploration'
import { createGlobalSearch } from './global-search'
import { trackCollections, trackSearchDirectory } from './track-atlas'
import { trackHref } from './track-links'

const search = createGlobalSearch(catalog)

describe('atlas search across catalogs', () => {
  it('resolves common terms across regional collections and newly documented cities', () => {
    for (const [query, id] of [
      ['一战', 'modern-first-world-war'],
      ['二战', 'modern-second-world-war'],
      ['石油危机', 'modern-oil-crisis'],
      ['ASEAN', 'region-asean'],
      ['越战', 'vietnam-war'],
      ['海瑞', 'hai-rui-memorial'],
      ['大理', 'mongols-enter-dali'],
      ['明州', 'mingzhou-seat-sanjiangkou'],
      ['基多', 'quito-colonial-city'],
      ['拉合尔', 'lahore-shalamar-gardens'],
    ])
      expect(
        search(query).some((hit) => hit.type === 'event' && hit.id === id),
        query,
      ).toBe(true)
  })

  it('treats signed years as dates and rejects year zero and out-of-range input', () => {
    for (const query of ['0', '0年', '公元前０年', '2001年', '前10001'])
      expect(search(query)).toEqual([])
    for (const [query, year] of [
      ['221', 221],
      ['-221', -221],
      ['公元 前 ２２１ 年', -221],
      ['-1', -1],
      ['1', 1],
      ['2000年', 2000],
    ] as const) {
      const [target, ...events] = search(query)
      expect(target).toMatchObject({ type: 'year', id: String(year) })
      expect(events.map((e) => e.id)).toEqual(
        catalog.events.filter((e) => e.year === year).map((e) => e.id),
      )
    }
    expect(
      search('貞觀元年')
        .slice(0, 2)
        .map((item) => item.id),
    ).toEqual(['627', '1102'])
    for (const q of ['前221 秦', '秦 公元前 221 年', '公元前221 秦']) {
      expect(search(q).map((result) => result.title)).toContain('秦统一六国')
    }
    expect(search('221 秦').map((result) => result.title)).not.toContain('秦统一六国')
    expect(search('苏轼 元丰五年')[0]).toMatchObject({ type: 'event', id: 'sushi-red-cliff' })
  })

  it('ranks spelling, courtesy names and specific contextual terms ahead of incidental mentions', () => {
    for (const query of ['蘇東坡', '子瞻', 'su shi', 'sū shì', 'SU-SHI']) {
      expect(search(query)[0], query).toMatchObject({ type: 'person', id: 'sushi' })
    }
    expect(search('su shi')).toEqual(search('sushi'))
    expect(
      search('lb')
        .slice(0, 3)
        .every((result) => result.type === 'person'),
    ).toBe(true)
    expect(search('lb').slice(0, 12)).toContainEqual(
      expect.objectContaining({ type: 'person', id: 'libai' }),
    )
    expect(search('赤壁 周瑜')[0]).toMatchObject({ id: 'chibi', reason: '相关人物：周瑜' })
    expect(search('黄州 1082')[0]).toMatchObject({ type: 'event', id: 'sushi-red-cliff' })
    expect(search('汴京')[0]).toMatchObject({ type: 'place', id: 'kaifeng' })
  })

  it('opens only attested visits, with distinct identifiers for repeated places', () => {
    const points = journeyByPerson
      .get('sushi')!
      .nodes.filter((node) => node.location.includes('黄州'))
    expect(points).toHaveLength(2)
    for (const query of ['苏轼 黄州', '蘇東坡 黃州 行跡', '黄州 苏轼', '苏轼黄州']) {
      expect(
        search(query)
          .filter((r) => r.type === 'journey')
          .map((r) => r.point),
      ).toEqual(points.map((node) => node.id))
    }
    expect(search('苏轼 黄州')[0]).toMatchObject({
      type: 'journey',
      id: 'sushi',
      point: 'sushi-huangzhou',
    })
    expect(search('苏轼 黄州').find((result) => result.type === 'event')?.id).toBe(
      'sushi-red-cliff',
    )
    expect(search('苏轼 罗马').some((result) => result.type === 'journey')).toBe(false)
  })

  it('leads with the archive and finds its existing event links under different place names', () => {
    for (const [name, id] of [
      ['西安', 'changan'],
      ['南京', 'nanjing'],
      ['漢口', 'wuhan'],
      ['伊斯坦布爾', 'constantinople'],
      ['通布图', 'timbuktu'],
      ['列宁格勒', 'saint-petersburg'],
    ]) {
      const results = search(name)
      expect(results[0], name).toMatchObject({ type: 'place', id })
      const events = results.filter((r) => r.type === 'event')
      const linked = catalog.events.filter((event) => eventAtPlace(event, placeById.get(id)!))
      expect(
        events.map((e) => e.id),
        name,
      ).toEqual(expect.arrayContaining(linked.map((e) => e.id)))
      expect(new Set(events.map((e) => e.id)).size).toBe(events.length)
    }
    expect(search('开封 1069')[0]).toMatchObject({
      id: 'wanganshi',
      reason: '地点档案：开封一带',
      sub: expect.stringContaining('东京'),
    })
    expect(search('君士坦丁堡 咖啡馆')[0]).toMatchObject({
      id: 'region-istanbul-coffeehouses',
      sub: expect.stringContaining('伊斯坦布尔'),
    })
    expect(search('伊本·白图泰 通布图')[0]).toMatchObject({
      type: 'journey',
      point: 'battuta-timbuktu',
      reason: '地点档案：廷巴克图',
    })
  })

  it('keeps ambiguous city names, other cities and regional mentions out of place expansion', () => {
    expect(search('东京').some((result) => result.id === 'kaifeng')).toBe(false)
    expect(search('东京 1868')[0]).toMatchObject({ id: 'world-meiji' })
    expect(search('开封 1868')).toEqual([])
    expect(search('德里 1605')).toEqual([])
    expect(search('马德里 1605')[0]).toMatchObject({ id: 'category-quixote' })
    expect(search('罗马 161').map((result) => result.id)).not.toContain('modern-marcus-meditations')
    expect(search('张骞 西安')[0]).toMatchObject({ type: 'journey', id: 'zhangqian' })
    expect(search('苏轼 西安')[0]).toMatchObject({ type: 'journey', point: 'sushi-changan-1064' })
    expect(search('苏轼 伊斯坦布尔').some((result) => result.type === 'journey')).toBe(false)
  })

  it('reuses every published route name without putting the full route data on the front page', () => {
    expect(directory).toEqual(trackSearchDirectory())
    expect(gzipSync(JSON.stringify(directory)).byteLength).toBeLessThan(4096)
    for (const c of trackCollections) {
      for (const route of c.routes.filter((r) => !r.id.startsWith('life-'))) {
        const href = trackHref(c.id, import.meta.env.BASE_URL, route.id)
        expect(search(route.name), route.name).toContainEqual(
          expect.objectContaining({ type: 'track', href }),
        )
      }
    }
    expect(search('鄭和下西洋')[0]).toMatchObject({
      type: 'track',
      href: '/tracks/zheng-he-voyages/',
    })
    expect(search('郑和第七次下西洋')[0]).toMatchObject({
      type: 'track',
      href: '/tracks/zheng-he-voyages/?route=zheng-seventh',
    })
    expect(search('郑和')[0]).toMatchObject({ type: 'person', id: 'zhenghe' })
    expect(search('郑和')[1]).toMatchObject({ type: 'journey', id: 'zhenghe' })
    expect(search('').map((result) => result.type)).toEqual(['rulers', 'journey', 'track'])
  })
})
