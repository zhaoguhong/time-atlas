export interface MapLabelPoint {
  /** Marker centre in pixels relative to the map. */
  x: number
  y: number
  width: number
  height: number
  priority?: number
  areaLabel?: boolean
  markerRadius?: number
  /** A network terminus can put its label above or below, inset from the map edge. */
  clampEdges?: boolean
  /** A line can connect a tightly packed landmark to a more distant label. */
  leader?: boolean
}

interface Rect {
  x: number
  y: number
  width: number
  height: number
}

/** Keep historical/modern explanations in the details, with a short name on the map. */
export function shortMapLabel(name: string): string {
  return name.split(/\s*[·・（(]\s*/)[0].trim() || name.trim()
}

/** Shortest segment between a marker and a detached label. */
export function labelLeader(point: MapLabelPoint, label: { x: number; y: number } | null) {
  if (!label) return null
  const { x, y, width, height } = point
  const dx = Math.max(label.x, Math.min(x, label.x + width)) - x
  const dy = Math.max(label.y, Math.min(y, label.y + height)) - y
  return Math.hypot(dx, dy) > 21 ? 'M' + x + ' ' + y + 'l' + dx + ' ' + dy : null
}

const overlaps = (a: Rect, b: Rect) =>
  a.x < b.x + b.width + 4 &&
  a.x + a.width + 4 > b.x &&
  a.y < b.y + b.height + 4 &&
  a.y + a.height + 4 > b.y

/** Place labels around their markers; re-run after zoom, pan or resize. */
export function layoutMapLabels(
  points: MapLabelPoint[],
  viewport: { width: number; height: number },
  obstacles: Rect[] = [],
): ({ x: number; y: number } | null)[] {
  const result: ({ x: number; y: number } | null)[] = points.map(() => null)
  const occupied = [
    ...obstacles,
    ...points
      .filter((point) => !point.areaLabel)
      .map(({ x, y, markerRadius = 14 }) => ({
        x: x - markerRadius,
        y: y - markerRadius,
        width: markerRadius * 2,
        height: markerRadius * 2,
      })),
  ]
  const ordered = points
    .map((point, index) => ({ ...point, index }))
    .sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0) || a.index - b.index)
  for (const point of ordered) {
    const { x, y, width, height } = point
    if (
      x < 0 ||
      x > viewport.width ||
      y < 0 ||
      y > viewport.height ||
      width > viewport.width - 12 ||
      height > viewport.height - 12
    )
      continue
    const candidates = point.areaLabel
      ? [
          { x: x - width / 2, y: y - height / 2 },
          { x: x - width / 2, y: y - height - 8 },
          { x: x - width / 2, y: y + 8 },
        ]
      : [
          { x: x + 20, y: y - height / 2 },
          { x: x - width - 20, y: y - height / 2 },
          { x: x - width / 2, y: y - height - 20 },
          { x: x - width / 2, y: y + 20 },
          { x: x + 18, y: y - height - 18 },
          { x: x - width - 18, y: y - height - 18 },
          { x: x + 18, y: y + 18 },
          { x: x - width - 18, y: y + 18 },
        ]
    if (point.clampEdges) {
      const inward = Math.max(6, Math.min(viewport.width - width - 6, x - width / 2))
      candidates.push({ x: inward, y: y - height - 16 }, { x: inward, y: y + 16 })
      for (const gap of [14, 26, 38]) {
        for (const left of [x - gap - width, x + gap]) {
          const inset = Math.max(6, Math.min(viewport.width - width - 6, left))
          for (const top of [y + 7, y - height - 7, y - height / 2])
            candidates.push({ x: inset, y: top })
        }
      }
    }
    if (point.leader) {
      for (const gap of [16, 28, 40, 52, 64, 76, 88, 100]) {
        for (const side of [-1, 1]) {
          const left = side === -1 ? x - gap - width : x + gap
          for (const shift of [-12, 12, -24, 24, -36, 36]) {
            candidates.push({ x: left, y: y - height / 2 + shift })
          }
          for (const shift of [0, -12, 12, -24, 24]) {
            candidates.push({
              x: x - width / 2 + shift,
              y: side === -1 ? y - height - gap : y + gap,
            })
          }
        }
      }
    }
    for (const position of candidates) {
      if (
        position.x < 6 ||
        position.y < 6 ||
        position.x + width > viewport.width - 6 ||
        position.y + height > viewport.height - 6
      )
        continue
      const box = { ...position, width, height }
      if (occupied.some((rect) => overlaps(box, rect))) continue
      result[point.index] = position
      occupied.push(box)
      break
    }
  }
  return result
}
