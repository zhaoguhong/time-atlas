import { startTransition, useEffect, useState, type RefObject } from 'react'

// Silk Road figures start expanded. A jump through the article can enqueue
// both an arrival and a departure before the browser delivers the callback.
export function useFigureVisibility(
  target: RefObject<HTMLElement | null>,
  expandedByDefault: boolean,
) {
  const [near, setNear] = useState(false)
  useEffect(() => {
    const element = target.current
    if (!element) return
    let frame = 0
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries.at(-1)
        cancelAnimationFrame(frame)
        if (!entry?.isIntersecting || !expandedByDefault) {
          setNear(!!entry?.isIntersecting)
          return
        }
        // Check the actual next paint before importing the map engine. Keep a
        // mounted canvas alive until it leaves, even if only its edge is visible.
        frame = requestAnimationFrame(() => {
          const rect = element.getBoundingClientRect()
          const visible = rect.bottom > 0 && rect.top < window.innerHeight
          if (!visible) setNear(false)
          else if (entry.intersectionRatio >= 0.2) {
            // Keep the existing placeholder until the lazy map and its styles
            // are ready. WebKit can miss a click below a replaced placeholder
            // while the stylesheet is pending. Departures still release at once.
            startTransition(() => setNear(true))
          }
        })
      },
      expandedByDefault ? { threshold: [0, 0.2] } : { rootMargin: '240px' },
    )
    observer.observe(element)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [target, expandedByDefault])
  return [near, setNear] as const
}
