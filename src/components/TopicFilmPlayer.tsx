import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { Maximize2, Minimize2, Pause, Play, RotateCcw } from 'lucide-react'
import type { FilmShot } from '../data/topic-film-types'
import { filmPreview, topicFilms } from '../data/topic-films'
import '../topic-film.css'

const asset = (path: string) => import.meta.env.BASE_URL + path
const stamp = (seconds: number) =>
  Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0')

function Frame({
  shot,
  preview,
  progress,
  opacity = 1,
  full,
}: {
  shot: FilmShot
  preview: string
  progress: number
  opacity?: number
  full: boolean
}) {
  const movement = {
    approach: 'scale(' + (1 + 0.08 * progress) + ')',
    travel: 'scale(1.10) translateX(' + (3 - 6 * progress) + '%)',
    rise: 'scale(1.10) translateY(' + (-3 + 6 * progress) + '%)',
    still: 'none',
  }
  return (
    <picture>
      {!full && <source media="(max-width: 600px)" srcSet={asset(preview)} />}
      <img
        className="film-frame"
        loading="lazy"
        src={asset(shot.image)}
        alt={shot.alt}
        onError={(event) => {
          const img = event.currentTarget
          const source = img.parentElement?.querySelector('source')
          if (source && img.currentSrc === new URL(asset(preview), location.href).href) {
            source.media = 'not all'
          } else if (img.getAttribute('src') !== asset(preview)) {
            img.src = asset(preview)
          }
        }}
        width={1280}
        height={720}
        style={{
          objectFit: shot.framing ?? 'cover',
          objectPosition: shot.focus,
          transformOrigin: shot.focus,
          transform: movement[shot.motion ?? 'approach'],
          opacity,
        }}
      />
    </picture>
  )
}

interface Seek {
  position: number
  revision: number
}

function FilmVideo({
  source,
  poster,
  offset,
  seek,
  playing,
  onTime,
  onEnd,
  onFailure,
}: {
  source: string
  poster: string
  offset: number
  seek: Seek
  playing: boolean
  onTime: (position: number) => void
  onEnd: () => void
  onFailure: (source: string) => void
}) {
  const video = useRef<HTMLVideoElement>(null)
  const [loaded, setLoaded] = useState(false)
  const [waiting, setWaiting] = useState(true)
  useEffect(() => {
    const el = video.current
    if (!el || !loaded) return
    const destination = Math.max(0, Math.min(el.duration, seek.position - offset))
    // Seeking to the initial zero makes WebKit restart the first media range on a cold connection.
    if (Math.abs(el.currentTime - destination) > 0.04) el.currentTime = destination
  }, [loaded, seek, offset])
  useEffect(() => {
    const el = video.current
    if (!el) return
    if (!playing) {
      el.pause()
      return
    }
    let current = true
    void el.play().catch((error: Error) => {
      if (current && error.name !== 'AbortError') onFailure(source)
    })
    return () => {
      current = false
    }
  }, [playing, onFailure, source])
  return (
    <>
      <video
        ref={video}
        className="film-video"
        src={asset(source)}
        poster={asset(poster)}
        preload="auto"
        muted
        playsInline
        aria-hidden="true"
        onLoadedMetadata={() => setLoaded(true)}
        onTimeUpdate={(event) => {
          const el = event.currentTarget
          if (loaded && !el.seeking && !el.paused && !el.ended) onTime(offset + el.currentTime)
        }}
        onWaiting={() => setWaiting(true)}
        onPlaying={() => setWaiting(false)}
        onEnded={onEnd}
        onError={() => onFailure(source)}
      />
      {playing && waiting && (
        <span className="film-loading" role="status">
          正在载入影片…
        </span>
      )}
    </>
  )
}

export default function TopicFilmPlayer({ topicId }: { topicId: string }) {
  const film = topicFilms[topicId]
  const [playing, setPlaying] = useState(false)
  const [started, setStarted] = useState(false)
  const [useFootage, setUseFootage] = useState(false)
  const [position, setPosition] = useState(0)
  const [seek, setSeek] = useState<Seek>({ position: 0, revision: 0 })
  const [failedSources, setFailedSources] = useState<string[]>([])
  const [full, setFull] = useState(false)
  const figure = useRef<HTMLElement>(null)
  const cursor = useRef(0)
  const { starts, total } = useMemo(() => {
    let total = 0
    const starts = film.shots.map((shot) => {
      const start = total
      total += shot.seconds
      return start
    })
    return { starts, total }
  }, [film])
  const nextIndex = starts.findIndex((start) => start > position)
  const index = nextIndex < 0 ? starts.length - 1 : nextIndex - 1
  const shot = film.shots[index]
  const source = film.video ?? shot.clip
  const native = useFootage && source && !failedSources.includes(source) ? source : null
  const ended = position >= total
  const within = position - starts[index]
  const fresh = !started && index === 0
  const previous = index > 0 ? film.shots[index - 1] : null
  // A film cut can dissolve. A reader choosing a specific shot gets its full frame immediately.
  const dissolve = !native && !!previous && within < 0.55 && seek.position < starts[index]

  const update = useCallback((time: number) => {
    cursor.current = time
    setPosition(time)
  }, [])
  const jump = (time: number) => {
    setStarted(true)
    setSeek((last) => ({ position: time, revision: last.revision + 1 }))
    update(time)
  }
  const endShot = () => {
    if (!film.video && index + 1 < starts.length) {
      jump(starts[index + 1])
    } else {
      update(total)
      setPlaying(false)
    }
  }
  const fail = useCallback((file: string) => {
    setFailedSources((files) => (files.includes(file) ? files : [...files, file]))
  }, [])

  useEffect(() => {
    const next = film.shots[index + 1]
    if (playing && !film.video && next) {
      const upcoming = new Image()
      upcoming.src = asset(next.image)
    }
  }, [film, index, playing])

  // Native footage supplies its own clock, including while buffering. Still-image sequences
  // use a monotonic clock, anchored again after each pause or seek.
  useEffect(() => {
    if (!playing || native) return
    let frame = 0
    const from = cursor.current
    const start = performance.now()
    const tick = (now: number) => {
      // The first frame may have been timestamped before play or seek began.
      const elapsed = Math.max(0, now - start)
      const next = Math.min(total, from + elapsed / 1000)
      update(next)
      if (next >= total) setPlaying(false)
      else frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [playing, native, total, seek.revision, update])

  useEffect(() => {
    const node = figure.current
    if (!node) return
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) setPlaying(false)
    })
    const onVisibility = () => {
      if (document.hidden) setPlaying(false)
    }
    const onFullscreen = () => setFull(document.fullscreenElement === node)
    observer.observe(node)
    document.addEventListener('visibilitychange', onVisibility)
    document.addEventListener('fullscreenchange', onFullscreen)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      document.removeEventListener('fullscreenchange', onFullscreen)
    }
  }, [])
  const toggle = () => {
    setUseFootage(true)
    setStarted(true)
    if (ended) jump(0)
    setPlaying(!playing)
  }
  const action = playing ? '暂停' : ended ? '重播' : started ? '继续播放' : '播放短片'
  const Glyph = playing ? Pause : ended ? RotateCcw : Play

  return (
    <figure
      id="topic-film"
      tabIndex={-1}
      ref={figure}
      className="topic-film"
      data-article-block="film"
      data-playing={playing}
      data-shot={index}
      aria-label={film.title}
    >
      {topicId === 'porcelain-world' && <span id="topic-activity" className="film-old-anchor" />}
      <div className="film-heading">
        <h2>{film.title}</h2>
      </div>
      <div className="film-screen">
        {dissolve && previous && (
          <Frame
            key={previous.image}
            full={full}
            shot={previous}
            preview={filmPreview(topicId, index - 1)}
            progress={1}
          />
        )}
        <Frame
          key={shot.image}
          full={full}
          shot={shot}
          preview={filmPreview(topicId, index)}
          progress={within / shot.seconds}
          opacity={dissolve ? within / 0.55 : 1}
        />
        {native && (
          <FilmVideo
            key={native}
            source={native}
            poster={filmPreview(topicId, index)}
            offset={film.video ? 0 : starts[index]}
            seek={seek}
            playing={playing}
            onTime={update}
            onEnd={endShot}
            onFailure={fail}
          />
        )}
        <button
          type="button"
          className="film-surface"
          onClick={toggle}
          aria-label={action + '：' + film.title}
        >
          {fresh && (
            <span>
              <Play size={23} fill="currentColor" strokeWidth={1.4} />
            </span>
          )}
        </button>
      </div>
      <div className="film-desk">
        <div className="film-transport">
          <button type="button" className="film-toggle" onClick={toggle} aria-label={action}>
            <Glyph size={17} fill={ended ? 'none' : 'currentColor'} strokeWidth={1.7} />
          </button>
          <input
            type="range"
            className="film-scrubber"
            min={0}
            max={total}
            step={0.1}
            value={position}
            aria-label="短片进度"
            aria-valuetext={stamp(position) + '，共 ' + stamp(total)}
            style={{ '--film-progress': (100 * position) / total + '%' } as CSSProperties}
            onChange={(e) => {
              const time = Number(e.currentTarget.value)
              jump(time)
              if (time === total) setPlaying(false)
            }}
          />
          <span className="film-time">
            {stamp(position)} <span>/</span> {stamp(total)}
          </span>
          {document.fullscreenEnabled && (
            <button
              type="button"
              className="film-full"
              aria-label={full ? '退出全屏' : '全屏观看'}
              onClick={() => {
                const change = full
                  ? document.exitFullscreen()
                  : figure.current?.requestFullscreen()
                void change?.catch(() => undefined)
              }}
            >
              {full ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            </button>
          )}
        </div>
        <div className="film-caption" aria-live={playing ? 'off' : 'polite'}>
          <strong>{shot.label}</strong>
          {shot.material && <small className="film-material">{shot.material}</small>}
          <p>{shot.caption}</p>
        </div>
        {source && failedSources.includes(source) && (
          <p className="film-warning" role="status">
            视频未能载入，正在使用分镜画面。
          </p>
        )}
        <div role="group" className="film-shots" aria-label="选择镜头">
          {film.shots.map((item, i) => (
            <button
              type="button"
              key={item.image + i}
              aria-pressed={index === i}
              aria-label={'定格：' + item.label}
              onClick={() => {
                setPlaying(false)
                jump(starts[i])
              }}
            >
              <img
                src={asset(filmPreview(topicId, i))}
                alt=""
                width={84}
                height={50}
                loading="lazy"
                style={{ objectPosition: item.focus }}
              />
              <span>{item.label}</span>
            </button>
          ))}
        </div>
        <div className="film-credit">
          {film.sourceUrl ? (
            <a
              href={/^https?:/.test(film.sourceUrl) ? film.sourceUrl : asset(film.sourceUrl)}
              target="_blank"
              rel="noreferrer"
            >
              {film.credit} ↗
            </a>
          ) : (
            film.credit
          )}
        </div>
      </div>
    </figure>
  )
}
