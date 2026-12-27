import { questionFor } from '../data/topic-questions'
import { matchesFields, normalizeSearchText, prepareQuery, type SearchQuery } from './search-text'
import type { ReadingArticle, Tour } from '../types'
import { isStory } from '../data/topic-stories'
import {
  featuredTopics,
  featureGroups,
  highlights,
  topicFormats,
  topicSeries,
  seriesPath,
} from '../data/topic-highlights'

export const topicDirectoryLayouts = [
  { id: 'cards', label: '图文卡片' },
  { id: 'list', label: '紧凑列表' },
  { id: 'directory', label: '分类目录' },
] as const

export type TopicDirectoryLayout = (typeof topicDirectoryLayouts)[number]['id']
export interface TopicDirectoryPreferences {
  layout: TopicDirectoryLayout
  subject: string
  query: string
  format?: string
  series?: string
  feature?: number
}

const previousSubjects = new Map([
  ['国家与社会', '制度与社会'],
  ['交通与交流', '山河与交通'],
  ['重大历史转折', '战争与变局'],
  ['文明与生活', '生产与贸易'],
])

export const topicDirectoryStorageKey = 'time-atlas:topic-directory:v1'
export const standaloneFormat = '独立互动'
export const directoryFormats = [...topicFormats, standaloneFormat, '文物探索']
const defaults: TopicDirectoryPreferences = { layout: 'cards', subject: '全部', query: '' }

export function readTopicDirectoryPreferences(): TopicDirectoryPreferences {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(topicDirectoryStorageKey) ?? 'null')
    if (!saved || typeof saved !== 'object') return { ...defaults }
    const value = saved as Partial<TopicDirectoryPreferences>
    return {
      layout: topicDirectoryLayouts.some((layout) => layout.id === value.layout)
        ? value.layout!
        : defaults.layout,
      subject:
        typeof value.subject === 'string'
          ? (previousSubjects.get(value.subject) ?? value.subject.slice(0, 80))
          : defaults.subject,
      query: typeof value.query === 'string' ? value.query.slice(0, 160) : defaults.query,
      format: directoryFormats.find((format) => format === value.format),
      feature:
        typeof value.feature === 'number' &&
        Number.isInteger(value.feature) &&
        featureGroups[value.feature]
          ? value.feature
          : undefined,
      series: topicSeries.find((series) => series.name === value.series)?.name,
    }
  } catch {
    return { ...defaults }
  }
}

export function seriesFromPath(path: string) {
  const normalized = path.replace(/(?:\/index\.html|\/)?$/, '/')
  return topicSeries.find((item) => normalized === import.meta.env.BASE_URL + seriesPath(item))
}

export function initialDirectoryPreferences() {
  const local = readTopicDirectoryPreferences()
  const linked = seriesFromPath(location.pathname)
  if (!linked) return local
  // A fresh shared URL opens the complete series even on a device with
  // conflicting filters. Keep the reader's own refinements on a reload.
  const navigation = performance.getEntriesByType('navigation')[0] as
    PerformanceNavigationTiming | undefined
  if (
    (navigation?.type === 'reload' || navigation?.type === 'back_forward') &&
    linked.name === local.series
  )
    return local
  return { ...defaults, layout: local.layout, feature: local.feature, series: linked.name }
}

export function writeTopicDirectoryPreferences(value: TopicDirectoryPreferences) {
  try {
    localStorage.setItem(topicDirectoryStorageKey, JSON.stringify(value))
  } catch {
    // Browsing and filtering remain available when storage is unavailable.
  }
}

type SearchableTopic = Pick<Tour, 'name' | 'description' | 'question' | 'subject'> &
  Pick<ReadingArticle, 'searchTerms' | 'storyTerms' | 'storyScenes' | 'searchSections'> & {
    id?: string
    article?: { headings?: Record<number, string> }
  }

export interface TopicMatch {
  rank: number
  section?: { title: string; paragraph: number; supplement?: boolean }
  event?: string
  formerTitle?: string
  scene?: { number: number; title: string; preset?: string }
  reason?: string
}

interface Field extends TopicMatch {
  text: string
}
const topicFields = new WeakMap<SearchableTopic, Field[]>()
const withoutPunctuation = (text: string) => text.replace(/\p{P}/gu, '')

export function seriesForQuery(lookup: SearchQuery) {
  const text = withoutPunctuation(lookup.text)
  if (text)
    return topicSeries.find(({ name }) => withoutPunctuation(normalizeSearchText(name)) === text)
}

function fieldsFor(topic: SearchableTopic) {
  const cached = topicFields.get(topic)
  if (cached) return cached
  const id = topic.id
  const entry = id ? highlights[id] : undefined
  const feature = featuredTopics.find((item) => item.id === id)
  const fields: Field[] = []
  function add(value: string | undefined, info: TopicMatch) {
    if (value) fields.push({ text: withoutPunctuation(normalizeSearchText(value)), ...info })
  }
  add(topic.question, { rank: 1 })
  add(topic.name, { rank: 1 })
  const sections: NonNullable<ReadingArticle['searchSections']> =
    topic.searchSections ??
    Object.entries(topic.article?.headings ?? {}).map(([n, title]) => ({
      paragraph: Number(n),
      title,
    }))
  for (const section of sections) {
    for (const word of [section.title, ...(section.keywords ?? [])])
      add(word, { rank: section.supplement ? 4 : 2, section })
  }
  topic.storyScenes?.forEach(({ title, stamp, keywords }, i) => {
    const scene = { number: i + 1, title }
    for (const word of [title, stamp, ...(keywords ?? [])]) add(word, { rank: 3, scene })
  })
  for (const word of [
    topic.description,
    topic.subject,
    entry?.action,
    entry?.inlineAction,
    feature?.title.join(''),
    feature?.label,
    ...(entry?.formats ?? []),
    id && isStory(id) ? standaloneFormat : undefined,
    ...topicSeries
      .filter((series) => id && series.topics.includes(id))
      .map((series) => series.name),
    ...(topic.storyTerms ?? []),
  ])
    add(word, { rank: 3 })
  for (const section of sections)
    for (const event of section.events ?? []) add(event, { rank: 4, section, event })
  for (const formerTitle of topic.searchTerms ?? []) add(formerTitle, { rank: 5, formerTitle })
  fields.sort((a, b) => a.rank - b.rank)
  topicFields.set(topic, fields)
  return fields
}

/** Return the best current destination, keeping retired titles as a last resort. */
export function findTopicMatch(
  topic: SearchableTopic,
  query: string | SearchQuery,
  literalDate?: string,
): TopicMatch | undefined {
  const lookup = typeof query === 'string' ? prepareQuery(query) : query
  if (!lookup.text) return { rank: 0 }
  const text = withoutPunctuation(lookup.text)
  if (!text) return
  const question = !literalDate && questionFor(lookup.text)
  if (question && question.topic === topic.id && topic.id) {
    const scene = question.scene && topic.storyScenes?.[question.scene - 1]
    const section = question.section
      ? topic.searchSections?.find((s) => s.title.includes(question.section!))
      : undefined
    return {
      rank: 0,
      reason: (question.scope ? '相关案例 · ' : '') + question.note,
      scene:
        scene && question.scene
          ? { number: question.scene, title: scene.title, preset: question.preset }
          : undefined,
      section,
    }
  }
  // A title about 868年 must not also match 68年 or 前868年.
  const index = fieldsFor(topic)
  const fields = literalDate
    ? index.filter((field) => field.text.match(/(?:公元前|公元|前)?\d+年/g)?.includes(literalDate))
    : index
  if (fields.some((field) => field.rank === 1 && field.text === text)) return { rank: 0 }
  const direct = fields.find((field) => field.text.includes(text))
  if (direct?.rank === 1) {
    // Keep the title's rank, but let a precise concept (e.g. 航海钟)
    // lead straight to the chapter explaining it.
    const sections = new Set(
      fields.flatMap((field) =>
        field.rank === 2 && field.section && field.text === text ? [field.section] : [],
      ),
    )
    return sections.size === 1 ? { ...direct, section: [...sections][0] } : direct
  }
  if (direct) {
    if (!direct.section) return direct
    const scene = fields.find((f) => f.scene && f.text.includes(text))?.scene
    return { ...direct, scene }
  }
  const terms = lookup.terms.map(withoutPunctuation).filter(Boolean)
  if (
    terms.length < 2 ||
    !matchesFields(
      fields.map((field) => field.text),
      { text, terms },
    )
  )
    return
  // Include the destination for a multi-word search such as “敦煌 金刚经”.
  // Do not imply that words from separate chapters occur at a single anchor.
  const hits = terms.map((term) => fields.find((field) => field.text.includes(term))!)
  const leastSpecific = hits.reduce((a, b) => (a.rank >= b.rank ? a : b))
  if (leastSpecific.formerTitle) return leastSpecific
  const destinations = new Set(hits.flatMap((hit) => (hit.section ? [hit.section] : [])))
  const scenes = new Set(hits.flatMap((h) => (h.scene ? [h.scene] : [])))
  return {
    rank: leastSpecific.rank,
    section: destinations.size === 1 ? [...destinations][0] : undefined,
    scene: scenes.size === 1 && destinations.size <= 1 ? [...scenes][0] : undefined,
  }
}

export function topicMatchesQuery(
  topic: SearchableTopic,
  query: string | SearchQuery,
  literalDate?: string,
) {
  return !!findTopicMatch(topic, query, literalDate)
}

export { topicReadingStats } from './topic-reading-stats'
