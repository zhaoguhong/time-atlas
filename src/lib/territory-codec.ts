import type { PolityFeature, PolityProperties } from '../types'

export interface PackedTerritories {
  version: 1
  rings: string[]
  records: [PolityProperties, number[] | number[][]][]
}

function decodeRing(text: string) {
  if (typeof text !== 'string') throw new Error('Invalid map ring')
  let cursor = 0
  function delta() {
    let value = 0
    // A single step cannot exceed 360 degrees, or 3,600,000 source units.
    for (let shift = 0; shift <= 20 && cursor < text.length; shift += 5) {
      const code = text.charCodeAt(cursor++) - 63
      if (code < 0 || code > 63) break
      value |= (code & 31) << shift
      if (code < 32) return (value >>> 1) ^ -(value & 1)
    }
    throw new Error('Invalid map coordinate')
  }
  const points: number[][] = []
  let x = 0,
    y = 0
  while (cursor < text.length) {
    x += delta()
    y += delta()
    points.push([x / 10000, y / 10000])
  }
  return points
}

// Keep shared rings immutable. MapLibre receives the same GeoJSON structure as
// the source, including separate features for different dates or attributions.
export function unpackTerritories(data: PackedTerritories): PolityFeature[] {
  if (data?.version !== 1 || !Array.isArray(data.rings) || !Array.isArray(data.records))
    throw new Error('Invalid territory data')
  const rings = data.rings.map(decodeRing)
  const ring = (id: number) => {
    if (!Number.isInteger(id) || !rings[id]) throw new Error('Invalid map ring index')
    return rings[id]
  }
  return data.records.map(([properties, shape]): PolityFeature => ({
    type: 'Feature',
    id: properties.id,
    properties,
    geometry: Array.isArray(shape[0])
      ? {
          type: 'MultiPolygon',
          coordinates: (shape as number[][]).map((polygon) => polygon.map(ring)),
        }
      : { type: 'Polygon', coordinates: (shape as number[]).map(ring) },
  }))
}
