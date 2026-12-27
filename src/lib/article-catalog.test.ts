import { relocatedBookmarks } from '../data/relocated-readings'
import { expect, test } from 'vitest'
import { readingArticles, articleById, articleGuides } from '../data/articles'
import { canonicalArticleId, articleGroups } from '../data/article-groups'
import { topicTours } from '../data/topics'
import { standaloneArticles } from '../data/standalone-articles'
import { eventById } from '../data/catalog'
import { canonicalSource } from '../data/sources'
import { topicMatchesQuery } from './topic-directory'
import { topicSeries } from '../data/topic-highlights'
import { prepareQuery } from './search-text'
import {
  articleEssays,
  previousArticleTitles,
  recentArticleTitles,
  retainedGuideEvents,
} from '../data/article-essays'

const oldArticles = [...topicTours, ...standaloneArticles]

test('the public directory exposes only current article IDs', () => {
  expect(readingArticles).toHaveLength(22)
  const newIds = [
    'guanzhong',
    'southward',
    'sichuan',
    'xiangyang',
    'xinhai-revolution',
    'mongol-conquests',
    'buddhist-texts-and-networks',
    'world-wars',
  ]
  expect(articleById.size).toBe(readingArticles.length)
  for (const id of newIds) {
    const article = articleById.get(id)!
    expect(article.id).toBe(id)
    expect(article.sources?.length).toBeGreaterThan(0)
    expect(articleGuides.find((guide) => guide.id === id)?.steps.length).toBeGreaterThan(0)
  }
  for (const [id, ...aliases] of articleGroups) {
    expect(articleById.get(id)?.id).toBe(id)
    for (const oldId of aliases) expect(articleById.has(oldId)).toBe(false)
  }
  expect(
    readingArticles
      .filter((article) => topicMatchesQuery(article, '纸币'))
      .map((article) => article.id),
  ).toEqual(['tax-money-markets'])
  for (const [id, title] of Object.entries(previousArticleTitles))
    if (!relocatedBookmarks.has(id))
      expect(topicMatchesQuery(articleById.get(canonicalArticleId.get(id) ?? id)!, title)).toBe(
        true,
      )
  for (const [id, title] of Object.entries(recentArticleTitles))
    if (!relocatedBookmarks.has(id))
      expect(topicMatchesQuery(articleById.get(canonicalArticleId.get(id) ?? id)!, title)).toBe(
        true,
      )
  expect(articleById.get('silk-road')).not.toBe(articleById.get('age-of-exploration'))
  expect(
    new Set(
      [
        'west-asian-urban-worlds',
        'south-asian-societies',
        'southeast-asian-centres',
        'african-cities-and-networks',
        'american-urban-traditions',
      ].map((id) => articleById.get(canonicalArticleId.get(id) ?? id)),
    ).size,
  ).toBe(1)
})

test('directory search understands alternate spellings and places on the maps', () => {
  for (const [id, query] of [
    ['marching-army', '１０萬大軍'],
    ['marching-army', '10万大军能走多远'],
    ['marching-army', '《十萬大軍，能走多遠？》'],
    ['marching-army', '城固 驮畜'],
    ['marching-army', '五里坡'],
    ['nanhai-shipwreck', '南海一号'],
    ['nanhai-shipwreck', '南海1号'],
    ['nanhai-shipwreck', '打开南海一号的船舱'],
    ['nanhai-shipwreck', '南海1号的船舱'],
    ['nanhai-shipwreck', '船尾结构'],
    ['grand-canal', '京杭大運河'],
    ['grand-canal', '一船粮几程水'],
    ['xinhai-revolution', '一百二十五天'],
  ]) {
    expect(topicMatchesQuery(articleById.get(id)!, query), query).toBe(true)
  }
  for (const article of readingArticles)
    for (const map of article.article.maps ?? [])
      for (const place of map.places ?? [])
        expect(topicMatchesQuery(article, place.name), place.name).toBe(true)
})

test('a typed title or series works without punctuation in both search boxes', () => {
  for (const article of readingArticles) {
    for (const title of [article.name, article.question ?? article.name]) {
      const compact = title.replace(/\p{P}/gu, '')
      expect(topicMatchesQuery(article, compact), title).toBe(true)
      expect(topicMatchesQuery(article, prepareQuery('《' + compact + '》')), title).toBe(true)
    }
    expect(topicMatchesQuery(article, '《？》')).toBe(false)
  }
  for (const { name, topics } of topicSeries) {
    const found = readingArticles.filter((a) => topicMatchesQuery(a, name)).map((a) => a.id)
    expect(found.sort(), name).toEqual([...topics].sort())
  }
})

test('consolidation retains inherited sources and route maps', () => {
  for (const original of oldArticles) {
    if (relocatedBookmarks.has(original.id)) continue
    const article = articleById.get(canonicalArticleId.get(original.id) ?? original.id)!
    const urls = new Set(article.sources?.map((source) => source.url))
    for (const source of original.sources ?? [])
      expect(urls.has(canonicalSource(source).url)).toBe(true)
    for (const id of original.routeIds ?? []) expect(article.routeIds).toContain(id)
    expect(article.searchTerms).toContain(original.name)
  }
})

test('combined event guides retain explicit membership, unique IDs and chronological order', () => {
  for (const guide of articleGuides) {
    const group = articleGroups.find(([id]) => id === guide.id)!
    const ids = new Set([
      ...(articleEssays[guide.id].focusedGuide
        ? []
        : topicTours
            .filter((topic) => (group as readonly string[]).includes(topic.id))
            .flatMap((topic) => topic.steps)),
      ...(retainedGuideEvents[guide.id] ?? []),
      ...(articleEssays[guide.id].eventIds ?? []),
      ...(articleEssays[guide.id].chapters ?? []).map((chapter) => chapter.eventId),
    ])
    expect(new Set(guide.steps)).toEqual(ids)
    expect(guide.steps).toHaveLength(ids.size)
    expect(guide.chapters?.map((chapter) => chapter.eventId)).toEqual(guide.steps)
    for (const note of articleEssays[guide.id].chapters ?? []) {
      expect(guide.chapters?.[guide.steps.indexOf(note.eventId)]).toEqual(note)
      expect(note.mapReading.trim()).not.toBe('')
      expect(note.explanation.trim()).not.toBe('')
      expect(note.explanation).not.toBe(eventById.get(note.eventId)!.summary)
    }
    const years = guide.steps.map((id) => eventById.get(id)!.year)
    expect(years).toEqual([...years].sort((a, b) => a - b))
  }
})

test('section figures, maps and links stay attached to real paragraphs and events', () => {
  for (const article of readingArticles) {
    const paragraphs = article.article.paragraphs
    expect(paragraphs.every((paragraph) => paragraph.trim().length > 0)).toBe(true)
    for (const entry of [
      ...(article.article.media ?? []),
      ...(article.article.maps ?? []),
      ...(article.article.mapStops ?? []),
    ]) {
      expect(entry.afterParagraph).toBeGreaterThanOrEqual(0)
      expect(entry.afterParagraph).toBeLessThan(paragraphs.length)
    }
    const guide = articleGuides.find((guide) => guide.id === article.guideId)
    for (const link of article.article.mapStops ?? []) expect(guide?.steps).toContain(link.eventId)
  }
})

test('porcelain is a sourced independent article without an invented event guide', () => {
  const article = articleById.get('porcelain-world')!
  expect(article.sources!.length).toBeGreaterThan(0)
  expect(article.guideId).toBeUndefined()
  expect(article.article.paragraphs.length).toBeGreaterThan(0)
})

test('every topic has a cover and all editorial illustrations stay beside their named section', async () => {
  const { articleVisuals } = await import('../data/article-media')
  const { topicRouteById } = await import('../data/topic-routes')
  for (const article of readingArticles) {
    expect(article.cover?.src, article.id).toBeTruthy()
    expect(article.article.media?.length, article.id).toBeGreaterThan(0)
    for (const visual of articleVisuals[article.id] ?? []) {
      const section = articleEssays[article.id].sections.find((s) => s.title === visual.section)!
      expect(section, visual.media.id).toBeDefined()
      const localIndex = visual.paragraph ?? section.paragraphs.length - 1
      expect(localIndex).toBeGreaterThanOrEqual(0)
      expect(localIndex).toBeLessThan(section.paragraphs.length)
      const figure = article.article.media?.find((m) => m.id === visual.media.id)
      expect(article.article.paragraphs[figure!.afterParagraph]).toBe(
        section.paragraphs[localIndex],
      )
    }
    for (const map of article.article.maps ?? []) {
      for (const id of map.routeIds ?? []) expect(topicRouteById.has(id)).toBe(true)
      for (const id of map.eventIds ?? []) expect(eventById.has(id)).toBe(true)
      for (const place of map.places ?? []) {
        expect(Math.abs(place.coordinates[0])).toBeLessThanOrEqual(180)
        expect(Math.abs(place.coordinates[1])).toBeLessThan(90)
      }
    }
  }
})

test('each highlighted question has a subject, an action and valid links into the catalog', async () => {
  const { highlights, topicSeries, topicSubjects, featuredTopics } =
    await import('../data/topic-highlights')
  const { previousDirectoryQuestions } = await import('../data/article-essays')
  const { activityByTopic } = await import('../data/article-activities')
  const { isStory } = await import('../data/topic-stories')
  expect(Object.keys(highlights).sort()).toEqual([...articleById.keys()].sort())
  for (const article of readingArticles) {
    expect(topicSubjects, article.name).toContain(article.subject)
    expect(highlights[article.id].formats.length).toBeGreaterThan(0)
    expect(highlights[article.id].action.trim()).toBeTruthy()
    expect(isStory(article.id) || activityByTopic.has(article.id), article.id).toBe(true)
    const previous = previousDirectoryQuestions[article.id]
    if (previous) expect(topicMatchesQuery(article, previous)).toBe(true)
  }
  for (const { topics } of topicSeries) {
    expect(new Set(topics).size).toBe(topics.length)
    for (const id of topics) expect(articleById.has(id), id).toBe(true)
  }
  const { topicFilms, filmPreview, articleCovers } = await import('../data/topic-films')
  for (const { id, image, pairedCover } of featuredTopics) {
    expect(articleById.has(id), id).toBe(true)
    if (articleCovers[id]) {
      const imagePath = 'images/topic-films/' + image
      const article = articleById.get(id)!
      expect([article.cover!.src, ...article.article.media!.map((item) => item.src)]).toContain(
        imagePath,
      )
      expect(pairedCover).toBeTruthy()
      expect(pairedCover).not.toBe(article.cover?.src)
      expect(pairedCover).not.toBe(imagePath)
      continue
    }
    const shots = topicFilms[id].shots
    const hero = shots.findIndex((shot) => shot.image === 'images/topic-films/' + image)
    expect(hero, id).toBeGreaterThanOrEqual(0)
    const cover = pairedCover ?? articleById.get(id)!.cover!.src
    expect(shots.map((_, i) => filmPreview(id, i))).toContain(cover)
    expect(cover).not.toBe(filmPreview(id, hero))
  }
})

test('the reading bundle contains only the public summary of each history lab', async () => {
  const { historyLabs, porcelainLab } = await import('../data/history-labs')
  const { default: summaries } = await import('../data/generated/lab-summaries.json')
  expect(summaries).toEqual(
    [...historyLabs, porcelainLab].map(({ topicId, heading, title, prompt, fallback }) => ({
      topicId,
      heading,
      title,
      prompt,
      fallback,
    })),
  )
})
