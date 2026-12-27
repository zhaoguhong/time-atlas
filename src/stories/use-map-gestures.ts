import {
  useEffectEvent,
  useLayoutEffect,
  useRef,
  type KeyboardEvent,
  type PointerEvent,
  type RefObject,
} from 'react'

type Point = { x: number; y: number }
type Motion = { from: Point; to: Point; ratio: number }
type Pointer = PointerEvent<HTMLDivElement>

function onMap(target: EventTarget | null) {
  return (
    target instanceof Element &&
    target.closest('.story-cartography,.march-trace,.story-pin,.march-place')
  )
}
function relativeToMap(e: Pointer) {
  const rect = e.currentTarget.getBoundingClientRect()
  return { x: e.clientX - rect.left, y: e.clientY - rect.top }
}
function measure([a, b]: Point[]) {
  if (!b) return { center: a, span: 1 }
  return {
    center: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
    span: Math.max(10, Math.hypot(a.x - b.x, a.y - b.y)),
  }
}

// Both projections use the same contact geometry. Apply each move relative to
// the original camera, including translation of the midpoint during a pinch.
export function useMapGestures<T>(
  ref: RefObject<HTMLDivElement | null>,
  movable: boolean,
  expanded: boolean,
  snapshot: () => T | null,
  apply: (origin: T, motion: Motion) => void,
) {
  const contacts = useRef(new Map<number, Point>())
  const active = useRef<{ origin: T; center: Point; span: number } | null>(null)
  function onPointerDown(e: Pointer) {
    if (e.button !== 0 || !onMap(e.target)) return
    const fingers = contacts.current
    if (e.isPrimary) {
      active.current = null
      fingers.clear()
    }
    const canPan = movable && !(e.target as Element).closest('button')
    if ((!canPan && e.pointerType !== 'touch') || fingers.size >= 2) return
    fingers.set(e.pointerId, relativeToMap(e))
    // Leave taps on places and single-finger reading to the parent. The
    // second contact starts a pinch even when the map has never been moved.
    if (!canPan && fingers.size === 1) return
    const origin = snapshot()
    if (!origin) return
    active.current = { origin, ...measure([...fingers.values()]) }
    for (const id of fingers.keys()) e.currentTarget.setPointerCapture(id)
  }
  function onPointerMove(e: Pointer) {
    if (!contacts.current.has(e.pointerId)) return
    contacts.current.set(e.pointerId, relativeToMap(e))
    const start = active.current
    if (!start) return
    const { center, span } = measure([...contacts.current.values()])
    apply(start.origin, { from: start.center, to: center, ratio: span / start.span })
  }
  function finish(e: Pointer) {
    if (!contacts.current.has(e.pointerId)) return
    active.current = null
    contacts.current.clear()
  }
  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.target !== e.currentTarget || e.altKey || e.ctrlKey || e.metaKey) return
    const dx = e.key === 'ArrowLeft' ? 40 : e.key === 'ArrowRight' ? -40 : 0
    const dy = e.key === 'ArrowUp' ? 40 : e.key === 'ArrowDown' ? -40 : 0
    const ratio = e.key === '+' || e.key === '=' ? 1.25 : e.key === '-' ? 0.8 : 1
    if (!dx && !dy && ratio === 1) return
    const origin = snapshot()
    if (!origin) return
    e.preventDefault()
    const x = e.currentTarget.clientWidth / 2,
      y = e.currentTarget.clientHeight / 2
    apply(origin, { from: { x, y }, to: { x: x + dx, y: y + dy }, ratio })
  }

  const wheel = useEffectEvent((e: WheelEvent) => {
    if ((!expanded && !e.ctrlKey && !e.metaKey) || !onMap(e.target) || !e.deltaY) return
    const origin = snapshot()
    if (!origin) return
    e.preventDefault()
    const rect = ref.current!.getBoundingClientRect()
    const from = { x: e.clientX - rect.left, y: e.clientY - rect.top }
    const unit = e.deltaMode === 1 ? 20 : e.deltaMode === 2 ? rect.height : 1
    const ratio = Math.exp(-Math.max(-280, Math.min(280, e.deltaY * unit)) * 0.0024)
    apply(origin, { from, to: from, ratio })
  })
  useLayoutEffect(() => {
    const map = ref.current!
    const handler = (e: WheelEvent) => wheel(e)
    map.addEventListener('wheel', handler, { passive: false })
    return () => map.removeEventListener('wheel', handler)
  }, [ref])

  return {
    active,
    events: {
      tabIndex: 0,
      'aria-description': '方向键移动地图，加减键缩放。也可以双指缩放。',
      onKeyDown,
      onPointerDown,
      onPointerMove,
      onPointerUp: finish,
      onPointerCancel: finish,
      onLostPointerCapture: (e: Pointer) => {
        // An implicit capture on a child ends when the map takes both contacts.
        if (e.target === e.currentTarget) finish(e)
      },
    },
  }
}
