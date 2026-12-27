import { gzipSync } from 'node:zlib'
import { describe, expect, it } from 'vitest'
import * as catalog from '../data/catalog'
import directory from '../data/generated/track-search.json'
import { journeyByPerson } from '../data/journeys'
import { rulerRosters } from '../data/ruler-rosters'
import { eventAtPlace, placeById } from './exploration'
import { featuredTopics, topicSeries } from '../data/topic-highlights'
import { createGlobalSearch } from './global-search'
import { trackCollections, trackSearchDirectory } from './track-atlas'
import { trackHref } from './track-links'

const search = createGlobalSearch(catalog)

describe('atlas search across catalogs', () => {
  it('finds every featured headline and label and keeps the series reading order', () => {
    for (const { title, label, id } of featuredTopics) {
      for (const text of [title.join(''), label]) {
        expect(search(text), text).toContainEqual(expect.objectContaining({ type: 'topic', id }))
      }
    }
    for (const { name, topics } of topicSeries)
      expect(
        search('《' + name + '》')
          .filter((r) => r.type === 'topic')
          .map((r) => r.id),
        name,
      ).toEqual(topics)
  })
  it('keeps chapter matches available and opens a uniquely described scene directly', () => {
    expect(search('航海鐘')).toContainEqual(
      expect.objectContaining({
        type: 'topic',
        id: 'age-of-exploration',
        paragraph: 9,
      }),
    )
    expect(search('多等两天')).toContainEqual(
      expect.objectContaining({ type: 'topic', id: 'silk-road', scene: 4 }),
    )
    expect(search('谁来送别')).toContainEqual(
      expect.objectContaining({ type: 'topic', id: 'tang-turning-point', scene: 6 }),
    )
    expect(search('龙尾洲')).toContainEqual(
      expect.objectContaining({
        type: 'topic',
        id: 'xiangyang',
        paragraph: 17,
        scene: undefined,
        sub: '章节 · 同样是顺流，张贵走了两次',
      }),
    )
  })
  it('keeps dated titles searchable without treating a partial or signed year as the same date', () => {
    for (const [query, id] of [
      ['《从868年金刚经到雕版时代书籍怎样改变知识传播》', 'buddhist-texts-and-networks'],
      ['868年的《金刚经》是怎样印成的', 'buddhist-texts-and-networks'],
      ['金剛經 868年', 'buddhist-texts-and-networks'],
      ['868年 王玠', 'buddhist-texts-and-networks'],
      ['234年 汉中', 'marching-army'],
    ]) {
      expect(search(query), query).toContainEqual(expect.objectContaining({ type: 'topic', id }))
    }
    for (const query of [
      '868年',
      '0年金刚经',
      '68年金刚经',
      '-868年金刚经',
      '前868年金刚经',
      '34年 汉中',
    ])
      expect(
        search(query).some((result) => result.type === 'topic'),
        query,
      ).toBe(false)
  })

  it('targets only a uniquely matched participation note, including dated searches', () => {
    for (const query of ['公达 留守大營', '建安五年 荀攸 留守大营']) {
      expect(search(query)[0]).toMatchObject({
        type: 'event',
        id: 'guandu',
        participantId: 'q1325053',
      })
    }
    for (const query of ['官渡之战', '荀攸', '官渡 留守大营']) {
      const match = search(query).find((item) => item.type === 'event' && item.id === 'guandu')
      expect(match).toBeDefined()
      expect(match).not.toHaveProperty('participantId')
    }
  })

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

  it('uses complete Latin aliases for polyphonic names without changing existing public links', () => {
    for (const [query, id] of [
      ['zhāng hé', 'zhang-he'],
      ['ZHANG-HE', 'zhang-he'],
      ['zhāng héng', 'q197206'],
      ['Qiú Yīng', 'q769372'],
      ['Shěn Kuò', 'shenkuo'],
      ['Yuè Yì', 'q912239'],
      ['Zhǎngsūn Wújì', 'q1192341'],
      ['Zēng Guó-fān', 'zengguofan'],
      ['Zēng Shēn', 'early-plus-person-zengshen'],
      ['Zēng Jìzé', 'depth-zengjize'],
      ['Yì Xīn', 'depth-yixin'],
    ])
      expect(search(query)[0], query).toMatchObject({ type: 'person', id })
    const both = search('Mǎ Zhōng')
    expect(
      both
        .slice(0, 2)
        .map((row) => row.id)
        .sort(),
    ).toEqual(['ma-zhong-shu', 'ma-zhong-wu'])
    expect(search('Ma-Zhong')).toEqual(both)
    expect(search('zhāng hé').some((row) => row.id === 'guandu')).toBe(true)
  })

  it('keeps source-backed succession lists distinct across dynasties and restorations', () => {
    expect(search('唐朝有哪些皇帝？')[0]).toMatchObject({ type: 'rulers', id: 'tang' })
    expect(search('大明歷代帝王')[0]).toMatchObject({ type: 'rulers', id: 'ming' })
    expect(search('宋朝的皇帝都有谁').map((r) => r.id)).toEqual(['northern-song', 'southern-song'])
    expect(search('南宋皇帝顺序')[0]).toMatchObject({ type: 'rulers', id: 'southern-song' })
    expect(search('清朝哪个皇帝最勤政')[0]).toMatchObject({ type: 'dynasty', id: 'qing' })
    expect(search('唐朝皇帝顺序表')[0]).toMatchObject({ type: 'rulers', id: 'tang' })
    expect(search('明朝有多少个皇帝')[0]).toMatchObject({ type: 'rulers', id: 'ming' })
    for (const query of ['李旦', '唐睿宗', '唐朝睿宗', '唐睿宗皇帝', '睿宗 李旦']) {
      expect(search(query)[0], query).toMatchObject({ type: 'rulers', id: 'tang', entry: 4 })
    }
    expect(search('宋光宗')[0]).toMatchObject({ type: 'rulers', id: 'southern-song' })
    expect(search('光宗').some((r) => r.type === 'rulers')).toBe(false)
    expect(search('唐太宗')[0]).toMatchObject({ type: 'person', id: 'lishimin' })
    expect(search('唐朝')[0]).toMatchObject({ type: 'dynasty', id: 'tang' })
    for (const roster of Object.values(rulerRosters)) {
      expect(roster.sources.length).toBeGreaterThan(0)
      for (const { id } of roster.entries) if (id) expect(catalog.personById.has(id), id).toBe(true)
    }
    for (const [index, { label }] of rulerRosters.ming.entries.entries()) {
      const year = search(label.split(' ')[1] + '元年')[0]
      expect(year, label).toMatchObject({ type: 'year' })
      if (index === 7) expect(year.id).toBe('1457')
    }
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

  it('finds every documented stop by name and year without adding undated visits', () => {
    for (const [id, journey] of journeyByPerson) {
      const name = catalog.personById.get(id)!.name
      for (const year of new Set(journey.nodes.map((node) => node.year))) {
        const query = name + ' ' + (year < 0 ? '前' + -year : year)
        expect(
          search(query)
            .filter((row) => row.type === 'journey')
            .map((row) => row.point),
          query,
        ).toEqual(journey.nodes.filter((node) => node.year === year).map((node) => node.id))
      }
    }
  })

  it('distinguishes a question about a year from a question about documented whereabouts', () => {
    for (const q of [
      '公元前221年发生了什么？',
      '前221年有哪些大事',
      '请问前221年有什么重要事件？',
    ]) {
      expect(search(q), q).toEqual(search('前221'))
    }
    expect(search('貞觀元年發生了什麼事？')).toEqual(search('贞观元年'))
    expect(search('0年发生了什么')).toEqual([])
    for (const q of [
      '苏轼1080年在哪里',
      '蘇軾在元豐三年去了哪裡？',
      '请问1080年苏东坡在何处？',
      '苏轼1080年在哪',
      '元丰三年苏东坡去了哪',
      '蘇軾在1080年去過哪些地方？',
    ]) {
      expect(search(q), q).toMatchObject([{ type: 'journey', point: 'sushi-huangzhou' }])
    }
    expect(search('苏轼1082年在哪儿')).toMatchObject([
      { type: 'journey', point: 'sushi-red-cliff' },
    ])
    expect(search('苏轼1081年在哪里')).toEqual([])
    expect(search('苏轼1081年在哪')).toEqual([])
    expect(search('苏轼在哪里')[0]).toMatchObject({
      type: 'journey',
      id: 'sushi',
      point: undefined,
    })
    expect(search('长安在哪里').some((row) => row.type === 'journey')).toBe(false)
    expect(search('苏轼1080年去了罗马吗')).toEqual([])
    const visits = search('长安').flatMap((hit) =>
      hit.type === 'journey' && hit.point
        ? [journeyByPerson.get(hit.id)!.nodes.find((node) => node.id === hit.point)!.year]
        : [],
    )
    expect(visits.length).toBeGreaterThan(2)
    expect(visits).toEqual([...visits].sort((a, b) => a - b))
  })

  it('keeps ambiguous Jianxing years separate and allows spaces around the dynasty', () => {
    expect(
      search('建兴元年')
        .slice(0, 3)
        .map((hit) => hit.id),
    ).toEqual(['223', '252', '313'])
    expect(search('蜀漢 建興 三年 諸葛亮在哪裡？')).toMatchObject([
      { type: 'journey', point: 'zhugeliang-dianchi', year: 225 },
    ])
    expect(search('建兴六年街亭')).toMatchObject([{ type: 'event', id: 'northern-expedition' }])
    expect(search('蜀汉 建兴三年 德信在哪里')).toMatchObject([
      { type: 'person', id: 'ma-zhong-shu', focusYear: 225 },
    ])
    expect(search('建兴三年 马忠在哪里')[0]).toMatchObject({
      type: 'person',
      id: 'ma-zhong-shu',
      focusYear: undefined,
    })
    expect(search('东吴建兴三年 马忠')).toEqual([])
  })

  it('offers only exact profiles when the requested person has no journey', () => {
    for (const query of ['建安五年荀彧在哪里', '请问文若在200年去了哪里？', '荀彧 200 在哪']) {
      expect(search(query), query).toMatchObject([
        {
          type: 'person',
          id: 'q1275315',
          focusYear: 200,
          reason: expect.stringMatching(/尚未整理个人行迹.*官渡之战/),
        },
      ])
    }
    for (const query of ['荀攸在哪里', '公達的年譜', '我想看荀攸的足迹']) {
      expect(search(query), query).toMatchObject([
        { type: 'person', id: 'q1325053', focusYear: undefined },
      ])
    }
    expect(
      search('馬忠在哪裡')
        .map((r) => r.id)
        .sort(),
    ).toEqual(['ma-zhong-shu', 'ma-zhong-wu'])
    expect(search('马忠225年在哪里')).toMatchObject([
      { type: 'person', id: 'ma-zhong-shu', focusYear: 225 },
      { type: 'person', id: 'ma-zhong-wu', focusYear: undefined },
    ])
    expect(search('荀攸在199年在哪里')).toMatchObject([
      {
        type: 'person',
        id: 'q1325053',
        focusYear: undefined,
        reason: expect.not.stringContaining('官渡'),
      },
    ])
    for (const query of [
      '荀在哪里',
      '建安五年大营在哪里',
      '荀攸0年在哪里',
      '荀攸2001年在哪',
      '苏轼1081年在哪里',
    ]) {
      expect(search(query), query).toEqual([])
    }
  })

  it('keeps name, place and year together, including era names, aliases and joined dates', () => {
    for (const q of [
      '蘇軾 黃州 1080',
      '黄州 1080 年 苏轼',
      '蘇東坡 元豐三年',
      '元丰三年 苏轼 黄州',
      '1080年苏轼在黄州',
      '苏轼1080年黄州',
      '苏轼 黄州 元丰 三年',
    ]) {
      expect(
        search(q)
          .filter((entry) => entry.type === 'journey')
          .map((entry) => entry.point),
        q,
      ).toEqual(['sushi-huangzhou'])
    }
    const chibi = search('苏轼 黄州 1082')
    expect(chibi[0]).toMatchObject({ type: 'event', id: 'sushi-red-cliff' })
    expect(chibi).toContainEqual(
      expect.objectContaining({ type: 'journey', point: 'sushi-red-cliff' }),
    )
    expect(search('苏轼 西安 1064')).toContainEqual(
      expect.objectContaining({ point: 'sushi-changan-1064' }),
    )
    for (const q of [
      '苏轼 黄州 1081',
      '苏轼 罗马 1080',
      '苏轼 0年',
      '苏轼 1080 1082',
      '黄州 1080年 苏轼 0年',
    ]) {
      expect(
        search(q).filter((entry) => entry.type === 'journey'),
        q,
      ).toEqual([])
    }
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
