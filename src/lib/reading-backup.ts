import { decodeStories, type StoryPosition } from './story-position'
import { isRecentReading } from './reading-storage'
import {
  decodeProgress,
  encodeProgress,
  type ReadingProgress,
  type TopicCatalog,
} from './reading-progress'

const format = 'time-atlas-reading'
export function exportReading(
  bookmarks: string[],
  progress: ReadingProgress,
  catalog: TopicCatalog,
  stories: StoryPosition[] = [],
) {
  return JSON.stringify(
    {
      format,
      version: 1,
      bookmarks,
      progress: encodeProgress(progress, catalog),
      stories: stories.map(({ id, hash, freeHash }) => ({ id, hash, freeHash })),
    },
    null,
    2,
  )
}
const object = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)
const strings = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === 'string')
export function importReading(text: string, catalog: TopicCatalog) {
  const data: unknown = JSON.parse(text)
  if (
    !object(data) ||
    data.format !== format ||
    data.version !== 1 ||
    !strings(data.bookmarks) ||
    (data.stories !== undefined && !Array.isArray(data.stories)) ||
    !object(data.progress) ||
    !object(data.progress.topics) ||
    !Array.isArray(data.progress.recent) ||
    !Object.values(data.progress.topics).every(
      (entry) =>
        object(entry) && typeof entry.lastEventId === 'string' && strings(entry.readEventIds),
    ) ||
    !data.progress.recent.every(isRecentReading)
  )
    throw new Error('Invalid reading backup')
  return {
    bookmarks: data.bookmarks,
    progress: decodeProgress(data.progress, catalog),
    stories: decodeStories(Array.isArray(data.stories) ? data.stories : []),
  }
}

export function mergeReading(current: ReadingProgress, imported: ReadingProgress): ReadingProgress {
  const topics = { ...imported.topics, ...current.topics }
  for (const [id, topic] of Object.entries(imported.topics)) {
    if (current.topics[id])
      topics[id] = {
        ...current.topics[id],
        read: [...new Set([...current.topics[id].read, ...topic.read])],
      }
  }
  const seen = new Set<string>()
  const recent = [...current.recent, ...imported.recent]
    .filter(({ key }) => {
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
    .slice(0, 12)
  return { topics, recent }
}
