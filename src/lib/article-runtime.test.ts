import { expect, test } from 'vitest'
import chaptersByGuide from '../data/generated/topic-chapters.json'
import { readingArticles, articleGuides, articleTourCatalog } from '../data/article-runtime'
import {
  readingArticles as originals,
  articleGuides as guides,
  articleTourCatalog as catalog,
} from '../data/articles'

import { topicMatchesQuery, topicReadingStats } from './topic-directory'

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
