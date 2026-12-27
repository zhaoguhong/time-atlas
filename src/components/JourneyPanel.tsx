import { lazy, Suspense } from 'react'
const Inquiry = lazy(() => import('./InquiryActivity'))
import { ChevronLeft, ChevronRight, MapPin, Play } from 'lucide-react'
import type { ReactNode } from 'react'
import type { JourneyView, PersonJourney } from '../types'
import { visibleLocationNote } from '../lib/editorial-notes'
import { journeyGap, type journeyEraEvents } from '../lib/journeys'
import { shortMapLabel } from '../lib/map-labels'
import { suShiHuangzhou } from '../lib/track-links'
import { compactYear, formatEventDate, formatYear, toOrdinal } from '../lib/history'
import ReadingText from './ReadingText'
import { SourceCitation } from './Sources'

export default function JourneyPanel({
  journey,
  biography,
  view,
  year,
  onNode,
  onStep,
  onPlay,
  onEvent,
  onOverview,
  context,
  furtherReading,
  relatedTrackReading,
  relatedStopReading,
}: {
  journey: PersonJourney
  biography: string
  view: JourneyView
  year: number
  onNode: (id: string) => void
  onPlay: () => void
  onStep: (offset: number) => void
  onEvent: (id: string) => void
  onOverview: () => void
  context: ReturnType<typeof journeyEraEvents> | null
  furtherReading?: ReactNode
  relatedTrackReading?: ReactNode
  relatedStopReading?: ReactNode
}) {
  const index = view.nodes.findIndex((node) => node.id === view.activeId)
  const active = view.nodes[index]
  const gap = journeyGap(view.nodes, index)
  const places = [...new Set(view.nodes.map((node) => shortMapLabel(node.location)))]
  const placeName = active ? shortMapLabel(active.location) : ''
  const otherVisits = active
    ? view.nodes.filter(
        (node) => node.id !== active.id && shortMapLabel(node.location) === placeName,
      )
    : []
  return (
    <section className="person-journey" aria-label={`${view.name}的生平行迹`}>
      {active && (
        <div className="journey-active-card" aria-live="polite">
          <span className="eyebrow">
            {active.year === year ? '当年收录记录' : `截至${compactYear(year)}年的最近记录`} ·{' '}
            {index + 1}/{view.nodes.length}
          </span>
          <h4>{active.title}</h4>
          <p className="journey-location">
            <MapPin size={13} />
            {active.dateApproximate && '约'}
            {formatYear(active.year)} · {active.kind} · {active.location}
          </p>
          <p>{active.summary}</p>
          {active.id === 'sushi-red-cliff' && (
            <details className="journey-cliff">
              <summary>苏轼游的赤壁，是周瑜作战的地方吗？</summary>
              <p>
                苏轼在黄州游江。说到三国的古战场，他在给范子丰的信里也写下了疑问。把两次泛舟的文字和有关战地的记载分开读。
              </p>
              <Suspense fallback={<p>正在展开两赋…</p>}>
                <Inquiry topicId="chinese-literature-and-performance" />
              </Suspense>
            </details>
          )}
          {active.id === 'sushi-huangzhou' && (
            <button type="button" onClick={() => onNode('sushi-red-cliff')}>
              到东坡赤壁，读两篇《赤壁赋》
            </button>
          )}
          {active.year !== year && (
            <p className="journey-gap">
              这条记录距观察年份 {toOrdinal(year) - toOrdinal(active.year)} 年。
            </p>
          )}
          {gap >= 5 && <p className="journey-gap">本条与上一条记录相隔 {gap} 年。</p>}
          {active.dateNote && <p className="journey-date-note">{active.dateNote}</p>}
          {visibleLocationNote(active.locationNote) && (
            <p className="journey-date-note">{visibleLocationNote(active.locationNote)}</p>
          )}
          {active.sources.map((source) => (
            <SourceCitation className="journey-citation" key={source.url} source={source} />
          ))}
          {relatedStopReading}
          <div className="journey-step-controls">
            <button onClick={() => onStep(-1)} disabled={index <= 0}>
              <ChevronLeft size={14} />
              上一站
            </button>
            <button onClick={() => onStep(1)} disabled={index >= view.nodes.length - 1}>
              下一站
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
      <h3>
        有据可查的生平行迹 <small>{view.nodes.length} 条</small>
      </h3>
      <p className="journey-summary">
        {view.overview ? (
          `${formatYear(view.nodes[0].year)}至${formatYear(view.nodes.at(-1)!.year)}，共收录${places.length}处地点。点地图上的地点，或在下方时间轴选年。`
        ) : (
          <button className="journey-overview-action" onClick={onOverview}>
            <ChevronLeft size={14} />
            返回地点全览
          </button>
        )}
      </p>
      <div className="journey-selectors">
        <label>
          地点
          <select
            aria-label="选择行迹地点"
            value={placeName}
            onChange={(event) => {
              const node = view.nodes.find(
                (item) => shortMapLabel(item.location) === event.target.value,
              )
              if (node) onNode(node.id)
            }}
          >
            <option value="" disabled>
              选择地点
            </option>
            {places.map((place) => (
              <option key={place} value={place}>
                {place}
              </option>
            ))}
          </select>
        </label>
      </div>
      {journey.stages && (
        <nav className="journey-stages" aria-label="行迹分段">
          {journey.stages.map(({ title, firstNode }, i) => {
            const start = view.nodes.findIndex((node) => node.id === firstNode)
            const next = journey.stages?.[i + 1]?.firstNode
            const end = next ? view.nodes.findIndex((node) => node.id === next) : view.nodes.length
            return (
              <button
                key={firstNode}
                aria-current={index >= start && index < end ? 'step' : undefined}
                onClick={() => onNode(firstNode)}
              >
                {title}
                <small>
                  {compactYear(view.nodes[start].year)}—{compactYear(view.nodes[end - 1].year)}年
                </small>
              </button>
            )
          })}
        </nav>
      )}
      {view.overview && (
        <div className="journey-start">
          <button onClick={onPlay}>
            <Play size={15} fill="currentColor" />
            开始旅程
          </button>
          <button className="journey-overview-action" onClick={() => onNode(view.nodes[0].id)}>
            从第一站开始 <ChevronRight size={14} />
          </button>
        </div>
      )}
      {view.personId === 'sushi' &&
        (view.overview || suShiHuangzhou.stops.includes(active?.id)) && (
          <details
            className="journey-guide"
            open={!!active}
            key={view.overview ? 'overview' : 'stop'}
          >
            <summary>{suShiHuangzhou.title}</summary>
            <ol>
              {suShiHuangzhou.stops.map((id) => {
                const node = view.nodes.find((item) => item.id === id)
                return (
                  node && (
                    <li key={id}>
                      <button
                        aria-current={id === active?.id ? 'step' : undefined}
                        onClick={() => onNode(id)}
                      >
                        <small>{compactYear(node.year)}年</small> {node.title}
                      </button>
                    </li>
                  )
                )
              })}
            </ol>
          </details>
        )}
      {otherVisits.length > 0 && (
        <section className="journey-other-visits" aria-label={`${placeName}的其他记录`}>
          <h4>{placeName}的其他记录</h4>
          {otherVisits.map((node) => (
            <button key={node.id} onClick={() => onNode(node.id)}>
              <span>
                {formatYear(node.year)} · {node.title}
              </span>
              <ChevronRight size={14} />
            </button>
          ))}
        </section>
      )}
      {context && (
        <section className="journey-era-events" aria-label="同时代史事">
          {context.map((group) => (
            <div key={group.title}>
              <h4>{group.title}</h4>
              {group.events.map((event) => (
                <button key={event.id} onClick={() => onEvent(event.id)}>
                  <span>
                    <small>
                      {formatEventDate(event)} · {event.location}
                    </small>
                    {event.title}
                  </span>
                  <ChevronRight size={14} />
                </button>
              ))}
            </div>
          ))}
          {!context.length && <p>这段时间暂未收录可对照的史事。</p>}
        </section>
      )}
      <p className="journey-reading-note">
        地图标出有史料记载的活动地点。虚线按记录先后连起各站，省略中间行程。
      </p>
      {relatedTrackReading}
      {furtherReading}
      <details className="journey-biography">
        <summary>人物简介与行迹说明</summary>
        <ReadingText className="detail-lead" text={biography} />
        <p className="journey-introduction">{journey.introduction}</p>
      </details>
      <ol className="journey-node-list">
        {view.nodes.map((node, i) => (
          <li key={node.id}>
            <button
              className={`${i === index ? 'active' : ''} ${!view.overview && i > index ? 'later' : ''}`}
              aria-current={i === index ? 'step' : undefined}
              onClick={() => onNode(node.id)}
            >
              <span className="journey-order">{i + 1}</span>
              <span>
                <small>
                  {compactYear(node.year)}年 · {node.kind}
                </small>
                <strong>{node.title}</strong>
                <small>{node.location}</small>
              </span>
              <ChevronRight size={13} />
            </button>
          </li>
        ))}
      </ol>
    </section>
  )
}
