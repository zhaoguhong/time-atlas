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
) {
  return JSON.stringify(
    { format, version: 1, bookmarks, progress: encodeProgress(progress, catalog) },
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
    !object(data.progress) ||
    !object(data.progress.topics) ||
    !Array.isArray(data.progress.recent) ||
    !Object.values(data.progress.topics).every(
      (entry) =>
        object(entry) && typeof entry.lastEventId === 'string' && strings(entry.readEventIds),
    ) ||
    !data.progress.recent.every(
      (entry) =>
        object(entry) &&
        typeof entry.title === 'string' &&
        typeof entry.key === 'string' &&
        typeof entry.hash === 'string' &&
        /^(?:#|\/(?!\/))/.test(entry.hash) &&
        !/[\\\u0000-\u001f]/.test(entry.hash),
    )
  )
    throw new Error('Invalid reading backup')
  return { bookmarks: data.bookmarks, progress: decodeProgress(data.progress, catalog) }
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
