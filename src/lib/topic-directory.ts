import { matchesFields, normalizeSearchText, prepareQuery, type SearchQuery } from './search-text'
import type { Tour } from '../types'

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
}

export const topicDirectoryStorageKey = 'time-atlas:topic-directory:v1'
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
      subject: typeof value.subject === 'string' ? value.subject.slice(0, 80) : defaults.subject,
      query: typeof value.query === 'string' ? value.query.slice(0, 160) : defaults.query,
    }
  } catch {
    return { ...defaults }
  }
}

export function writeTopicDirectoryPreferences(value: TopicDirectoryPreferences) {
  try {
    localStorage.setItem(topicDirectoryStorageKey, JSON.stringify(value))
  } catch {
    // Browsing and filtering remain available when storage is unavailable.
  }
}

type SearchableTopic = Pick<Tour, 'name' | 'description' | 'question' | 'subject'> & {
  searchTerms?: string[]
  article?: { headings?: Record<number, string> }
}

const topicFields = new WeakMap<SearchableTopic, string[]>()
export function topicMatchesQuery(topic: SearchableTopic, query: string | SearchQuery) {
  let text = topicFields.get(topic)
  if (!text) {
    text = [
      topic.name,
      topic.description,
      topic.question,
      topic.subject,
      ...(topic.searchTerms ?? []),
      ...Object.values(topic.article?.headings ?? {}),
    ].map((value) => normalizeSearchText(value ?? ''))
    topicFields.set(topic, text)
  }
  return matchesFields(text, typeof query === 'string' ? prepareQuery(query) : query)
}

export { topicReadingStats } from './topic-reading-stats'
