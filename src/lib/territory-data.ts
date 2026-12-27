import type { PolityFeature } from '../types'
import { unpackTerritories, type PackedTerritories } from './territory-codec'
import { fetchJson, throwIfAborted } from './fetch-json'

// Raw source endpoints may contain zero. Only observation years exclude year zero.
function validPosition(value: number[]) {
  return (
    Array.isArray(value) &&
    Number.isFinite(value[0]) &&
    Math.abs(value[0]) <= 180 &&
    Number.isFinite(value[1]) &&
    Math.abs(value[1]) <= 90
  )
}

function validPolygon(rings: number[][][]) {
  return (
    Array.isArray(rings) &&
    rings.length > 0 &&
    rings.every(
      (ring) =>
        Array.isArray(ring) &&
        ring.length >= 4 &&
        ring.every(validPosition) &&
        ring[0][0] === ring[ring.length - 1][0] &&
        ring[0][1] === ring[ring.length - 1][1],
    )
  )
}

function validFeature(feature: PolityFeature) {
  const p = feature?.properties
  const geometry = feature?.geometry
  return (
    feature?.type === 'Feature' &&
    typeof p?.id === 'string' &&
    typeof p.name === 'string' &&
    typeof p.nameZh === 'string' &&
    Number.isInteger(p.from) &&
    Number.isInteger(p.to) &&
    p.from <= p.to &&
    Number.isFinite(p.area) &&
    typeof p.color === 'string' &&
    validPosition(p.label) &&
    (geometry?.type === 'Polygon'
      ? validPolygon(geometry.coordinates)
      : geometry?.type === 'MultiPolygon' &&
        Array.isArray(geometry.coordinates) &&
        geometry.coordinates.length > 0 &&
        geometry.coordinates.every(validPolygon))
  )
}

interface Request {
  promise: Promise<PolityFeature[]>
  controller: AbortController
  readers: number
}

// The main map, comparison, playback prefetch and inline figures share one LRU.
const cache = new Map<string, PolityFeature[]>()
const pending = new Map<string, Request>()

async function readSlice(url: string, controller: AbortController) {
  try {
    const data = await fetchJson<PackedTerritories>(url, 30_000, controller.signal)
    throwIfAborted(controller.signal)
    const features = unpackTerritories(data)
    if (!features.every(validFeature)) throw new Error('Invalid territory data')
    cache.set(url, features)
    if (cache.size > 4) cache.delete(cache.keys().next().value!)
    return features
  } finally {
    if (pending.get(url)?.controller === controller) pending.delete(url)
  }
}

export async function loadTerritories(
  url: string | null,
  signal: AbortSignal,
): Promise<PolityFeature[]> {
  throwIfAborted(signal)
  if (!url) return []
  const cached = cache.get(url)
  if (cached) {
    cache.delete(url)
    cache.set(url, cached)
    return cached
  }
  let request = pending.get(url)
  if (!request) {
    const controller = new AbortController()
    request = { controller, readers: 0, promise: readSlice(url, controller) }
    pending.set(url, request)
  }
  request.readers++
  const release = () => {
    if (--request.readers) return
    // On a window change the visible map can take over the prefetch this turn.
    queueMicrotask(() => {
      if (!request.readers && pending.get(url) === request) {
        pending.delete(url)
        request.controller.abort()
      }
    })
  }
  signal.addEventListener('abort', release, { once: true })
  try {
    const data = await request.promise
    throwIfAborted(signal)
    return data
  } finally {
    signal.removeEventListener('abort', release)
    if (!signal.aborted) release()
  }
}
