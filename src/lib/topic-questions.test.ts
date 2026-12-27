import { describe, it, expect } from 'vitest'
import * as catalog from '../data/catalog'
import { readingArticles } from '../data/articles'
import { cityGuides } from '../data/city-guides'
import { questionFor, topicQuestions } from '../data/topic-questions'
import { storyParams } from './story-position'
import { isStory } from '../data/topic-stories'
import { topicSeries, seriesPath } from '../data/topic-highlights'
import { findTopicMatch, seriesFromPath } from './topic-directory'
import { createGlobalSearch } from './global-search'

const search = createGlobalSearch(catalog)

describe('历史提问与专题入口', () => {
  it('checks every answer against a live chapter, scene and preset', () => {
    for (const q of topicQuestions) {
      for (const text of [q.title, ...(q.variants ?? [])]) expect(questionFor(text), text).toBe(q)
      if (!q.topic) {
        expect(q.scope).toBe('待补')
        expect(search(q.title)).toEqual([])
        continue
      }
      const entries = readingArticles.filter((t) => findTopicMatch(t, q.title))
      expect(
        entries.map((t) => t.id),
        q.title,
      ).toEqual([q.topic])
      const match = findTopicMatch(entries[0], q.title)!
      if (q.section) {
        expect(entries[0].searchSections?.filter((s) => s.title.includes(q.section!))).toHaveLength(
          1,
        )
        expect(match.section?.title).toContain(q.section)
      }
      if (q.scene) expect(match.scene?.number).toBe(q.scene)
      if (q.preset && isStory(q.topic)) {
        expect(Object.fromEntries(storyParams(q.topic, q.preset))).toEqual(
          Object.fromEntries(new URLSearchParams(q.preset)),
        )
      }
      const results = search(q.title)
      expect(results, q.title).toContainEqual(
        expect.objectContaining({
          type: 'topic',
          id: q.topic,
          scene: q.scene,
          paragraph: match.section?.paragraph,
          preset: q.preset,
        }),
      )
      for (const id of q.places ?? []) {
        expect(cityGuides[id]).toBeDefined()
        expect(results).toContainEqual(expect.objectContaining({ type: 'place', id }))
      }
    }
  })
  it('accepts natural paraphrases and preserves direction, dates, negation and names', () => {
    for (const [query, topic, scene] of [
      ['古代十万大军每天需要消耗多少粮食？', 'marching-army', 3],
      ['１０萬大軍，一天吃掉多少斤糧草？', 'marching-army', 3],
      ['长江是天险还是通道', 'southward', 5],
      ['从南方北伐', 'southward', 6],
      ['从北方南下', 'southward', undefined],
      ['假如没有大运河，北京还能当首都吗', 'grand-canal', 5],
      ['中国经济重心是怎样南移的', 'tang-turning-point', undefined],
    ] as const) {
      expect(search(query)[0], query).toMatchObject({ type: 'topic', id: topic, scene })
    }
    for (const text of [
      '230年十万大军一天吃多少粮',
      '岳飞北伐',
      '十万大军一天不吃粮',
      '没有长江还能南下吗',
      '北方政权为什么不能南下统一',
      '为什么南方常能南下统一',
    ])
      expect(questionFor(text), text).toBeUndefined()
  })
  it('gives each series a stable path, including static index requests', () => {
    expect(new Set(topicSeries.map(seriesPath)).size).toBe(topicSeries.length)
    for (const series of topicSeries) {
      const path = import.meta.env.BASE_URL + seriesPath(series)
      for (const address of [path, path + 'index.html', path.slice(0, -1)])
        expect(seriesFromPath(address)).toBe(series)
    }
    expect(seriesFromPath('/topics/series/unknown/')).toBeUndefined()
  })
})
