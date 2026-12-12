import type { HistoryEvent } from '../types'
import { toOrdinal } from './history'

export interface ScreenPoint {
  x: number
  y: number
}
export interface EventGroup {
  events: HistoryEvent[]
  coordinates: [number, number]
}
export interface Rect {
  left: number
  top: number
  right: number
  bottom: number
}

export function intersects(a: Rect, b: Rect, padding = 4) {
  return (
    a.left < b.right + padding &&
    a.right > b.left - padding &&
    a.top < b.bottom + padding &&
    a.bottom > b.top - padding
  )
}

// Screen distance controls grouping; connected components avoid splitting coincident
// events across grid-cell edges. Coordinates remain representative group positions.
export function groupMapEvents(
  events: HistoryEvent[],
  project: (coordinates: [number, number]) => ScreenPoint,
  radius = 38,
): EventGroup[] {
  const points = events.map((event) => project(event.coordinates))
  const parents = events.map((_, i) => i)
  function root(i: number): number {
    while (parents[i] !== i) {
      parents[i] = parents[parents[i]]
      i = parents[i]
    }
    return i
  }
  // Sweep projected x, not longitude: neighbors can cross the date line. Only
  // the comparisons change order, so even the centroid sums keep catalog order.
  const order = points
    .map((_, i) => i)
    .sort((a, b) => points[a].x - points[b].x || points[a].y - points[b].y)
  const distinct: number[] = []
  for (const i of order) {
    const { x, y } = points[i]
    const previous = distinct.at(-1)
    // All visits at the same pixel have the same neighbors.
    if (
      radius > 0 &&
      previous !== undefined &&
      points[previous].x === x &&
      points[previous].y === y
    ) {
      parents[i] = previous
      continue
    }
    for (let p = distinct.length - 1; p >= 0; p--) {
      const j = distinct[p]
      const dx = x - points[j].x
      if (dx >= radius) break
      const dy = y - points[j].y
      if (Math.abs(dy) >= radius) continue
      const other = root(j)
      if (other !== i && Math.hypot(dx, dy) < radius) parents[other] = i
    }
    distinct.push(i)
  }
  const groups = new Map<number, HistoryEvent[]>()
  events.forEach((event, i) => {
    const key = root(i)
    const group = groups.get(key)
    if (group) group.push(event)
    else groups.set(key, [event])
  })
  return [...groups.values()].map((items) => ({
    events: [...items].sort((a, b) => a.year - b.year),
    coordinates: [
      // A projected cluster can straddle the date line. Average on the branch
      // nearest its first point so 179° and −179° stay near 180°, not Greenwich.
      items.reduce((sum, item) => {
        const origin = items[0].coordinates[0]
        const lng = item.coordinates[0]
        return sum + lng + 360 * Math.round((origin - lng) / 360)
      }, 0) / items.length,
      items.reduce((sum, item) => sum + item.coordinates[1], 0) / items.length,
    ],
  }))
}

/** Preserve catalog order for equal dates and equally close readings. */
export function timelineNeighbors(events: HistoryEvent[], year: number) {
  const position = toOrdinal(year)
  let previousEvent: HistoryEvent | undefined
  let nextEvent: HistoryEvent | undefined
  let nearest: HistoryEvent | undefined
  let distance = Infinity
  for (const event of events) {
    if (event.year < year && (!previousEvent || event.year > previousEvent.year))
      previousEvent = event
    if (event.year > year && (!nextEvent || event.year < nextEvent.year)) nextEvent = event
    const delta = Math.abs(toOrdinal(event.year) - position)
    if (delta < distance) {
      distance = delta
      nearest = event
    }
  }
  return { previousEvent, nextEvent, nearest }
}

export interface TimelineGroup {
  events: HistoryEvent[]
  position: number
}

/** Place reading labels independently of date pins. Never move a pin to make text fit. */
export function timelineLabels(groups: TimelineGroup[], width: number, selectedId?: string) {
  const occupied: { left: number; right: number }[] = []
  const output = new Map<number, { left: number; width: number; event: HistoryEvent }>()
  const candidates = groups
    .map((group, index) => {
      let event = group.events[0]
      for (const candidate of group.events) {
        if (candidate.id === selectedId) return { group, index, event: candidate, priority: 100 }
        if (candidate.importance > event.importance) event = candidate
      }
      return { group, index, event, priority: event.importance }
    })
    .sort((a, b) => b.priority - a.priority || a.index - b.index)
  for (const { group, index, event } of candidates) {
    const natural = Math.min(
      156,
      width,
      Math.max(76, event.title.length * 11 + (group.events.length > 1 ? 30 : 8)),
    )
    const pin = group.position * width
    let placed = false
    for (const size of [natural, Math.min(natural, 100), Math.min(natural, 76)]) {
      for (const anchor of [pin - size / 2, pin, pin - size]) {
        const left = Math.max(0, Math.min(width - size, anchor)),
          right = left + size
        if (occupied.some((box) => left < box.right + 10 && right > box.left - 10)) continue
        occupied.push({ left, right })
        output.set(index, { left, width: size, event })
        placed = true
        break
      }
      if (placed) break
    }
  }
  return output
}
export function groupTimelineEvents(
  events: HistoryEvent[],
  from: number,
  to: number,
  width: number,
  gap = 24,
): TimelineGroup[] {
  const min = toOrdinal(from),
    duration = Math.max(1, toOrdinal(to) - min)
  const groups: TimelineGroup[] = []
  for (const event of [...events]
    .filter((e) => e.year >= from && e.year <= to)
    .sort((a, b) => a.year - b.year)) {
    const position = (toOrdinal(event.year) - min) / duration
    const previous = groups.at(-1)
    if (previous && (position - previous.position) * width < gap) {
      previous.events.push(event)
      previous.position += (position - previous.position) / previous.events.length
    } else groups.push({ events: [event], position })
  }
  return groups
}
