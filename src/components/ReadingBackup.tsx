import { savedStories, mergeStories } from '../lib/story-position'
import { useRef, useState } from 'react'
import { exportReading, importReading } from '../lib/reading-backup'
import type { ReadingProgress, TopicCatalog } from '../lib/reading-progress'

export default function ReadingBackup({
  bookmarks,
  progress,
  catalog,
  onImport,
}: {
  bookmarks: string[]
  progress: ReadingProgress
  catalog: TopicCatalog
  onImport: (backup: ReturnType<typeof importReading>) => boolean
}) {
  const file = useRef<HTMLInputElement>(null)
  const [status, setStatus] = useState('')
  function download() {
    const blob = new Blob([exportReading(bookmarks, progress, catalog, savedStories())], {
      type: 'application/json',
    })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = '山河纪-阅读备份.json'
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  }
  async function restore(selected: File) {
    try {
      if (selected.size > 2 * 1024 * 1024) throw new Error('Oversized backup')
      const backup = importReading(await selected.text(), catalog)
      const saved = onImport(backup)
      const storiesSaved = mergeStories(backup.stories)
      setStatus(
        !storiesSaved
          ? '浏览器未能保存互动进度，请保留备份。'
          : saved
            ? backup.stories.length
              ? '已合并收藏、已读章节、最近阅读和互动进度。'
              : '已合并收藏、已读章节和最近阅读。'
            : '已合并到当前页面，浏览器未能完整保存。请保留备份。',
      )
    } catch {
      setStatus('无法读取备份，请选择山河纪导出的阅读备份文件。')
    }
  }
  return (
    <section className="resume-reading" aria-label="阅读备份">
      <h3>阅读备份</h3>
      <p>备份包含收藏、阅读进度和各篇独立互动的进度。导入时保留本机已有的互动方案。</p>
      <button onClick={download}>导出阅读备份</button>
      <button onClick={() => file.current?.click()}>导入阅读备份</button>
      <input
        ref={file}
        type="file"
        accept=".json,application/json"
        hidden
        onChange={(event) => {
          const selected = event.currentTarget.files?.[0]
          event.currentTarget.value = ''
          if (selected) void restore(selected)
        }}
      />
      <span role="status">{status}</span>
    </section>
  )
}
