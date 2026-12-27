import type { Tour } from '../types'

/** Approximate article length; the related event records are separate reading. */
export function topicReadingStats<
  T extends Pick<Tour, 'introduction' | 'description' | 'conclusion'> & {
    article?: { paragraphs: string[]; headings?: Record<number, string>; supplements?: number[] }
  },
>(topic: T) {
  const { paragraphs = [], headings = {}, supplements = [] } = topic.article ?? {}
  const main: string[] = []
  let optional = false
  paragraphs.forEach((paragraph, i) => {
    const heading = headings[i]
    if (heading) {
      optional = supplements.includes(i)
      if (!optional) main.push(heading)
    }
    if (!optional) main.push(paragraph)
  })
  const text = [
    ...(topic.introduction ?? [topic.description]),
    ...main,
    topic.conclusion ?? '',
  ].join('')
  const characters = text.match(/[\p{L}\p{N}]/gu)?.length ?? 0
  return { characters, minutes: Math.max(1, Math.ceil(characters / 350)) }
}
