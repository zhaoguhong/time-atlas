import areas from '../../data/regions/areas.json'
import { siteBase } from '../lib/article-url'
import { radians } from './relief'
import type { Position } from './StoryMap'

export type RegionId = keyof typeof areas
export const terrainSource = (key: RegionId) => ({
  grid: areas[key],
  photo: siteBase + 'images/topic-films/regions/' + key + '.webp',
  heights: siteBase + 'data/' + key + '-terrain.bin',
})

/** Sample the same triangle as the relief mesh. Its diagonal runs NE to SW. */
export function heightAt(samples: DataView, size: number, u: number, v: number) {
  const x = Math.min(1, Math.max(0, u)) * (size - 1)
  const y = Math.min(1, Math.max(0, v)) * (size - 1)
  const i = Math.min(size - 2, Math.floor(x)),
    j = Math.min(size - 2, Math.floor(y))
  const f = x - i,
    g = y - j
  const offset = i + j * size
  const h = (n: number) => samples.getUint16(2 * (offset + n), true)
  return f + g <= 1
    ? (1 - f - g) * h(0) + f * h(1) + g * h(size)
    : (f + g - 1) * h(size + 1) + (1 - g) * h(1) + (1 - f) * h(size)
}

export interface Transect {
  from: Position
  to: Position
  labels: readonly [string, string]
}
export const hexiSection: Transect = {
  from: [100.45, 37.05],
  to: [100.45, 40.6],
  labels: ['南 · 祁连山', '北 · 戈壁'],
}
export const qinlingSection: Transect = {
  from: [108.9, 34.78],
  to: [108.9, 32.62],
  labels: ['北 · 关中', '南 · 汉水'],
}
export const sichuanSection: Transect = {
  from: [104.07, 33.33],
  to: [104.07, 29.6],
  labels: ['北 · 岷山', '南 · 盆地'],
}
export const xiangyangSection: Transect = {
  from: [110.45, 32.21],
  to: [113.99, 32.21],
  labels: ['西 · 山地', '东 · 丘陵'],
}

export function readTransect(
  key: RegionId,
  samples: DataView,
  { from: [x, y], to: [u, v] }: Transect,
) {
  const flat = regionProjector(key, null, 0)
  const { size, km } = areas[key]
  const a = flat([x, y]),
    b = flat([u, v])
  const distance = Math.hypot(a.x - b.x, a.y - b.y)
  const points = Array.from({ length: 101 }, (_, index) => {
    const t = index / 100
    const point: Position = [x + (u - x) * t, y + (v - y) * t]
    const p = flat(point)
    const meters = heightAt(samples, size, 0.5 + p.x / km, 0.5 + p.y / km)
    return { point, km: Math.round(distance * t), meters: Math.round(meters) }
  })
  return points
}

/** These levels share the same standard parallel. Keep the camera in the
 * wide map's coordinates, including while zooming across a mesh boundary. */
export function insetWindow(
  base: RegionId,
  detail: RegionId,
  camera: { x: number; y: number; scale: number },
  width: number,
  height: number,
  tilt: number,
) {
  const wide = areas[base],
    fine = areas[detail]
  if (wide.center[1] !== fine.center[1])
    throw new Error('Terrain levels must share their standard parallel')
  const dx = (fine.center[0] - wide.center[0]) * 111.195 * Math.cos(wide.center[1] * radians)
  // Leave room for the off-centre controls and the fading edge of the texture.
  const edge = fine.km * 0.45
  const fits =
    Math.abs(camera.x - dx) + (width / 2 + 22) / camera.scale < edge &&
    Math.abs(camera.y) + (height / 2 + 34) / camera.scale < edge * Math.cos(tilt * radians)
  return { dx, fits }
}

export function regionProjector(key: RegionId, samples: DataView | null, tilt: number) {
  const {
    center: [lng, lat],
    km,
    size,
    factor,
  } = areas[key]
  const unit = 111.195 * Math.cos(lat * radians)
  return ([lon, north]: Position) => {
    const x = (lon - lng) * unit,
      dy = (lat - north) * 111.195
    const z = tilt && samples ? heightAt(samples, size, 0.5 + x / km, 0.5 + dy / km) : 1000
    return {
      x,
      y: dy * Math.cos(tilt * radians) - (z - 1000) * 0.001 * factor * Math.sin(tilt * radians),
    }
  }
}
