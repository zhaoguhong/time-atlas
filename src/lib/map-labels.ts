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
