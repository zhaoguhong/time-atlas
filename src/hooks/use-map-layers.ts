import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { NavigationView } from '../lib/navigation'

/** Anchor the layers panel inside the visible map, including short landscape screens. */
export function useMapLayers(
  mobileView: NavigationView['mobileView'],
  focusMode: boolean,
  readerCollapsed: boolean,
) {
  const [layersOpen, setLayersOpen] = useState(false)
  const mapToolsRef = useRef<HTMLDivElement>(null)
  const layersPopoverRef = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    if (!layersOpen) return
    const tools = mapToolsRef.current
    const popover = layersPopoverRef.current
    const app = tools?.closest<HTMLElement>('.atlas-app')
    if (!tools || !popover || !app) return
    const header = app.querySelector<HTMLElement>('.topbar')
    const shell = tools.closest<HTMLElement>('.map-shell')
    let frame: number | null = null
    const position = () => {
      const anchor = tools.getBoundingClientRect()
      if (!anchor.width || !anchor.height) return
      const compact = window.matchMedia(
        '(max-width: 700px), (max-width: 1000px) and (max-height: 540px)',
      ).matches
      if (!compact) {
        popover.removeAttribute('style')
        popover.dataset.positioned = 'true'
        popover.dataset.placement = 'above'
        return
      }
      const viewport = window.visualViewport
      const style = getComputedStyle(tools)
      const safe = (side: string) =>
        parseFloat(style.getPropertyValue(`--navigation-safe-${side}`)) || 0
      const leftEdge = Math.max(viewport?.offsetLeft ?? 0, safe('left')) + 8
      const rightEdge =
        Math.min(
          window.innerWidth - safe('right'),
          (viewport?.offsetLeft ?? 0) + (viewport?.width ?? window.innerWidth),
        ) - 8
      const focusExit = app.querySelector<HTMLElement>('.focus-mode-exit')?.getBoundingClientRect()
      const topEdge = Math.max(
        (viewport?.offsetTop ?? 0) + safe('top') + 8,
        (header?.getBoundingClientRect().bottom ?? 0) + 8,
        (focusExit?.bottom ?? 0) + 8,
      )
      const bottomEdge =
        Math.min(
          window.innerHeight - safe('bottom'),
          (viewport?.offsetTop ?? 0) + (viewport?.height ?? window.innerHeight),
        ) - 8
      const gap = 8
      const above = Math.max(0, anchor.top - gap - topEdge)
      const below = Math.max(0, bottomEdge - anchor.bottom - gap)
      const right = Math.max(0, rightEdge - anchor.right - gap)
      let width = Math.min(280, rightEdge - leftEdge)
      let left = Math.max(leftEdge, Math.min(anchor.left, rightEdge - width))
      let top = 'auto'
      let bottom = `${window.innerHeight - anchor.top + gap}px`
      let maxHeight = Math.min(430, above)
      let placement = 'above'
      if (above < 140 && right >= 218) {
        width = Math.min(width, right)
        left = anchor.right + gap
        top = `${topEdge}px`
        bottom = 'auto'
        maxHeight = Math.min(430, bottomEdge - topEdge)
        placement = 'right'
      } else if (above < 140 && below > above) {
        top = `${anchor.bottom + gap}px`
        bottom = 'auto'
        maxHeight = Math.min(430, below)
        placement = 'below'
      }
      Object.assign(popover.style, {
        left: `${left}px`,
        top,
        bottom,
        width: `${Math.max(1, width)}px`,
        maxHeight: `${Math.max(1, maxHeight)}px`,
      })
      popover.dataset.placement = placement
      popover.dataset.positioned = 'true'
    }
    const schedule = () => {
      if (frame !== null) return
      frame = requestAnimationFrame(() => {
        frame = null
        position()
      })
    }
    position()
    const observer = new ResizeObserver(schedule)
    for (const element of [tools, tools.parentElement, popover, header, shell, app])
      if (element) observer.observe(element)
    window.addEventListener('resize', schedule)
    window.visualViewport?.addEventListener('resize', schedule)
    window.visualViewport?.addEventListener('scroll', schedule)
    return () => {
      if (frame !== null) cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('resize', schedule)
      window.visualViewport?.removeEventListener('resize', schedule)
      window.visualViewport?.removeEventListener('scroll', schedule)
    }
  }, [layersOpen, mobileView, focusMode, readerCollapsed])
  useEffect(() => {
    if (!layersOpen) return
    function closeLayers(event: PointerEvent | KeyboardEvent) {
      if (event instanceof KeyboardEvent) {
        if (event.key !== 'Escape' || event.defaultPrevented) return
        event.preventDefault()
        event.stopPropagation()
        mapToolsRef.current
          ?.querySelector<HTMLButtonElement>('.layers-button')
          ?.focus({ preventScroll: true })
      } else if ((event.target as Element).closest('.layer-button-wrap')) return
      setLayersOpen(false)
    }
    document.addEventListener('pointerdown', closeLayers)
    document.addEventListener('keydown', closeLayers)
    return () => {
      document.removeEventListener('pointerdown', closeLayers)
      document.removeEventListener('keydown', closeLayers)
    }
  }, [layersOpen])

  return { layersOpen, setLayersOpen, mapToolsRef, layersPopoverRef }
}
