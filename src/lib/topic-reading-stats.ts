import type { Tour } from '../types'

/** Approximate article length; the related event records are separate reading. */
export function topicReadingStats<
  T extends Pick<Tour, 'introduction' | 'description' | 'conclusion'> & {
    article?: { paragraphs: string[]; headings?: Record<number, string> }
  },
>(topic: T) {
  const text = [
    ...(topic.introduction ?? [topic.description]),
    ...Object.values(topic.article?.headings ?? {}),
    ...(topic.article?.paragraphs ?? []),
    topic.conclusion ?? '',
  ].join('')
  const characters = text.match(/[\p{L}\p{N}]/gu)?.length ?? 0
  return { characters, minutes: Math.max(1, Math.ceil(characters / 350)) }
}
