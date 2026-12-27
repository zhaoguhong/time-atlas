import { expect, test } from 'vitest'
import chaptersByGuide from '../data/generated/topic-chapters.json'
import { readingArticles, articleGuides, articleTourCatalog } from '../data/article-runtime'
import {
  readingArticles as originals,
  articleGuides as guides,
  articleTourCatalog as catalog,
} from '../data/articles'

import { findTopicMatch, topicMatchesQuery, topicReadingStats } from './topic-directory'

test('chapter search uses visible titles and curated concepts, with old titles last', () => {
  for (const [query, id, paragraph] of [
    ['秦始皇', 'qin-unification', 0],
    ['水下七刻', 'qin-unification', 3],
    ['萧何', 'qin-unification', 6],
    ['馬匹', 'mongol-conquests', 9],
    ['敦煌 金刚经', 'buddhist-texts-and-networks', 17],
    ['王玠', 'buddhist-texts-and-networks', 17],
    ['須菩提', 'buddhist-texts-and-networks', 6],
    ['杭州', 'grand-canal', 8],
    ['季風', 'age-of-exploration', 0],
    ['航海鐘', 'age-of-exploration', 9],
    ['测经度', 'age-of-exploration', 9],
  ] as const) {
    const article = readingArticles.find((a) => a.id === id)!
    const hit = findTopicMatch(article, query)
    expect(hit?.section?.paragraph, query).toBe(paragraph)
    expect(hit?.section?.title, query).toEqual(
      originals.find((a) => a.id === id)!.article.headings?.[paragraph],
    )
  }
  const qin = readingArticles.find((a) => a.id === 'qin-unification')!
  expect(findTopicMatch(qin, '三国')?.section?.supplement).toBe(true)
  expect(findTopicMatch(qin, '赤壁之后孙刘为什么还会交战')?.formerTitle).toBeTruthy()
  expect(
    topicMatchesQuery(
      readingArticles.find((a) => a.id === 'industry-transport-and-life')!,
      '马匹',
    ),
  ).toBe(false)
})
test('workspace index preserves directory search, reading lengths and current and saved event memberships', () => {
  expect(readingArticles.map((a) => a.id)).toEqual(originals.map((a) => a.id))
  for (const [index, article] of readingArticles.entries()) {
    const original = originals[index]
    expect(article).not.toHaveProperty('article')
    expect(article).not.toHaveProperty('sources')
    expect(article.readingStats).toEqual(topicReadingStats(original))
    expect(article.relatedEventIds).toEqual(original.relatedEventIds)
    for (const term of [
      ...(original.searchTerms ?? []),
      ...Object.values(original.article.headings ?? {}),
    ])
      expect(topicMatchesQuery(article, term)).toBe(true)
    expect(article.cover?.src).not.toContain('/src/')
  }
  expect(articleGuides.every((guide) => guide.hasChapters && !('chapters' in guide))).toBe(true)
  expect(
    articleGuides.map(({ id, steps }) => ({
      id,
      steps,
      chapters: chaptersByGuide[id as keyof typeof chaptersByGuide],
    })),
  ).toEqual(guides.map(({ id, steps, chapters }) => ({ id, steps, chapters })))
  expect(articleTourCatalog.map(({ id, steps }) => ({ id, steps }))).toEqual(
    catalog.map(({ id, steps }) => ({ id, steps })),
  )
})
