import { describe, expect, it } from 'vitest'
import { bookUrl, canonicalSource, canonicalSources } from '../data/sources'
import { events, people, eventById, personById } from '../data/content'
import { visibleSourceNote } from './editorial-notes'

describe('canonical source references', () => {
  it('resolves authored citations and legacy links to the same checked volume', () => {
    for (const [name, volume, path] of [
      ['唐六典', '5', '唐六典/卷05'],
      ['宣和畫譜', '11', '宣和畫譜/卷十一'],
      ['通典', '34', '通典/卷034'],
      ['太平廣記', '82', '太平廣記/卷第082'],
      ['太平廣記', '488', '太平廣記/卷第488'],
      ['歷代名畫記', '10', '歷代名畫記/卷第十'],
      ['圖繪寶鑑', '4', '圖繪寳鑑_(四庫全書本)/卷4'],
      ['圖畫見聞志', '2', '圖畫見聞誌/卷二'],
      ['柳河東集', '29', '柳河東全集_(蔣之翹輯注)/卷29'],
      ['茶經', '1', '茶經/卷上'],
      ['松陵集', '', '松陵集_(四庫全書本)/全覽'],
      ['梧桐雨', '', '唐明皇秋夜梧桐雨'],
    ]) {
      const base = 'https://zh.wikisource.org/wiki/'
      const url = base + name + (volume ? '/卷' + volume : '')
      const source = { title: name, url, note: '原注' }
      const result = canonicalSource(source)
      expect(result).toEqual({ ...source, url: base + path })
      expect(bookUrl(name, volume)).toBe(result.url)
      expect(canonicalSource(result)).toEqual(result)
      expect(source.url).toBe(url)
    }
  })

  it('does not infer a volume, replace a cited chapter with a full work, or discard a fragment', () => {
    for (const path of ['新唐書/卷83', '杜工部集/卷17', '松陵集/卷1', '唐六典/卷5#兵部']) {
      const source = { title: path, url: 'https://zh.wikisource.org/wiki/' + path }
      expect(canonicalSource(source)).toEqual(source)
    }
    const other = { title: '唐六典', url: 'https://example.org/wiki/唐六典/卷5' }
    expect(canonicalSource(other)).toEqual(other)
  })

  it('merges repeated volumes after normalization without losing notes or mutating inputs', () => {
    const input = [
      { title: '卷54', url: 'https://zh.wikisource.org/wiki/三國志/卷054', note: '战争经过' },
      { title: '卷54', url: 'https://zh.wikisource.org/wiki/三國志/卷54', note: '人物活动' },
    ]
    expect(canonicalSources(input)).toEqual([
      {
        title: '卷54',
        url: 'https://zh.wikisource.org/wiki/三國志/卷54',
        note: '战争经过；人物活动',
      },
    ])
    expect(input[0].note).toBe('战争经过')
  })

  it('keeps separate chapters and removes duplicate citations across the content collection', () => {
    for (const record of [...events, ...people]) {
      expect(new Set(record.sources.map((source) => source.url)).size, record.id).toBe(
        record.sources.length,
      )
    }
    const chibi = events.find((event) => event.id === 'chibi')!
    expect(chibi.sources.map((source) => source.url)).toEqual(
      expect.arrayContaining([
        'https://zh.wikisource.org/wiki/三國志/卷01',
        'https://zh.wikisource.org/wiki/三國志/卷32',
        'https://zh.wikisource.org/wiki/三國志/卷54',
      ]),
    )
    expect(chibi.sources).toHaveLength(3)
  })
})

describe('role-specific references', () => {
  it('pairs each citation with its event source and the same role in both records', () => {
    for (const event of events) {
      for (const [personId, citations] of Object.entries(event.roleSources ?? {})) {
        expect(event.peopleNotes?.[personId]).toBeTruthy()
        expect(personById.get(personId)?.roleSources?.[event.id]).toEqual(citations)
        for (const { url } of citations) {
          const original = url.split('#')[0]
          expect(event.sources.map((source) => source.url)).toContain(original)
        }
      }
    }
    for (const person of people) {
      for (const [eventId, citations] of Object.entries(person.roleSources ?? {}))
        expect(eventById.get(eventId)?.roleSources?.[person.id]).toEqual(citations)
    }
  })

  it('keeps similar names, different passages and unassigned roles distinct', () => {
    const roles = eventById.get('guandu')!.roleSources!
    expect(roles.q1275315[0].url).toMatch(/卷10#荀彧$/)
    expect(roles.q1325053[0].url).toMatch(/卷10#荀攸$/)
    expect(roles.q559700.map((s) => s.url.split('#')[1])).toEqual(['賈詡', '荀攸'])
    expect(eventById.get('dongzhuo')!.roleSources?.q450370).toBeUndefined()
    expect(personById.get('q450370')!.roleSources?.dongzhuo).toBeUndefined()
  })
})

it('omits only complete boilerplate from merged notes and retains qualifications', () => {
  const redundant = '原典参考；本站介绍为现代中文编写，未复制原文。'
  const caveat = '地点待考；两书纪年有异。'
  expect(visibleSourceNote(redundant)).toBeUndefined()
  expect(visibleSourceNote(caveat + '；' + redundant)).toBe(caveat)
  expect(visibleSourceNote(redundant + '；' + caveat + '\n' + caveat)).toBe(caveat)
  expect(visibleSourceNote('尚未核验；原典参考')).toBe('尚未核验；原典参考')
})
