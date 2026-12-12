import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import { formatEventDate, MAX_YEAR } from '../lib/history'
import {
  ArrowLeft,
  ArrowRight,
  CornerRightDown,
  Bookmark,
  ChevronDown,
  Compass,
  Expand,
  ZoomIn,
  Scan,
  List,
  Share2,
  X,
} from 'lucide-react'
import { articleImageDetails } from '../data/article-image-details'
import type { TopicProgress } from '../lib/reading-progress'
import { articleUrl } from '../lib/article-url'
import { linksToTracks, trackHrefForTopic } from '../lib/track-links'
import TrackReadingLinks from './TrackReadingLinks'
import { activityByTopic, formerActivityHeading } from '../data/article-activities'
import { porcelainLab } from '../data/history-labs'
import ArticleActivityFigure from './ArticleActivityFigure'
import TopicFilmPlayer from './TopicFilmPlayer'
import { topicReadingStats } from '../lib/topic-reading-stats'
import {
  articleReadingLinks,
  articleRouteLabels,
  type TopicEvent,
} from '../lib/topic-reading-presentation'
import { useTopicPosition, type TopicPosition } from '../hooks/use-topic-position'
import type { ArticleMedia, ReadingArticle } from '../types'
import type { TopicRoute } from '../data/topic-routes'
import Sources from './Sources'
import '../topic-routes.css'
import ArticleMapFigure from './ArticleMapFigure'
import ArticleRouteFigure from './ArticleRouteFigure'

function ArticleFigure({ media }: { media: ArticleMedia }) {
  const [failed, setFailed] = useState(false)
  const [enlarged, setEnlarged] = useState(false)
  const [zoomed, setZoomed] = useState(false)
  const [detailFailed, setDetailFailed] = useState(false)
  const canvas = useRef<HTMLDivElement>(null)
  const detail = detailFailed ? undefined : articleImageDetails[media.id]
  const width = detail?.width ?? media.width
  const height = detail?.height ?? media.height
  function inspect(x = 0.5, y = 0.5) {
    setZoomed(!zoomed)
    if (!zoomed)
      requestAnimationFrame(() => {
        const node = canvas.current
        const picture = node?.querySelector('img')
        if (!node || !picture) return
        node.scrollTo(
          x * picture.clientWidth - node.clientWidth / 2,
          y * picture.clientHeight - node.clientHeight / 2,
        )
      })
  }
  const dialogRef = useRef<HTMLDialogElement>(null)
  const previewRef = useRef<HTMLButtonElement>(null)
  const src = /^(https?:|data:|blob:|\/)/.test(media.src)
    ? media.src
    : `${import.meta.env.BASE_URL}${media.src.replace(/^\/+/, '')}`
  const caption = (
    <>
      <span>{media.caption}</span>
      {(media.aiGenerated || media.credit || media.sourceUrl) && (
        <small>
          {media.aiGenerated && <span className="topic-image-kind">AI生成示意图</span>}
          {media.sourceUrl ? (
            <a href={media.sourceUrl} target="_blank" rel="noopener noreferrer">
              {media.credit ?? '图片来源'} ↗
            </a>
          ) : (
            media.credit && <span>{media.credit}</span>
          )}
        </small>
      )}
    </>
  )
  return (
    <figure
      className="topic-article-figure"
      data-medium={
        src.includes('.svg') || src.startsWith('data:image/svg') ? 'diagram' : 'photograph'
      }
      data-article-block={`media-${media.id}`}
    >
      {failed ? (
        <div className="topic-image-fallback" role="status">
          <p>{media.alt}</p>
          <button className="outline-action" onClick={() => setFailed(false)}>
            重新加载图片
          </button>
        </div>
      ) : (
        <button
          ref={previewRef}
          className="topic-image-preview"
          aria-label={`放大查看图片：${media.alt}`}
          aria-haspopup="dialog"
          onClick={() => {
            setZoomed(false)
            setDetailFailed(false)
            setEnlarged(true)
            if (!dialogRef.current?.open) dialogRef.current?.showModal()
          }}
        >
          <img
            src={src}
            alt={media.alt}
            width={media.width}
            height={media.height}
            loading="lazy"
            decoding="async"
            onError={() => setFailed(true)}
          />
          <span>
            <Expand size={14} />
            放大查看图片
          </span>
        </button>
      )}
      <figcaption>{caption}</figcaption>
      <dialog
        ref={dialogRef}
        className="topic-image-dialog"
        aria-label={`图片详情：${media.alt}`}
        onClose={() => {
          setEnlarged(false)
          previewRef.current?.focus({ preventScroll: true })
        }}
        onClick={(event) => {
          if (event.target === dialogRef.current) dialogRef.current.close()
        }}
      >
        <div className="topic-image-dialog-toolbar">
          <button
            type="button"
            className="topic-image-size"
            aria-pressed={zoomed}
            onClick={() => inspect()}
          >
            {zoomed ? <Scan size={16} /> : <ZoomIn size={16} />}
            {zoomed ? '适应窗口' : '查看原尺寸'}
          </button>
          <button
            className="icon-button"
            aria-label="关闭图片，返回文章"
            onClick={() => dialogRef.current?.close()}
          >
            <X size={20} />
          </button>
        </div>
        <div
          className="topic-image-canvas"
          ref={canvas}
          role="region"
          aria-label="图片细节"
          tabIndex={0}
          data-zoomed={zoomed}
        >
          {enlarged && (
            <button
              type="button"
              className="topic-inspect-image"
              aria-label={zoomed ? '缩回整张图片' : '放大画面细部'}
              onClick={(event) => {
                const box = event.currentTarget.getBoundingClientRect()
                if (event.detail === 0) inspect()
                else
                  inspect(
                    (event.clientX - box.left) / box.width,
                    (event.clientY - box.top) / box.height,
                  )
              }}
            >
              <img
                src={detail ? import.meta.env.BASE_URL + detail.src : src}
                alt={media.alt}
                width={width}
                height={height}
                onError={() => setDetailFailed(true)}
                style={zoomed ? { width, height: 'auto' } : undefined}
              />
            </button>
          )}
        </div>
        <div className="topic-image-dialog-caption">{caption}</div>
      </dialog>
    </figure>
  )
}

export default function TopicPanel({
  topic,
  openingPosition,
  routes,
  eventById,
  onEvent,
  progress,
  onResume,
  panelRef,
  onLibrary,
  bookmarked,
  onBookmark,
  onShare,
  onMapOverview,
}: {
  topic: ReadingArticle
  openingPosition?: TopicPosition | null
  routes: Pick<TopicRoute, 'id' | 'name' | 'period'>[]
  eventById: ReadonlyMap<string, TopicEvent>
  onEvent: (eventId: string) => void
  progress?: TopicProgress
  onResume?: () => void
  panelRef: RefObject<HTMLDivElement | null>
  onLibrary: () => void
  bookmarked: boolean
  onBookmark: () => void
  onShare: () => void
  onMapOverview?: () => void
}) {
  const linksByParagraph = articleReadingLinks(topic, eventById)
  const activity = activityByTopic.get(topic.id)
  const [activityState, setActivityState] = useState<{ topicId: string; open: boolean } | null>(
    null,
  )
  const [porcelainLabOpen, setPorcelainLabOpen] = useState(true)
  const activityOpened = activityState?.topicId === topic.id ? activityState.open : true
  const activityMounted = true
  const indexStorageKey = `time-atlas:topic-event-index:v1:${topic.id}`
  const [eventsOpen, setEventsOpen] = useState(() => {
    try {
      return sessionStorage.getItem(indexStorageKey) === 'open'
    } catch {
      return false
    }
  })
  function expandEvents(open: boolean) {
    setEventsOpen(open)
    try {
      sessionStorage.setItem(indexStorageKey, open ? 'open' : 'closed')
    } catch {
      /* Reading works without storage. */
    }
  }
  const [contentsOpen, setContentsOpen] = useState(false)
  const articleRef = useRef<HTMLElement>(null)
  const contentsToggleRef = useRef<HTMLButtonElement>(null)
  useTopicPosition(topic.id, articleRef, panelRef, openingPosition)
  const related = (topic.relatedEventIds ?? []).flatMap((id, step) => {
    const event = eventById.get(id)
    return event ? [{ event, step }] : []
  })
  const hasOverview = !!topic.mapOverview && !!onMapOverview
  const hasSources = !!topic.sources?.length
  const hasProgress = !!topic.guideId && !!progress && related.length > 0
  const resumeStep = progress ? Math.min(related.length - 1, Math.max(0, progress.lastStep)) : 0
  const sections = Object.entries(topic.article.headings ?? {}).map(([index, title]) => ({
    id: `topic-paragraph-${index}`,
    title,
  }))
  const contents = [
    { id: 'topic-start', title: '文章开头' },
    { id: 'topic-film', title: '专题短片' },
    ...(topic.routeIds?.length ? [{ id: 'topic-route-overview', title: '路线总览' }] : []),
    ...sections,
    ...(hasOverview ? [{ id: 'topic-map-overview', title: '地图一览' }] : []),
    ...(related.length ? [{ id: 'topic-events', title: '相关史事' }] : []),
    ...(hasSources ? [{ id: 'topic-sources', title: '参考资料' }] : []),
  ]
  const scrollTo = useCallback(
    (id: string) => {
      const element = articleRef.current?.querySelector<HTMLElement>(`#${id}`)
      if (!element || !panelRef.current) return
      setContentsOpen(false)
      requestAnimationFrame(() => {
        if (!panelRef.current || !element.isConnected) return
        // A reader can already be pressing Space on a control when a fragment finishes opening.
        const focused = document.activeElement
        if (focused !== element && element.contains(focused)) return
        const toggleHeight = contentsToggleRef.current?.getBoundingClientRect().height ?? 0
        panelRef.current.scrollTop +=
          element.getBoundingClientRect().top -
          panelRef.current.getBoundingClientRect().top -
          toggleHeight -
          24
        element.focus({ preventScroll: true })
      })
    },
    [panelRef],
  )
  const openActivity = useCallback(
    (fromFragment = false) => {
      setActivityState({ topicId: topic.id, open: true })
      scrollTo(fromFragment ? 'topic-activity' : 'topic-activity-toggle')
    },
    [topic.id, scrollTo],
  )
  useEffect(() => {
    const followActivityLink = () => {
      if (location.pathname !== articleUrl(topic.id)) return
      if (
        location.hash === '#topic-film' ||
        (topic.id === 'porcelain-world' && location.hash === '#topic-activity')
      ) {
        scrollTo('topic-film')
        return
      }
      if (/^#topic-paragraph-\d+$/.test(location.hash)) {
        scrollTo(location.hash.slice(1))
        return
      }
      if (location.hash !== '#topic-activity') return
      if (activity) openActivity(true)
      else if (formerActivityHeading[topic.id]) scrollTo('topic-activity')
    }
    followActivityLink()
    window.addEventListener('hashchange', followActivityLink)
    return () => window.removeEventListener('hashchange', followActivityLink)
  }, [topic.id, activity, openActivity, scrollTo])
  return (
    <div className="topic-reader-layout" data-link-layout="compact">
      <div className="topic-reader-tools">
        <div className="topic-reader-actions">
          <button onClick={onLibrary}>
            <ArrowLeft size={15} />
            全部专题
          </button>
          <div>
            <button aria-label={bookmarked ? '取消收藏专题' : '收藏专题'} onClick={onBookmark}>
              <Bookmark size={16} fill={bookmarked ? 'currentColor' : 'none'} />
              <span>{bookmarked ? '已收藏' : '收藏'}</span>
            </button>
            <button aria-label="分享专题" onClick={onShare}>
              <Share2 size={16} />
              <span>分享</span>
            </button>
          </div>
        </div>
        <nav className="topic-contents" aria-label="文章目录" data-open={contentsOpen}>
          <button
            ref={contentsToggleRef}
            className="topic-contents-toggle"
            aria-expanded={contentsOpen}
            onClick={() => setContentsOpen((value) => !value)}
          >
            <List size={16} />
            文章目录 <ChevronDown size={13} aria-hidden="true" />
          </button>
          <span className="topic-contents-label">本文目录</span>
          <div className="topic-contents-links">
            {contents.map((section) => (
              <button
                key={section.id}
                onClick={() => {
                  if (section.id === 'topic-events') expandEvents(true)
                  scrollTo(section.id)
                }}
              >
                {section.title}
              </button>
            ))}
          </div>
        </nav>
      </div>
      <article className="topic-introduction" ref={articleRef}>
        <header id="topic-start" tabIndex={-1} data-article-block="start">
          <span className="eyebrow">历史专题 · {topic.subject ?? '历史阅读'}</span>
          <h2>{topic.name}</h2>
          <p className="topic-reader-meta">约 {topicReadingStats(topic).minutes} 分钟阅读</p>
          {topic.question && topic.question !== topic.name && (
            <p className="topic-reader-question">{topic.question}</p>
          )}
          {activity && (
            <button
              type="button"
              className="topic-activity-shortcut"
              onClick={() => openActivity()}
            >
              <CornerRightDown size={16} aria-hidden="true" />
              <span>本文互动</span> {activity.title}
            </button>
          )}
        </header>
        <div className="topic-reader-introduction">
          {(topic.introduction ?? [topic.description]).map((text, index) => (
            <p key={index} data-article-block={`introduction-${index}`}>
              {text}
            </p>
          ))}
        </div>
        <TrackReadingLinks
          label="在地图上接着看"
          links={linksToTracks('article', topic.id, import.meta.env.BASE_URL).filter(
            (link) =>
              !routes.length || link.href !== trackHrefForTopic(topic.id, import.meta.env.BASE_URL),
          )}
        />
        <TopicFilmPlayer key={'film-' + topic.id} topicId={topic.id} />
        {routes.length ? (
          <ArticleRouteFigure
            key={topic.id}
            silkRoad={topic.id === 'silk-road'}
            routes={routes}
            trackHref={trackHrefForTopic(topic.id, import.meta.env.BASE_URL)}
            title={articleRouteLabels[topic.id] ?? '路线与地点总览'}
          />
        ) : null}
        <section className="topic-article" aria-label="专题讲解">
          {topic.article.paragraphs.map((paragraph, index) => (
            <div key={index}>
              {topic.article.headings?.[index] && (
                <h3
                  id={`topic-paragraph-${index}`}
                  tabIndex={-1}
                  data-article-block={`heading-${index}`}
                >
                  {topic.article.headings[index] === formerActivityHeading[topic.id] ? (
                    <span id="topic-activity" tabIndex={-1}>
                      {topic.article.headings[index]}
                    </span>
                  ) : (
                    topic.article.headings[index]
                  )}
                </h3>
              )}
              {activity && topic.article.headings?.[index] === activity.heading && (
                <ArticleActivityFigure
                  key={topic.id}
                  activity={activity}
                  mounted={activityMounted}
                  opened={activityOpened}
                  onToggle={() => setActivityState({ topicId: topic.id, open: !activityOpened })}
                />
              )}
              {topic.id === 'porcelain-world' &&
                topic.article.headings?.[index] === porcelainLab.heading && (
                  <ArticleActivityFigure
                    key="porcelain-lab"
                    sectionId="topic-porcelain-lab"
                    activity={{
                      topicId: porcelainLab.topicId,
                      heading: porcelainLab.heading,
                      title: porcelainLab.title,
                      prompt: porcelainLab.prompt,
                      fallback: porcelainLab.fallback,
                      group: 'lab',
                    }}
                    mounted={true}
                    opened={porcelainLabOpen}
                    onToggle={() => setPorcelainLabOpen((open) => !open)}
                  />
                )}
              <p data-article-block={`paragraph-${index}`}>{paragraph}</p>
              {topic.article.media
                ?.filter((media) => media.afterParagraph === index)
                .map((media) => (
                  <ArticleFigure key={media.id} media={media} />
                ))}
              {topic.article.maps
                ?.filter((map) => map.afterParagraph === index)
                .map((map) => (
                  <ArticleMapFigure
                    key={map.id}
                    silkRoad={topic.id === 'silk-road'}
                    map={map}
                    eventById={eventById}
                  />
                ))}
              {linksByParagraph.has(index) && (
                <aside className="topic-reading-links" aria-label="本节延伸阅读">
                  <span>延伸阅读</span>
                  <ul>
                    {linksByParagraph.get(index)!.map((link) => (
                      <li key={link.eventId}>
                        <button
                          className="topic-event-link"
                          data-event-id={link.eventId}
                          onClick={() => onEvent(link.eventId)}
                        >
                          {link.label}
                        </button>
                      </li>
                    ))}
                  </ul>
                </aside>
              )}
            </div>
          ))}
          {topic.conclusion && (
            <div className="topic-conclusion" data-article-block="conclusion">
              <p>{topic.conclusion}</p>
            </div>
          )}
        </section>
        {!!topic.relatedArticles?.length && (
          <nav className="topic-companions" aria-label="相关专题">
            <span>相关专题</span>
            {topic.relatedArticles.map((other) => (
              <a key={other.id} href={articleUrl(other.id)}>
                {other.name}
                <ArrowRight size={15} />
              </a>
            ))}
          </nav>
        )}
        {hasOverview && (
          <div
            id="topic-map-overview"
            className="topic-article-overview"
            tabIndex={-1}
            data-article-block="overview"
          >
            <button className="outline-action" onClick={onMapOverview}>
              <Compass size={16} />
              查看专题地点
              <ArrowRight size={15} />
            </button>
          </div>
        )}
        {related.length > 0 && (
          <section id="topic-events" className="topic-related-events" tabIndex={-1}>
            {hasProgress && onResume && (
              <div className="topic-event-actions">
                <button className="outline-action" onClick={onResume}>
                  继续第 {resumeStep + 1} 则史事
                  <ArrowRight size={15} />
                </button>
              </div>
            )}
            {hasProgress && (
              <p className="topic-reading-help">
                相关史事已读{' '}
                {
                  progress!.read.filter((step) => related.some((entry) => entry.step === step))
                    .length
                }{' '}
                / {related.length}；已读标记由你手动记录。
              </p>
            )}
            <details
              open={eventsOpen}
              onToggle={(event) => {
                if (event.currentTarget.open !== eventsOpen) expandEvents(event.currentTarget.open)
              }}
            >
              <summary className="topic-events-summary" data-article-block="events">
                相关史事 · {related.length} 则<span>完整索引</span>
              </summary>
              <p className="topic-reading-help">
                继续阅读事件，可以查看相关人物、年代、地点与出处。
                {related.some(({ event }) => event.year > MAX_YEAR) &&
                  `${MAX_YEAR}年后的史事可在时空柱中阅读。`}
              </p>
              <ol className="topic-chapter-list">
                {related.map(({ event, step }) => (
                  <li key={event.id}>
                    <button
                      data-event-id={event.id}
                      data-article-block={`event-${event.id}`}
                      onClick={() => onEvent(event.id)}
                    >
                      <span>{String(step + 1).padStart(2, '0')}</span>
                      <div>
                        <small>
                          {formatEventDate(event)} · {event.location}
                        </small>
                        <strong>
                          {event.title}
                          {hasProgress && progress!.read.includes(step) && (
                            <small className="chapter-read-mark">已读</small>
                          )}
                        </strong>
                      </div>
                      <ArrowRight size={14} />
                    </button>
                  </li>
                ))}
              </ol>
            </details>
          </section>
        )}
        {hasSources && (
          <section id="topic-sources" tabIndex={-1} data-article-block="sources">
            <Sources sources={topic.sources!} title="专题参考资料" initialLimit={8} />
          </section>
        )}
        <button className="outline-action topic-reader-footer" onClick={onLibrary}>
          浏览其他专题
          <ArrowRight size={15} />
        </button>
      </article>
    </div>
  )
}
