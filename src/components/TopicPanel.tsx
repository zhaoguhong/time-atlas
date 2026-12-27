import QuestionTrail from './QuestionTrail'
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
  List,
  Share2,
} from 'lucide-react'
import { articleImageDetails } from '../data/article-image-details'
import { storyReturn } from '../lib/story-return'
import type { TopicProgress } from '../lib/reading-progress'
import { activityAnchor, articleUrl, type ArticleTarget } from '../lib/article-url'
import { isStory, storyLinks, storyPath } from '../data/topic-stories'
import { linksToTracks, trackHrefForTopic } from '../lib/track-links'
import TrackReadingLinks from './TrackReadingLinks'
import ReadingSupplement from './ReadingSupplement'
import { scrollId } from '../data/relocated-readings'
import { topicExperiments } from '../data/topic-experiments'
import { supplementaryActivities } from '../data/article-activities'
import { activityByTopic, formerActivityHeading } from '../data/article-activities'
import ArticleActivityFigure from './ArticleActivityFigure'
import { hasPlayableMedia, topicFilms } from '../data/topic-films'
import { highlights } from '../data/topic-highlights'
import TopicGallery from './TopicGallery'
import TopicImageDialog from './TopicImageDialog'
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
  const detail = articleImageDetails[media.id]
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
          onClick={() => setEnlarged(true)}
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
      {enlarged && (
        <TopicImageDialog
          src={detail ? import.meta.env.BASE_URL + detail.src : src}
          fallback={src}
          dimensions={detail ?? media}
          alt={media.alt}
          onClose={() => {
            setEnlarged(false)
            previewRef.current?.focus({ preventScroll: true })
          }}
        >
          {caption}
        </TopicImageDialog>
      )}
    </figure>
  )
}

export default function TopicPanel({
  topic,
  openingPosition,
  request,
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
  request?: { target: ArticleTarget }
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
  const film = topicFilms[topic.id]
  const isTang = topic.id === 'tang-turning-point'
  const lead = topic.article.media?.find((media) => media.lead)
  const playable = film && hasPlayableMedia(film)
  const filmBlock =
    film &&
    (playable ? (
      <TopicFilmPlayer key={'film-' + topic.id} topicId={topic.id} />
    ) : (
      <TopicGallery key={'gallery-' + topic.id} topicId={topic.id} />
    ))
  const [activityState, setActivityState] = useState<{ topicId: string; open: boolean } | null>(
    null,
  )
  const activityId = activityAnchor(topic.id)
  const activityOpened = activityState?.topicId === topic.id ? activityState.open : !isTang
  const activityMounted = activityOpened || activityState?.topicId === topic.id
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
  const savePosition = useTopicPosition(topic.id, articleRef, panelRef, openingPosition)
  function openEvent(id: string, anchor?: HTMLElement) {
    savePosition(anchor)
    onEvent(id)
  }
  const related = (topic.relatedEventIds ?? []).flatMap((id, step) => {
    const event = eventById.get(id)
    return event ? [{ event, step }] : []
  })
  const backToStory = storyReturn(topic, history.state?.storyEntry)
  const hasOverview = !!topic.mapOverview && !!onMapOverview
  const hasSources = !!topic.sources?.length
  const hasProgress = !!topic.guideId && !!progress && related.length > 0
  const resumeStep = progress ? Math.min(related.length - 1, Math.max(0, progress.lastStep)) : 0
  const sections = Object.entries(topic.article.headings ?? {}).map(([index, title]) => ({
    id: `topic-paragraph-${index}`,
    start: Number(index),
    title: topic.article.supplements?.includes(Number(index)) ? '选读 · ' + title : title,
  }))
  const contents = [
    { id: 'topic-start', title: '文章开头' },
    ...(film ? [{ id: 'topic-film', title: playable ? '专题短片' : '专题图集' }] : []),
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
      const supplement = element.closest<HTMLDetailsElement>('details.topic-supplement')
      if (supplement) supplement.open = true
      setContentsOpen(false)
      requestAnimationFrame(() => {
        if (!panelRef.current || !element.isConnected) return
        // A reader may already be using a control by this frame. The shortcut
        // targets the toggle, but its sliders and buttons live beside it.
        const focused = document.activeElement
        const region = element.closest('.topic-experiment') ?? element
        if (focused !== element && region.contains(focused)) return
        const inset = parseFloat(getComputedStyle(element).scrollMarginTop) || 0
        panelRef.current.scrollTop +=
          element.getBoundingClientRect().top - panelRef.current.getBoundingClientRect().top - inset
        element.focus({ preventScroll: true })
      })
    },
    [panelRef],
  )
  const openActivity = useCallback(
    (fromFragment = false) => {
      setActivityState({ topicId: topic.id, open: true })
      scrollTo(fromFragment ? activityId : activityId + '-toggle')
    },
    [topic.id, activityId, scrollTo],
  )
  useEffect(() => {
    const followActivityLink = (event?: HashChangeEvent) => {
      const { pathname, hash } = event?.newURL ? new URL(event.newURL) : location
      if (pathname !== articleUrl(topic.id) || location.pathname !== pathname) return
      if (
        hash === '#topic-film' ||
        (topic.id === 'porcelain-world' && hash === '#topic-activity')
      ) {
        scrollTo('topic-film')
        return
      }
      if (/^#topic-paragraph-\d+$/.test(hash)) {
        scrollTo(hash.slice(1))
        return
      }
      if (hash === '#diamond-scroll' || hash === '#sea-clock') {
        scrollTo(hash.slice(1))
        return
      }
      if (hash !== '#' + activityId) return
      if (activity) openActivity(true)
      else if (formerActivityHeading[topic.id]) scrollTo('topic-activity')
    }
    if (request?.target === 'activity' && activity) openActivity(true)
    else if (typeof request?.target === 'number') scrollTo('topic-paragraph-' + request.target)
    else followActivityLink()
    window.addEventListener('hashchange', followActivityLink)
    return () => window.removeEventListener('hashchange', followActivityLink)
  }, [topic.id, activityId, activity, openActivity, scrollTo, request])
  return (
    <div
      className="topic-reader-layout"
      data-link-layout="compact"
      onMouseDown={(event) => {
        if (event.button !== 0 || event.defaultPrevented || !(event.target instanceof Element))
          return
        const control = event.target.closest<HTMLElement>('a[href], button:not(:disabled)')
        if (!control) return
        // In WebKit a mouse down can focus a chapter's tabindex=-1 section
        // instead of a button, bringing the top of a long activity back into
        // view. It can also scroll back to an offscreen heading on blur.
        // Even focus({ preventScroll: true }) can scroll the previous section
        // on blur. Preserve the native click and leave keyboard behavior alone.
        const focused = document.activeElement
        const section = control.closest('.topic-experiment[tabindex="-1"]')
        const frame = panelRef.current?.getBoundingClientRect()
        const box =
          focused?.matches('button, a[href], [tabindex="-1"]') &&
          event.currentTarget.contains(focused)
            ? focused.getBoundingClientRect()
            : null
        if (section || (box && frame && (box.bottom <= frame.top || box.top >= frame.bottom))) {
          event.preventDefault()
        }
      }}
    >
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
          <span className="eyebrow">
            {highlights[topic.id].formats[0]} · {topic.subject ?? '历史阅读'}
          </span>
          <h1>{topic.name}</h1>
          <p className="topic-reader-meta">约 {topicReadingStats(topic).minutes} 分钟阅读</p>
          {topic.question && topic.question !== topic.name && (
            <p className="topic-reader-question">{topic.question}</p>
          )}
          {isStory(topic.id) && (
            <a className="topic-story-link" href={import.meta.env.BASE_URL + storyPath(topic.id)}>
              <img
                src={import.meta.env.BASE_URL + 'images/topic-films/' + storyLinks[topic.id].image}
                alt=""
              />
              <span>
                <small>{storyLinks[topic.id].format}</small>
                {storyLinks[topic.id].action}
              </span>
              <ArrowRight size={19} />
            </a>
          )}
          {activity && !isTang && (
            <button
              type="button"
              className="topic-activity-shortcut"
              onClick={() => openActivity()}
            >
              <CornerRightDown size={16} aria-hidden="true" />
              <span>本文互动</span> {activity.title}
            </button>
          )}
          {topic.id === 'age-of-exploration' && (
            <a
              className="topic-activity-shortcut"
              href={import.meta.env.BASE_URL + topicExperiments.clock.path}
            >
              <CornerRightDown size={16} aria-hidden="true" />
              <span>航海实验</span>船上正午，港口几点？
            </a>
          )}
          {topic.id === 'buddhist-texts-and-networks' && (
            <button
              type="button"
              className="topic-activity-shortcut"
              onClick={() => scrollTo('diamond-scroll')}
            >
              <CornerRightDown size={16} aria-hidden="true" />
              <span>展卷</span>找一找刻本里的译名
            </button>
          )}
        </header>
        {lead && <ArticleFigure key={lead.id} media={lead} />}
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
        {!isTang && filmBlock}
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
          {sections.map(({ id, start }, i) => {
            const index = start
            const next = sections[i + 1]
            const end = next?.start ?? topic.article.paragraphs.length
            const heading = (
              <h2
                id={`topic-paragraph-${index}`}
                tabIndex={-1}
                data-article-block={`heading-${index}`}
              >
                {topic.article.headings?.[index] === formerActivityHeading[topic.id] ? (
                  <span id="topic-activity" tabIndex={-1}>
                    {topic.article.headings?.[index]}
                  </span>
                ) : (
                  topic.article.headings?.[index]
                )}
              </h2>
            )
            const supplement = topic.article.supplements?.includes(index)
            const paragraphs = topic.article.paragraphs.slice(index, end).map((paragraph, n) => {
              const index = start + n
              return (
                <div key={index}>
                  {!supplement && n === 0 && heading}
                  {n === 0 && history.state?.questionStep && <QuestionTrail target={id} />}
                  {backToStory?.paragraph === index && (
                    <a className="topic-story-return" href={backToStory.href}>
                      <ArrowLeft size={15} aria-hidden="true" />
                      <span>
                        返回第{backToStory.scene}幕 · {backToStory.title}
                      </span>
                    </a>
                  )}
                  {activity && topic.article.headings?.[index] === activity.heading && (
                    <ArticleActivityFigure
                      key={topic.id}
                      sectionId={activityId}
                      activity={activity}
                      mounted={activityMounted}
                      opened={activityOpened}
                      onToggle={() =>
                        setActivityState({ topicId: topic.id, open: !activityOpened })
                      }
                    />
                  )}
                  {topic.id === 'buddhist-texts-and-networks' &&
                    topic.article.headings?.[index] ===
                      supplementaryActivities.get(scrollId)?.heading && (
                      <ReadingSupplement id={scrollId} anchor="diamond-scroll" />
                    )}
                  {topic.id === 'age-of-exploration' &&
                    topic.article.headings?.[index] === topicExperiments.clock.heading && (
                      <aside className="topic-clock-link" tabIndex={-1} id="sea-clock">
                        <strong>后来的航海者怎样测经度？</strong>
                        <p>
                          借风出海的船队还得判断自己到了哪里。把时间拨到十八世纪，试试带一只走得准的钟上船。
                        </p>
                        <a href={import.meta.env.BASE_URL + topicExperiments.clock.path}>
                          船上正午，港口几点？ · 试着测经度 ↗
                        </a>
                      </aside>
                    )}
                  <p data-article-block={`paragraph-${index}`}>{paragraph}</p>
                  {topic.article.media
                    ?.filter((media) => !media.lead && media.afterParagraph === index)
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
                  {isTang &&
                    topic.article.maps?.some(
                      (map) => map.afterParagraph === index && map.id === 'shihao-heyang',
                    ) &&
                    filmBlock}
                  {linksByParagraph.has(index) && (
                    <div className="topic-reading-links" role="group" aria-label="本节延伸阅读">
                      <span>延伸阅读</span>
                      <ul>
                        {linksByParagraph.get(index)!.map((link) => (
                          <li key={link.eventId}>
                            <button
                              className="topic-event-link"
                              data-event-id={link.eventId}
                              onClick={() => openEvent(link.eventId)}
                            >
                              {link.label}
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )
            })
            return supplement ? (
              <details className="topic-supplement" key={id}>
                <summary>
                  <span>选读</span>
                  {heading}
                  <ChevronDown aria-hidden="true" size={16} />
                </summary>
                {paragraphs}
              </details>
            ) : (
              paragraphs
            )
          })}
          {topic.conclusion && (
            <div className="topic-conclusion" data-article-block="conclusion">
              <p>{topic.conclusion}</p>
            </div>
          )}
        </section>
        {topic.pairedReading && (
          <nav className="topic-pair" aria-label="两篇连读">
            <span>
              {topic.pairedReading.name} · {topic.pairedReading.next ? '上篇' : '下篇'}
            </span>
            <p>{topic.pairedReading.guide}</p>
            <a
              href={
                articleUrl(topic.pairedReading.id) + '#' + activityAnchor(topic.pairedReading.id)
              }
            >
              {topic.pairedReading.next ? '接着读' : '回看上篇'} · {topic.pairedReading.prompt}
              <ArrowRight size={16} aria-hidden="true" />
            </a>
          </nav>
        )}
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
            <button
              className="outline-action"
              onClick={() => {
                savePosition()
                onMapOverview()
              }}
            >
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
                <button
                  className="outline-action"
                  onClick={() => {
                    savePosition()
                    onResume()
                  }}
                >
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
                      onClick={(click) => openEvent(event.id, click.currentTarget)}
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
