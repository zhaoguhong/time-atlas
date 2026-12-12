import { useEffect, type RefObject } from 'react'

// A freshly reloaded route has no cached references. The browser clamps a
// return position near the end of the article until those rows have arrived.
export function restorePanelPosition(panel: HTMLElement | null, top: number) {
  if (!panel) return
  panel.scrollTop = top
  if (top <= panel.scrollTop + 1) return
  const loading = panel.querySelector('.reference-list[aria-busy="true"]')
  if (!loading) return

  const clamped = panel.scrollTop
  const observer = new MutationObserver(() => {
    if (loading.isConnected && loading.getAttribute('aria-busy') === 'true') return
    stop()
    if (panel.scrollTop === clamped) panel.scrollTop = top
  })
  const stop = () => {
    observer.disconnect()
    panel.removeEventListener('scroll', moved)
  }
  const moved = () => {
    if (panel.scrollTop !== clamped) stop()
  }
  panel.addEventListener('scroll', moved, { passive: true })
  observer.observe(panel, { childList: true, subtree: true, attributeFilter: ['aria-busy'] })
  return stop
}

export function useRecordPosition(
  panelRef: RefObject<HTMLDivElement | null>,
  key: string | null,
  ready: boolean,
) {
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
    const frame = requestAnimationFrame(() => {
      try {
        const top = Number(localStorage.getItem(storageKey))
        if (Number.isFinite(top) && top > 0) panel.scrollTop = top
      } catch {
        /* Optional storage. */
      }
      restored = true
    })
    panel.addEventListener('scroll', save, { passive: true })
    window.addEventListener('pagehide', save)
    return () => {
      cancelAnimationFrame(frame)
      panel.removeEventListener('scroll', save)
      window.removeEventListener('pagehide', save)
    }
  }, [panelRef, key, ready])
}
