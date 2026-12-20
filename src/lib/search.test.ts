import { describe, expect, it } from 'vitest'
import { eventById, personById } from '../data/catalog'
import { matchesEvent, eventSearchMatch } from './search'
import { normalizeSearchText } from './search-text'

describe('catalog search discovery', () => {
  it('folds only complete code points after a simplified prefix, including non-BMP Han', () => {
    expect(normalizeSearchText('官渡之戰 𠁞留守大營')).toBe('官渡之战𠀾留守大营')
    expect(normalizeSearchText('𠀀𠁞A𠀀')).toBe('𠀀𠀾a𠀀')
    expect(normalizeSearchText('苏轼 黄州 １０８２')).toBe('苏轼黄州1082')
  })

  it('finds existing events through their summaries and reading themes', () => {
    const tax = eventById.get('lu-land-tax')!
    expect(tax.title).not.toContain('赋税')
    expect(matchesEvent(tax, '赋税')).toBe(true)
    expect(eventSearchMatch(tax, '赋税')?.reason).toBe('介绍提及“赋税”')

    const silk = eventById.get('early-plus-han-silk-market')!
    expect(matchesEvent(silk, '经济贸易')).toBe(true)
    expect(eventSearchMatch(silk, '经济贸易')?.reason).toBe('主题：经济贸易')
  })

  it('resolves a linked person name, courtesy name and aliases without linking unrelated events', () => {
    const chibi = eventById.get('chibi')!
    for (const query of ['周瑜', '公瑾', ' ZHOU YU ']) {
      expect(matchesEvent(chibi, query, personById), query).toBe(true)
      expect(eventSearchMatch(chibi, query, personById)?.reason, query).toBe('相关人物：周瑜')
      expect(matchesEvent(eventById.get('lu-land-tax')!, query, personById), query).toBe(false)
    }
    expect(matchesEvent(chibi, '公瑾')).toBe(false)
  })

  it('searches a single documented action without borrowing another participant’s role', () => {
    const battle = eventById.get('guandu')!
    const find = (query: string) => eventSearchMatch(battle, query, personById)
    for (const query of ['官渡 留守大营', '公达 留守大营', '留守大營', '荀攸 留守大营']) {
      expect(find(query)?.reason, query).toContain('荀攸')
      expect(find(query)?.reason, query).toContain('留守大营')
    }
    for (const query of ['贾诩 留守大营', '荀彧 留守大营', '文和 留守大营', '留守大营 担当前锋']) {
      expect(find(query), query).toBeUndefined()
    }
    expect(find('曹洪 留守大营')?.reason).toContain('曹洪和荀攸')
    expect(find('官渡 留守大营')?.reason).toContain('荀攸、曹洪')
    const incomplete = { ...battle, peopleNotes: { q1325053: '荀攸与曹洪留守大营。' } }
    expect(eventSearchMatch(incomplete, '贾诩 留守大营', personById)).toBeUndefined()
    expect(find('文和 支持许攸')?.reason).toContain('贾诩')
    expect(find('荀彧 后方')?.reason).toContain('荀彧')
    expect(find('官渡 荀攸')?.reason).toBe('相关人物：荀攸')
    expect(eventSearchMatch({ ...battle, people: [] }, '留守大营', personById)).toBeUndefined()
  })

  it('matches namesakes by their own aliases and evidence', () => {
    const south = eventById.get('early-plus-zhuge-south')!
    const north = eventById.get('yanzhou-guan')!
    for (const name of ['馬忠', '马忠', 'Ma Zhong']) {
      expect(eventSearchMatch(south, name, personById)?.reason).toContain('马忠（蜀）')
      expect(eventSearchMatch(north, name, personById)?.reason).toContain('马忠（吴）')
    }
    for (const name of ['狐笃', '德信', '蜀汉马忠']) {
      expect(matchesEvent(north, name, personById)).toBe(false)
      expect(matchesEvent(south, name, personById)).toBe(true)
    }
    expect(matchesEvent(south, '东吴马忠', personById)).toBe(false)
    expect(matchesEvent(north, '东吴马忠', personById)).toBe(true)
    expect(eventSearchMatch(north, '马忠 章乡', personById)?.reason).toContain('潘璋')
    expect(eventSearchMatch(south, '马忠 章乡', personById)).toBeUndefined()
    expect(eventSearchMatch(eventById.get('guandu')!, '公达 留守大营', personById)?.reason).toMatch(
      /^参与说明 · 荀攸建议/,
    )
  })

  it('prioritizes titles and aliases above linked people and summary mentions', () => {
    const chibi = eventById.get('chibi')!
    const title = { ...chibi, title: '周瑜', aliases: [] }
    const partialTitle = { ...chibi, title: '周瑜率军', aliases: [] }
    const alias = { ...chibi, aliases: ['周瑜'] }
    const summaryOnly = { ...chibi, people: [] }
    const ranked = [summaryOnly, chibi, partialTitle, title, alias].sort(
      (a, b) =>
        eventSearchMatch(a, '周瑜', personById)!.rank -
        eventSearchMatch(b, '周瑜', personById)!.rank,
    )
    expect(ranked).toEqual([title, alias, partialTitle, chibi, summaryOnly])
  })

  it('preserves title, alias, date and location searches and empty filters', () => {
    const opiumWar = eventById.get('opium-war')!
    for (const query of ['第一次 鸦片战争', '1840', opiumWar.location, '  '])
      expect(matchesEvent(opiumWar, query), query).toBe(true)
    expect(matchesEvent(eventById.get('sino-japanese')!, '甲午中日战争')).toBe(true)
    expect(matchesEvent(opiumWar, '不存在的检索词')).toBe(false)
  })
})
