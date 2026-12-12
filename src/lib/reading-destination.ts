import type { Selection } from '../types'
import { articleIdFromLegacyHash, articleIdFromPath } from './article-url'
import { parseHash } from './history'
import { topicStepFromHash, type RecentReading, type TopicCatalog } from './reading-progress'
import { recordFromPath, recordUrl } from './record-url'

type Destination =
  Selection | { type: 'article'; id: string } | { type: 'guide'; id: string; step?: number }

export type ReadingEntry = RecentReading & { target: Destination; standalone: boolean }

/** Resolve shelf buttons and the homepage link against the same catalog.
 * Hash-only links can resume a guide, but aren't standalone reading pages. */
export function readingEntries(recent: RecentReading[], catalog: TopicCatalog): ReadingEntry[] {
  return recent.flatMap((item): ReadingEntry[] => {
    const [path] = item.hash.split(/[?#]/, 1)
    const record = recordFromPath(path)
    // A guided chapter shares the event's public URL. On the shelf the
    // topic key restores the guide only if it actually includes this event.
    if (record?.type === 'event' && item.key.startsWith('topic:')) {
      const id = item.key.slice(6)
      const step = catalog.find((guide) => guide.id === id)?.steps.indexOf(record.id)
      if (step !== undefined && step >= 0)
        return [{ ...item, target: { type: 'guide', id, step }, standalone: true }]
    }
    if (record) return [{ ...item, target: record, standalone: true }]
    const article = articleIdFromPath(path)
    if (article) return [{ ...item, target: { type: 'article', id: article }, standalone: true }]

    const fragment = item.hash.indexOf('#')
    if (fragment === -1) return []
    const hash = item.hash.slice(fragment)
    const oldArticle = articleIdFromLegacyHash(hash)
    if (oldArticle)
      return [{ ...item, target: { type: 'article', id: oldArticle }, standalone: false }]

    const { tour, step, event, person, dynasty } = parseHash(hash)
    if (tour) {
      const guide = catalog.find((entry) => entry.id === tour)
      if (!guide) return []
      const chapter = step === -1 ? -1 : topicStepFromHash(guide, hash)
      return [{ ...item, target: { type: 'guide', id: tour, step: chapter }, standalone: false }]
    }
    const place = new URLSearchParams(hash.slice(1)).get('place')
    const id = event || person || dynasty || place
    if (!id) return []
    const type = event ? 'event' : person ? 'person' : dynasty ? 'dynasty' : 'place'
    const target = recordFromPath(recordUrl({ type, id })!)
    return target?.id === id ? [{ ...item, target, standalone: false }] : []
  })
}
