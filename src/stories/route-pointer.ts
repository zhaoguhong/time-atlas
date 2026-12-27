type Pixel = { x: number; y: number }

export const crossingGap = 28

/** Keep arrows clear of the rings that surround selected places. Prefer
 * the last leg, but don't stack a glyph on top of two adjacent pins. */
export function routePointer(points: readonly Pixel[], toMarker: boolean, crossing = false) {
  for (let i = points.length - 1; i > 0; --i) {
    const a = points[i - 1],
      b = points[i]
    const x = b.x - a.x,
      y = b.y - a.y
    const length = Math.hypot(x, y)
    const short = crossing && length < 41
    const edge = short ? 9 : toMarker || i !== points.length - 1 ? 17 : 0
    if (length < (short ? crossingGap : 24 + edge)) continue
    const t = (length - edge) / length
    return {
      x: a.x + t * x,
      y: a.y + t * y,
      scale: short ? 0.75 : 1,
      angle: (Math.atan2(y, x) * 180) / Math.PI,
    }
  }
}
