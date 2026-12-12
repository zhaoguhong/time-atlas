import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react'

export type TopicPosition = {
  block: string
  offset: number
  map?: { width: number; offsetPx: number }
}

const minVisibleHeight = 20

export function topicPositionAt(article: HTMLElement, top: number): TopicPosition | null {
  for (const element of article.querySelectorAll<HTMLElement>('[data-article-block]')) {
    const box = element.getBoundingClientRect()
    const block = element.dataset.articleBlock
    if (block && box.height && box.bottom > top + minVisibleHeight) {
      const offsetPx = box.top - top
      const position: TopicPosition = { block, offset: offsetPx / box.height }
      if (block.startsWith('map-')) position.map = { width: box.width, offsetPx }
      return position
    }
  }
  return null
}

/** Article position is independent of the explicitly marked event chapters. */
export function useTopicPosition(
  topicId: string,
  articleRef: RefObject<HTMLElement | null>,
  panelRef: RefObject<HTMLDivElement | null>,
  openingPosition?: TopicPosition | null,
) {
  const initialPosition = useRef(openingPosition)
  const saveBeforeDetach = useRef<(() => void) | null>(null)
  // Parent refs are attached after child layout effects. Read them in the
  // passive effect but flush while the outgoing article is still connected.
  useLayoutEffect(() => () => saveBeforeDetach.current?.(), [topicId, articleRef, panelRef])
  useEffect(() => {
    const panel = panelRef.current
    const article = articleRef.current
    if (!panel || !article) return
    // Paragraph indices belong to a specific edition of an essay.
    const key = `time-atlas:topic-article:v8:${topicId}`
    let restored = false
    let timer: ReturnType<typeof setTimeout> | undefined
    const save = () => {
      clearTimeout(timer)
      timer = undefined
      if (!restored || !panel.clientHeight || !article.isConnected) return
      try {
        const position =
          panel.scrollTop > 8 ? topicPositionAt(article, panel.getBoundingClientRect().top) : null
        localStorage.setItem(key, JSON.stringify(position))
      } catch {
        // Reading remains available when browser storage is blocked or full.
      }
    }
    // Restore after the parent navigation effect and responsive layout reset.
    const frame = requestAnimationFrame(() => {
      try {
        const saved: TopicPosition | null =
          initialPosition.current ?? JSON.parse(localStorage.getItem(key) ?? 'null')
        if (typeof saved?.block === 'string' && Number.isFinite(saved.offset)) {
          const block = [...article.querySelectorAll<HTMLElement>('[data-article-block]')].find(
            (element) => element.dataset.articleBlock === saved.block,
          )
          if (block) {
            const box = block.getBoundingClientRect()
            // Lazy maps and their placeholders differ in height. Preserve the
            // figure's top unless it reflowed or collapsed past the saved point.
            const map = saved.map
            const offsetPx =
              saved.block.startsWith('map-') &&
              map &&
              Number.isFinite(map.width) &&
              map.width === box.width &&
              Number.isFinite(map.offsetPx) &&
              map.offsetPx + box.height > minVisibleHeight
                ? map.offsetPx
                : saved.offset * box.height
            panel.scrollTop += box.top - panel.getBoundingClientRect().top - offsetPx
          }
        }
      } catch {
        // Invalid positions simply open the article at its start.
      }
      initialPosition.current = null
      restored = true
    })
    // Measure paragraph geometry once when scrolling settles. Layout cleanup
    // flushes a pending scroll before React detaches the article on navigation.
    const schedule = () => {
      clearTimeout(timer)
      timer = setTimeout(save, 120)
    }
    const flush = () => {
      if (timer !== undefined) save()
    }
    const onVisibilityChange = () => {
      if (document.hidden) flush()
    }
    saveBeforeDetach.current = flush
    panel.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('pagehide', save)
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => {
      saveBeforeDetach.current = null
      clearTimeout(timer)
      cancelAnimationFrame(frame)
      panel.removeEventListener('scroll', schedule)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      window.removeEventListener('pagehide', save)
    }
  }, [topicId, articleRef, panelRef])
}
