import { useEffect, useLayoutEffect, useRef, type DependencyList, type RefObject } from 'react'

// Scrolling to a link in the summary would anchor it to the viewport when
// the article is inserted above it. Restore against the finished layout once.
function restorePanelPosition(panel: HTMLElement, top: number) {
  const pending = () => panel.querySelector('[data-reading-pending]')
  const clamped = () =>
    top > panel.scrollTop + 1 && panel.querySelector('.reference-list[aria-busy="true"]')
  const waitForBody = top > 0 && pending()
  panel.scrollTop = waitForBody ? 0 : top
  if (!waitForBody && !clamped()) return

  let initial = panel.scrollTop
  const observer = new MutationObserver(() => {
    if (panel.scrollTop !== initial) return stop()
    if (pending()) return
    panel.scrollTop = top
    initial = panel.scrollTop
    if (!clamped()) stop()
  })
  const stop = () => {
    observer.disconnect()
    panel.removeEventListener('scroll', moved)
  }
  const moved = () => {
    if (panel.scrollTop !== initial) stop()
  }
  panel.addEventListener('scroll', moved, { passive: true })
  observer.observe(panel, {
    childList: true,
    subtree: true,
    attributeFilter: ['aria-busy', 'data-reading-pending'],
  })
  return stop
}

export function useRecordPosition(
  panelRef: RefObject<HTMLDivElement | null>,
  key: string | null,
  ready: boolean,
  pendingScroll: RefObject<number | null>,
  contentIdentity: DependencyList,
) {
  const fromHistory = useRef(false)
  useLayoutEffect(() => {
    const top = pendingScroll.current
    pendingScroll.current = null
    fromHistory.current = top !== null
    if (panelRef.current) return restorePanelPosition(panelRef.current, top ?? 0)
  }, [panelRef, pendingScroll, ...contentIdentity])

  useEffect(() => {
    const panel = panelRef.current
    if (!panel || !key || !ready) return
    const storageKey = `time-atlas:record-position:${key}`
    let restored = false
    const save = () => {
      if (!restored || !panel.clientHeight) return
      try {
        localStorage.setItem(storageKey, String(panel.scrollTop))
      } catch {
        /* Optional storage. */
      }
    }
    let cancelRestore: (() => void) | undefined
    const frame = requestAnimationFrame(() => {
      // A Back action, even to the top, takes precedence over another tab's progress.
      if (!fromHistory.current && panel.scrollTop === 0) {
        try {
          const top = Number(localStorage.getItem(storageKey))
          if (Number.isFinite(top) && top > 0) cancelRestore = restorePanelPosition(panel, top)
        } catch {
          /* Optional storage. */
        }
      }
      restored = true
    })
    panel.addEventListener('scroll', save, { passive: true })
    window.addEventListener('pagehide', save)
    return () => {
      cancelAnimationFrame(frame)
      cancelRestore?.()
      panel.removeEventListener('scroll', save)
      window.removeEventListener('pagehide', save)
    }
  }, [panelRef, key, ready])
}
