import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react'

export type TopicPosition = {
  block: string
  offset: number
  map?: { width: number; offsetPx: number }
}

const minVisibleHeight = 20

export function topicPositionAt(
  article: HTMLElement,
  top: number,
  anchor?: HTMLElement,
): TopicPosition | null {
  const blocks = anchor ? [anchor] : article.querySelectorAll<HTMLElement>('[data-article-block]')
  for (const element of blocks) {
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
  const saveBeforeDetach = useRef<((immediate?: boolean, anchor?: HTMLElement) => void) | null>(
    null,
  )
  // Parent refs are attached after child layout effects. Read them in the
  // passive effect but flush while the outgoing article is still connected.
  useLayoutEffect(() => () => saveBeforeDetach.current?.(), [topicId, articleRef, panelRef])
  useEffect(() => {
    const panel = panelRef.current
    const article = articleRef.current
    if (!panel || !article) return
    // Paragraph indices belong to a specific edition of an essay.
    const edition = ['tang-turning-point', 'buddhist-texts-and-networks'].includes(topicId) ? 9 : 8
    const key = `time-atlas:topic-article:v${edition}:${topicId}`
    let restored = false
    let timer: ReturnType<typeof setTimeout> | undefined
    const save = (anchor?: HTMLElement) => {
      clearTimeout(timer)
      timer = undefined
      // Ignore startup scrolls, but keep an explicit chapter click even when
      // the first restoration frame has not run yet.
      if ((!restored && !anchor) || !panel.clientHeight || !article.isConnected) return
      try {
        // The first visit adds a 'continue' row above the chapter index.
        // Preserve the clicked chapter's position even when that row appears.
        const position =
          anchor || panel.scrollTop > 8
            ? topicPositionAt(article, panel.getBoundingClientRect().top, anchor)
            : null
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
          let block = [...article.querySelectorAll<HTMLElement>('[data-article-block]')].find(
            (element) => element.dataset.articleBlock === saved.block,
          )
          if (saved.block.startsWith('event-')) {
            const index = block?.closest('details')
            if (index && !index.open) block = index.querySelector('summary') ?? undefined
          }
          if (block) {
            const supplement = block.closest<HTMLDetailsElement>('details.topic-supplement')
            if (supplement && (initialPosition.current || !block.closest('summary')))
              supplement.open = true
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
            const offset = saved.block.startsWith('event-')
              ? Math.min(offsetPx, Math.max(0, panel.clientHeight - box.height - 8))
              : offsetPx
            panel.scrollTop += box.top - panel.getBoundingClientRect().top - offset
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
    const flush = (immediate = false, anchor?: HTMLElement) => {
      if (immediate || timer !== undefined) save(anchor)
    }
    const onPageHide = () => save()
    const onVisibilityChange = () => {
      if (document.hidden) flush()
    }
    saveBeforeDetach.current = flush
    panel.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('pagehide', onPageHide)
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => {
      saveBeforeDetach.current = null
      clearTimeout(timer)
      cancelAnimationFrame(frame)
      panel.removeEventListener('scroll', schedule)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      window.removeEventListener('pagehide', onPageHide)
    }
  }, [topicId, articleRef, panelRef])
  // A link can open in the same frame as the scroll. By unmount time the
  // outgoing panel may already be at the top of the new record.
  return (anchor?: HTMLElement) => saveBeforeDetach.current?.(true, anchor)
}
