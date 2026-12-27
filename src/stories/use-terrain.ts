import { useEffect, useRef, useState } from 'react'
import {
  createRelief,
  elevationUrl,
  reliefUrl,
  type ReliefGrid,
  type ReliefRenderer,
} from './relief'

export interface TerrainSource {
  photo: string
  heights: string
  grid: ReliefGrid
}
export function useTerrain(source?: TerrainSource, enabled = true) {
  const imageUrl = source?.photo ?? reliefUrl
  const dataUrl = source?.heights ?? elevationUrl
  const grid = source?.grid
  const samples = useRef<DataView | null>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const renderer = useRef<ReliefRenderer | null>(null)
  const [status, change] = useState<'loading' | 'relief' | 'plane' | 'trace'>('loading')
  const [retry, refresh] = useState(0)
  useEffect(() => {
    if (!enabled) return
    samples.current = null
    const controller = new AbortController()
    const el = canvas.current!
    const photo = new Image()
    let heights: ArrayBuffer | undefined
    let disposed = false
    function renderRelief() {
      if (disposed || !heights || !photo.naturalWidth || renderer.current) return
      try {
        renderer.current = createRelief(el, heights, photo, grid)
        samples.current = new DataView(heights)
        change('relief')
      } catch {
        change('plane')
      }
    }
    const lost = (e: Event) => {
      e.preventDefault()
      renderer.current = null
      change(photo.naturalWidth ? 'plane' : 'trace')
    }
    el.addEventListener('webglcontextlost', lost)
    el.addEventListener('webglcontextrestored', renderRelief)
    photo.src = imageUrl
    change('loading')
    // A stalled terrain request should leave a usable map and a way to retry.
    const timeout = window.setTimeout(() => {
      controller.abort()
      if (!photo.naturalWidth) photo.removeAttribute('src')
      change(photo.naturalWidth ? 'plane' : 'trace')
    }, 30000)
    Promise.allSettled([
      photo.decode(),
      fetch(dataUrl, { signal: controller.signal }).then((response) => {
        if (!response.ok) throw new Error('Missing relief data')
        return response.arrayBuffer()
      }),
    ]).then(([image, data]) => {
      clearTimeout(timeout)
      if (disposed) return
      if (
        grid &&
        data.status === 'fulfilled' &&
        data.value.byteLength === grid.size * grid.size * 2
      )
        samples.current = new DataView(data.value)
      if (image.status === 'rejected' || !photo.naturalWidth) {
        change('trace')
        return
      }
      if (data.status === 'rejected') {
        change('plane')
        return
      }
      heights = data.value
      renderRelief()
    })
    return () => {
      disposed = true
      clearTimeout(timeout)
      el.removeEventListener('webglcontextlost', lost)
      el.removeEventListener('webglcontextrestored', renderRelief)
      controller.abort()
      renderer.current?.dispose()
      renderer.current = null
    }
  }, [retry, enabled, imageUrl, dataUrl, grid])
  return { canvas, renderer, samples, status, retry, reload: () => refresh((r) => r + 1) }
}
