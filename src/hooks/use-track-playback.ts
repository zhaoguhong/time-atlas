import { useState, useRef, useEffect, useLayoutEffect, useCallback } from 'react'
import { TRACK_STEP_MS } from '../lib/track-playback'

export type TrackMotion = { draw?: (progress: number) => void; progress: number }

export function useTrackPlayback(
  station: string | undefined,
  enabled: boolean,
  atEnd: boolean,
  advance: () => void,
) {
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const motion = useRef<TrackMotion>({ progress: 0 })
  const pause = useCallback(() => setPlaying(false), [])
  const next = useRef(advance)
  useLayoutEffect(() => {
    next.current = advance
  })
  useLayoutEffect(() => {
    motion.current.progress = 0
    if (!enabled || atEnd) pause()
  }, [station, enabled, atEnd, pause])
  useEffect(() => {
    if (!playing || !enabled || !station || atEnd) return
    const clock = motion.current
    let frame = 0
    let last = performance.now()
    function tick(now: number) {
      clock.progress = Math.min(
        1,
        clock.progress + (Math.max(0, now - last) * speed) / TRACK_STEP_MS,
      )
      last = now
      clock.draw?.(clock.progress)
      if (clock.progress >= 1) next.current()
      else frame = requestAnimationFrame(tick)
    }
    const stop = () => {
      cancelAnimationFrame(frame)
      pause()
    }
    const hide = () => {
      if (document.hidden) stop()
    }
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') stop()
    }
    frame = requestAnimationFrame(tick)
    window.addEventListener('keydown', escape)
    window.addEventListener('popstate', stop)
    document.addEventListener('visibilitychange', hide)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('keydown', escape)
      window.removeEventListener('popstate', stop)
      document.removeEventListener('visibilitychange', hide)
    }
  }, [playing, speed, station, enabled, atEnd, pause])
  return { playing, setPlaying, speed, setSpeed, motion, pause }
}
