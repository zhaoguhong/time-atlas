import chapterUrl from '../data/generated/topic-chapters.json?url'
import { articleGuides } from '../data/article-runtime'
import { createReadingIndex } from '../hooks/use-reading-index'
import type { Tour } from '../types'

type Chapters = Record<string, NonNullable<Tour['chapters']>>

// Match both IDs and positions, including the same event in different guides.
const useChapters = createReadingIndex(chapterUrl, (value): value is Chapters => {
  if (!value || typeof value !== 'object') return false
  const chapters = value as Chapters
  return articleGuides.every((guide) => {
    const rows = chapters[guide.id]
    return (
      Array.isArray(rows) &&
      rows.length === guide.steps.length &&
      guide.steps.every(
        (id, i) =>
          rows[i]?.eventId === id &&
          typeof rows[i].explanation === 'string' &&
          typeof rows[i].mapReading === 'string',
      )
    )
  })
})

export default function TopicChapterText({ guideId, step }: { guideId: string; step: number }) {
  const { index, failed, retry } = useChapters()
  const chapter = index?.[guideId]?.[step]
  if (failed)
    return (
      <p role="alert">
        本章导读暂时无法加载。
        <button type="button" className="outline-action" onClick={retry}>
          重试加载导读
        </button>
      </p>
    )
  if (!chapter)
    return (
      <p role="status" data-reading-pending>
        正在加载本章导读…
      </p>
    )
  return (
    <>
      {chapter.explanation && (
        <>
          <h3>这一章为什么重要？</h3>
          <p>{chapter.explanation}</p>
        </>
      )}
      {chapter.mapReading && (
        <div className="topic-map-reading">
          <strong>地图上看什么</strong>
          <p>{chapter.mapReading}</p>
        </div>
      )}
    </>
  )
}
