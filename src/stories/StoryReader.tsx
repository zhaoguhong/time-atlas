import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Expand,
  Library,
  Minimize2,
  Moon,
  Pause,
  Play,
  Share2,
  Sun,
  X,
} from 'lucide-react'
import { seriesEpisode, storyPath, storyLinks, type StoryId } from '../data/topic-stories'
import { articleUrl, topicDirectoryUrl } from '../lib/article-url'
import { useColorMode } from '../lib/color-mode'
import { createHistoryWriter } from '../lib/history-writer'
import { rememberStory, storyParams } from '../lib/story-position'
import { stories } from './chapters'
import readings from '../data/generated/story-readings.json'
import { trackHrefForPerson } from '../lib/track-links'

type Settings = Record<string, string | number | null>
const readingLine = 0.44
type Inspection = { title: string; content: ReactNode }
type StoryDialog = 'sources' | 'share' | 'chapters' | Inspection
export interface StoryControls {
  scene: number
  params: URLSearchParams
  set: (values: Settings) => void
  go: (scene: number, values?: Settings) => void
  inspect: (detail: Inspection) => void
  expanded: boolean
  dark: boolean
}
export type StoryRenderer = (props: StoryControls) => {
  stage: ReactNode
  panel: (scene: number) => ReactNode
  credits?: ReactNode
  cues?: Settings[]
}

export function numberParam(
  params: URLSearchParams,
  key: string,
  fallback: number,
  min: number,
  max: number,
) {
  const raw = params.get(key)
  if (!raw?.trim()) return fallback
  const n = Number(raw)
  // Scene, day, hold and choice numbers are used as array indices.
  return Number.isInteger(n) && n >= min && n <= max ? n : fallback
}

function readUrl(id: StoryId, count: number) {
  const params = storyParams(id, location.hash.slice(1))
  const scene = numberParam(params, 'scene', 1, 1, count) - 1
  params.delete('scene')
  return { params, scene }
}
function nextSettings(params: URLSearchParams, values: Settings) {
  const result = new URLSearchParams(params)
  for (const [key, value] of Object.entries(values)) {
    if (value === null) result.delete(key)
    else result.set(key, String(value))
  }
  return result
}

export function StoryReader({ id, render }: { id: StoryId; render: StoryRenderer }) {
  const [mode, toggleMode] = useColorMode()
  const { scenes, sources, theme } = stories[id]
  const { title, format } = storyLinks[id]
  const episode = seriesEpisode(id)
  const nextStory = episode?.next
  const count = scenes.length
  const [{ scene, params }, update] = useState(() => readUrl(id, count))
  function reading(index: number) {
    const { field, options } = readings[id][index]
    const selected = field ? numberParam(params, field, 0, 0, options.length - 1) : 0
    const { title, paragraph, source } = options[selected]
    const via = nextSettings(params, { scene: index + 1 }).toString()
    const href =
      articleUrl(id) + '?via=' + encodeURIComponent(via) + '#topic-paragraph-' + paragraph
    return { title, href, source }
  }
  const chapters = scenes.map((_, index) => reading(index))
  const chapter = chapters[scene]
  const lead = sources[chapter.source]
  const [playing, play] = useState(false)
  const [expanded, expand] = useState(false)
  const [dialogRequest, setDialogRequest] = useState<{ view: StoryDialog }>()
  const dialog = dialogRequest?.view
  const [copied, markCopied] = useState(false)
  const scroll = useRef<HTMLDivElement>(null)
  const viewport = useRef({ width: 0, height: 0 })
  const modal = useRef<HTMLDialogElement>(null)
  const shareInput = useRef<HTMLInputElement>(null)
  const current = useRef(scene)
  const lastSaved = useRef<string | undefined>(undefined)
  const save = useCallback(
    (hash: string) => {
      rememberStory(id, hash, lastSaved.current)
      lastSaved.current = hash
    },
    [id],
  )
  const skipTo = useRef<{ index: number; offset: number } | null>({ index: scene, offset: 0 })
  const initialTouch = useRef<number | null>(null)
  const clock = useRef({ elapsed: 0, finished: false })
  const sequence = useRef<Settings[]>([])
  const [address] = useState(() => createHistoryWriter(history, () => location.href))
  const scrubbing = useRef<HTMLInputElement | null>(null)

  const set = useCallback((values: Settings) => {
    play(false)
    clock.current = { elapsed: 0, finished: false }
    // A change to the current plan may reflow the report in an earlier scene.
    const el = scroll.current
    const index = current.current
    if (el?.clientHeight)
      skipTo.current = {
        index,
        offset: el.scrollTop - (el.children[index] as HTMLElement).offsetTop,
      }
    update((old) => ({ ...old, params: nextSettings(old.params, values) }))
  }, [])
  const select = useCallback(
    (index: number, values: Settings = {}, jump = true) => {
      if (index < 0 || index >= count) return
      clock.current = { elapsed: 0, finished: false }
      // The active section can gain controls as the preceding one collapses.
      // Restore its position against the new layout, including on reverse scroll.
      const panel = scroll.current
      const offset =
        jump || !panel ? 0 : panel.scrollTop - (panel.children[index] as HTMLElement).offsetTop
      skipTo.current = { index, offset }
      current.current = index
      update((old) => ({
        scene: index,
        params: nextSettings(
          old.params,
          old.scene === index
            ? values
            : { day: null, city: null, edict: null, home: null, ...values },
        ),
      }))
    },
    [count],
  )
  const go = useCallback(
    (index: number, values?: Settings) => {
      play(false)
      select(index, values)
    },
    [select],
  )
  const togglePlay = useCallback(() => {
    if (clock.current.finished) select(0)
    play((p) => !p)
  }, [select])
  const {
    stage,
    panel,
    credits,
    cues = [],
  } = render({ scene, params, set, go, inspect: open, expanded, dark: mode === 'dark' })
  const duration = Math.max(8000 + scenes[scene].paragraphs.join('').length * 90, cues.length * 760)
  sequence.current = cues

  useLayoutEffect(() => {
    if (skipTo.current !== null) {
      const el = scroll.current!
      const { index, offset } = skipTo.current
      const section = el.children[index] as HTMLElement
      // Folding a report near its foot can put the reading line in the next
      // scene. Keep the end of this report in view without fighting reverse scroll.
      const bounded =
        offset + el.clientHeight * readingLine >= section.offsetHeight
          ? Math.max(0, section.offsetHeight - el.clientHeight)
          : offset
      el.scrollTop = section.offsetTop + bounded
      skipTo.current = null
    }
  })
  useEffect(() => {
    const hash = nextSettings(params, { scene: scene + 1 }).toString()
    if (!scrubbing.current) save(hash)
    if (new URL(address.url()).hash !== '#' + hash) address.setUrl('#' + hash, !scrubbing.current)
  }, [scene, params, save, address])
  useEffect(() => {
    const load = () => {
      scrubbing.current = null
      address.discard()
      const next = readUrl(id, count)
      modal.current?.close()
      expand(false)
      play(false)
      clock.current = { elapsed: 0, finished: false }
      current.current = next.scene
      skipTo.current = { index: next.scene, offset: 0 }
      update(next)
    }
    // Dragging through more than a hundred days can exhaust WebKit's history
    // write limit. Coalesce while dragging and commit the exact final day.
    const begin = (event: Event) => {
      if (event.target instanceof HTMLInputElement && event.target.type === 'range')
        scrubbing.current = event.target
    }
    const finish = (event?: Event) => {
      if (!scrubbing.current || (event?.type === 'focusout' && event.target !== scrubbing.current))
        return
      scrubbing.current = null
      address.flush()
      save(new URL(address.url()).hash.slice(1))
    }
    const pause = () => {
      play(false)
      finish()
    }
    for (const type of ['pointerdown', 'keydown']) document.addEventListener(type, begin, true)
    for (const type of ['pointerup', 'pointercancel', 'keyup', 'focusout'])
      document.addEventListener(type, finish, true)
    window.addEventListener('hashchange', load)
    window.addEventListener('pagehide', pause)
    document.addEventListener('visibilitychange', pause)
    return () => {
      for (const type of ['pointerdown', 'keydown']) document.removeEventListener(type, begin, true)
      for (const type of ['pointerup', 'pointercancel', 'keyup', 'focusout'])
        document.removeEventListener(type, finish, true)
      address.discard()
      window.removeEventListener('hashchange', load)
      window.removeEventListener('pagehide', pause)
      document.removeEventListener('visibilitychange', pause)
    }
  }, [id, count, address, save])
  // A scene owns one clock. Pausing, sharing or inspecting a map must not
  // advance the next cue, nor replay all of the earlier cues on resume.
  useLayoutEffect(() => {
    if (!playing) return
    const progress = clock.current
    const start = performance.now()
    const offset = progress.elapsed
    const remaining = duration - offset
    const steps = sequence.current
    const timers: number[] = []
    steps.forEach((values, i) => {
      const delay = (duration * i) / steps.length - offset
      if (delay < 0) return
      const show = () =>
        update((old) =>
          old.scene === scene ? { scene, params: nextSettings(old.params, values) } : old,
        )
      if (!delay) show()
      else timers.push(window.setTimeout(show, delay))
    })
    timers.push(
      window.setTimeout(() => {
        if (scene === count - 1) {
          progress.finished = true
          play(false)
        } else select(scene + 1)
      }, remaining),
    )
    const el = scroll.current!
    const active = el.children[scene] as HTMLElement
    const last = active.querySelector('.story-inner > p:last-of-type')
    const from = el.scrollTop
    const distance = last
      ? Math.min(
          last.getBoundingClientRect().bottom - el.getBoundingClientRect().bottom + 16,
          active.offsetTop + active.offsetHeight - from - el.clientHeight,
        )
      : 0
    let frame = 0
    if (
      distance > 1 &&
      !expanded &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      const advance = (now: number) => {
        const t = Math.min(1, Math.max(0, ((now - start) / remaining - 0.23) / 0.58))
        if (t > 0) el.scrollTop = from + distance * t * t * (3 - 2 * t)
        if (t < 1) frame = requestAnimationFrame(advance)
      }
      frame = requestAnimationFrame(advance)
    }
    return () => {
      progress.elapsed = Math.min(duration, offset + performance.now() - start)
      timers.forEach(clearTimeout)
      cancelAnimationFrame(frame)
    }
  }, [playing, scene, count, select, duration, expanded])
  // Re-anchor after a rotation or after leaving the expanded illustration.
  useLayoutEffect(() => {
    const el = scroll.current!
    const size = viewport.current
    size.width = el.clientWidth
    size.height = el.clientHeight
    const observer = new ResizeObserver(() => {
      if (!el.clientHeight || !el.clientWidth) return
      if (size.width === el.clientWidth && size.height === el.clientHeight) return
      size.width = el.clientWidth
      size.height = el.clientHeight
      el.scrollTop = (el.children[current.current] as HTMLElement).offsetTop
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    function key(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey || modal.current?.open) return
      const target = event.target instanceof Element ? event.target : null
      const field = target?.closest(
        'input,select,textarea,summary,[role="slider"],[role="application"]',
      )
      // Handle space once. Pausing during capture would make the subsequent
      // toggle restart playback, even when the reader meant to pause it.
      if (
        !event.defaultPrevented &&
        event.key === ' ' &&
        !field &&
        !target?.closest('button,a,video')
      ) {
        event.preventDefault()
        if (!event.repeat) togglePlay()
        return
      }
      if (target?.closest('.story-screen,.story-scroll')) play(false)
      if (event.defaultPrevented) return
      if (event.key === 'Escape' && expanded) {
        expand(false)
        return
      }
      if (!field && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
        event.preventDefault()
        go(current.current + (event.key === 'ArrowLeft' ? -1 : 1))
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [go, expanded, togglePlay])

  function syncScene() {
    const el = scroll.current!
    if (!el.clientHeight || expanded) return
    // WebKit may dispatch scroll for a clamped position before ResizeObserver
    // sees a rotation. The scene chosen on the old layout is still authoritative.
    const { width, height } = viewport.current
    if (width !== el.clientWidth || height !== el.clientHeight) return
    const cutoff = el.scrollTop + el.clientHeight * readingLine
    let index = 0
    for (let i = 1; i < count; i++) {
      if ((el.children[i] as HTMLElement).offsetTop > cutoff) break
      index = i
    }
    if (current.current !== index) {
      play(false)
      select(index, {}, false)
    }
  }
  // showModal moves focus immediately. Commit the new accessible name first.
  useLayoutEffect(() => {
    const element = modal.current
    if (!dialogRequest || !element) return
    if (!element.open) element.showModal()
    element.scrollTop = 0
  }, [dialogRequest])
  function open(which: StoryDialog) {
    play(false)
    markCopied(false)
    // A second Enter may reopen the same view before the queued close event.
    setDialogRequest({ view: which })
  }
  const shareUrl = new URL('#' + nextSettings(params, { scene: scene + 1 }), location.href).href
  async function copy() {
    try {
      await navigator.clipboard.writeText(shareUrl)
      markCopied(true)
    } catch {
      shareInput.current?.select()
    }
  }
  function resize() {
    play(false)
    expand((v) => !v)
  }
  return (
    <main className="story-page" data-theme={theme} data-expanded={expanded} data-scene={scene + 1}>
      <header className="story-head">
        <a href={topicDirectoryUrl} aria-label="返回历史专题">
          <ArrowLeft size={17} />
          <span>历史专题</span>
        </a>
        <small>{format}</small>
        <h1>{title}</h1>
        <nav aria-label="阅读工具">
          <a
            href={scene ? chapter.href : articleUrl(id)}
            aria-label="阅读原文"
            title={scene ? chapter.title : '阅读原文'}
          >
            <BookOpen />
            <span>原文</span>
          </a>
          <button
            onClick={() => open('sources')}
            aria-haspopup="dialog"
            aria-label="资料与图源"
            title="资料与图源"
          >
            <Library />
            <span>资料</span>
          </button>
          <button
            onClick={() => open('share')}
            aria-haspopup="dialog"
            aria-label="分享当前一幕"
            title="分享当前一幕"
          >
            <Share2 />
          </button>
          <button
            onClick={toggleMode}
            aria-label={mode === 'dark' ? '浅色模式' : '深色模式'}
            title="切换明暗"
          >
            {mode === 'dark' ? <Sun /> : <Moon />}
          </button>
        </nav>
      </header>
      <div
        className="story-screen"
        onPointerDownCapture={() => play(false)}
        onWheel={(e) => {
          play(false)
          if (!scroll.current) return
          if (!expanded && !e.ctrlKey && !e.metaKey && !e.defaultPrevented)
            scroll.current.scrollTop += e.deltaY * (e.deltaMode === 1 ? 20 : 1)
        }}
        onTouchStart={(e) => {
          initialTouch.current =
            e.touches.length === 1 &&
            !(e.target as Element).closest('input,button,select,[data-drag]')
              ? e.touches[0].clientY
              : null
        }}
        onTouchMove={(e) => {
          if (expanded || e.touches.length !== 1 || initialTouch.current === null) return
          const y = e.touches[0].clientY
          scroll.current!.scrollTop += initialTouch.current - y
          initialTouch.current = y
        }}
      >
        {stage}
        <button
          className="story-expand"
          onClick={resize}
          aria-label={expanded ? '退出大图' : '放大画面'}
          title={expanded ? '退出大图' : '放大画面'}
        >
          {expanded ? <Minimize2 /> : <Expand />}
        </button>
      </div>
      <div
        className="story-scroll"
        ref={scroll}
        onScroll={syncScene}
        tabIndex={0}
        aria-label="滚动阅读，切换画面"
        role="region"
        onWheel={() => play(false)}
        onPointerDownCapture={() => play(false)}
      >
        {scenes.map(({ title: heading, stamp, paragraphs }, i) => (
          <section
            className="story-section"
            data-current={scene === i}
            key={i}
            aria-labelledby={'scene-' + i}
          >
            <div className="story-inner">
              <div className="story-stamp">
                <b>{String(i + 1).padStart(2, '0')}</b>
                {stamp}
              </div>
              <h2 id={'scene-' + i}>{heading}</h2>
              {paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
              {panel(i)}
              <nav className="story-reading" aria-label={heading + ' · 延伸阅读'}>
                <a href={chapters[i].href}>
                  <BookOpen aria-hidden="true" />
                  <span>读这一段 · {chapters[i].title}</span>
                </a>
                {id === 'marching-army' && i === 4 && (
                  <a
                    href={trackHrefForPerson(
                      'zhugeliang',
                      import.meta.env.BASE_URL,
                      'zhugeliang-wuzhang',
                    )}
                  >
                    <ArrowRight aria-hidden="true" />
                    <span>诸葛亮年谱 · 五丈原</span>
                  </a>
                )}
              </nav>
              {i === count - 1 ? (
                <div className="story-end">
                  {nextStory && (
                    <a
                      className="story-next-episode"
                      href={import.meta.env.BASE_URL + storyPath(nextStory)}
                    >
                      <span>
                        <small>{episode.name} · 接着看</small>
                        {storyLinks[nextStory].title}
                      </span>
                      <ArrowRight aria-hidden="true" />
                    </a>
                  )}
                  <a href={articleUrl(id)}>
                    <BookOpen />
                    阅读全文
                  </a>
                  <a href={topicDirectoryUrl}>
                    更多专题 <ArrowRight />
                  </a>
                </div>
              ) : (
                <button className="story-onward" onClick={() => go(i + 1)}>
                  下一幕
                  <ArrowRight />
                  {scenes[i + 1].title}
                </button>
              )}
            </div>
          </section>
        ))}
      </div>
      <footer className="story-transport">
        <button
          className="story-play"
          aria-label={playing ? '暂停播放' : '自动播放'}
          title={playing ? '暂停播放' : '自动播放'}
          onClick={togglePlay}
        >
          {playing ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
          <span>{playing ? '暂停' : '播放'}</span>
        </button>
        <div className="story-track" aria-label="按幕跳转" role="group">
          {scenes.map((s, i) => (
            <button
              key={i}
              title={s.title}
              aria-label={'第' + (i + 1) + '幕 ' + s.title}
              aria-current={i === scene ? 'step' : undefined}
              data-read={i < scene}
              onClick={() => go(i)}
            >
              <i>
                {playing && i === scene && (
                  <em
                    style={{
                      animationDuration: duration + 'ms',
                      animationDelay: -clock.current.elapsed + 'ms',
                    }}
                  />
                )}
              </i>
            </button>
          ))}
        </div>
        <button
          className="story-index"
          onClick={() => open('chapters')}
          aria-haspopup="dialog"
          aria-label={`章节目录 ${scene + 1} / ${count}`}
        >
          <span>目录</span> {scene + 1} / {count}
        </button>
        <button aria-label="上一幕" disabled={scene === 0} onClick={() => go(scene - 1)}>
          <ChevronLeft />
        </button>
        <button
          aria-label={scene === count - 1 ? '重新观看' : '下一幕'}
          onClick={() => go((scene + 1) % count)}
        >
          {scene === count - 1 ? <ArrowLeft /> : <ChevronRight />}
        </button>
        <span className="sr-story" aria-live="polite">
          {scenes[scene].title}
        </span>
      </footer>
      <dialog
        ref={modal}
        className="story-dialog"
        aria-labelledby="story-dialog-title"
        onClose={(event) => {
          if (!event.currentTarget.open) setDialogRequest(undefined)
        }}
        onClick={(event) => {
          if (event.target === modal.current) modal.current.close()
        }}
      >
        {dialog && (
          <div>
            <header>
              <h2 id="story-dialog-title">
                {typeof dialog === 'object'
                  ? dialog.title
                  : { sources: '资料与图源', share: '分享这一幕', chapters: '章节目录' }[dialog]}
              </h2>
              <button aria-label="关闭" onClick={() => modal.current?.close()}>
                <X />
              </button>
            </header>
            {typeof dialog === 'object' ? (
              dialog.content
            ) : dialog === 'sources' ? (
              <>
                <section className="story-source" aria-label="本幕依据">
                  <h3>
                    第{scene + 1}幕 · {scenes[scene].title}
                  </h3>
                  <a href={lead.href} target="_blank" rel="noreferrer">
                    {lead.label}
                  </a>
                  <p>{lead.detail}</p>
                  <a href={chapter.href}>读这一段 · {chapter.title}</a>
                </section>
                <p>{stories[id].summary}</p>
                {credits}
                <h3>其他参考资料</h3>
                <ol>
                  {sources
                    .filter((_, index) => index !== chapter.source)
                    .map(({ href, label, detail }) => (
                      <li key={href}>
                        <a href={href} target="_blank" rel="noreferrer">
                          {label}
                        </a>
                        <p>{detail}</p>
                      </li>
                    ))}
                </ol>
              </>
            ) : dialog === 'share' ? (
              <>
                <p>
                  {title} · {scenes[scene].title}
                </p>
                <p>链接会保留当前章节和选择。也可以选中下方的地址自行复制。</p>
                <input
                  readOnly
                  value={shareUrl}
                  ref={shareInput}
                  onFocus={(e) => e.target.select()}
                  aria-label="分享链接"
                />
                <button className="story-primary" onClick={copy}>
                  <Copy />
                  {copied ? '已复制' : '复制链接'}
                </button>
              </>
            ) : (
              <>
                {episode && (
                  <details className="story-series">
                    <summary>
                      {episode.name}
                      <small>{episode.position}</small>
                      <ChevronDown aria-hidden="true" />
                    </summary>
                    <nav aria-label={episode.name}>
                      {episode.topics.map((topic, index) => {
                        const label = (
                          <>
                            <small aria-hidden="true">{String(index + 1).padStart(2, '0')}</small>
                            {storyLinks[topic].title}
                          </>
                        )
                        return topic === id ? (
                          <span key={topic} aria-current="page">
                            {label}
                          </span>
                        ) : (
                          <a key={topic} href={import.meta.env.BASE_URL + storyPath(topic)}>
                            {label}
                          </a>
                        )
                      })}
                    </nav>
                  </details>
                )}
                {scenes.map(({ stamp, title: heading }, index) => (
                  <button
                    className="story-jump"
                    key={index}
                    aria-current={scene === index ? 'step' : undefined}
                    onClick={() => {
                      modal.current?.close()
                      go(index)
                    }}
                  >
                    <b>{String(index + 1).padStart(2, '0')}</b>
                    <span>
                      <small>{stamp}</small>
                      {heading}
                    </span>
                  </button>
                ))}
              </>
            )}
          </div>
        )}
      </dialog>
    </main>
  )
}
