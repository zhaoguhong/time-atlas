import { useRef, type HTMLAttributes } from 'react'

// Let the browser handle vertical scrolling and pinch zoom. A horizontal
// swipe must not also activate the image button when the finger lifts.
export function useImageSwipe(onStep?: (delta: number) => void): HTMLAttributes<HTMLElement> {
  const start = useRef<{ x: number; y: number } | null>(null)
  const swiped = useRef(false)
  if (!onStep) return {}
  return {
    style: { touchAction: 'pan-y pinch-zoom' },
    onPointerDown(event) {
      swiped.current = false
      start.current =
        event.isPrimary && event.pointerType !== 'mouse'
          ? { x: event.clientX, y: event.clientY }
          : null
    },
    onPointerCancel() {
      start.current = null
    },
    onPointerUp(event) {
      if (!start.current) return
      const dx = event.clientX - start.current.x
      const dy = event.clientY - start.current.y
      start.current = null
      if (Math.abs(dx) < 36 || Math.abs(dx) < Math.abs(dy) * 1.5) return
      swiped.current = true
      onStep(dx < 0 ? 1 : -1)
    },
    onClickCapture(event) {
      if (swiped.current && event.detail) {
        event.preventDefault()
        event.stopPropagation()
      }
    },
  }
}
