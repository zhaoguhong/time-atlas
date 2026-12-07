import { matchesEvent } from '../lib/search'
import ReadingLink from './ReadingLink'
import { qingRulers, qingRulerSource, qingRulerNote } from '../data/qing-rulers'
import { personUrl, eventUrl } from '../lib/record-url'
import { ArrowRight } from 'lucide-react'
import { useRef } from 'react'
import type { Dynasty, HistoryEvent } from '../types'
import ReadingText from './ReadingText'
import Sources from './Sources'
import { compactYear, MAX_YEAR, MIN_YEAR } from '../lib/history'
export function DynastyIntroduction({ dynasty }: { dynasty: Dynasty }) {
  return (
    <div className="dynasty-introduction">
      <p className="detail-lead">{dynasty.summary}</p>
      <div className="dynasty-facts">
        <span>
          政权档案纪年
          <strong>
            {compactYear(dynasty.from)}—{compactYear(dynasty.to)}
          </strong>
        </span>
        <span>
          都城与中心<strong>{dynasty.capital}</strong>
        </span>
      </div>
      {dynasty.dateNote && <p className="dynasty-date-note">{dynasty.dateNote}</p>}
      {dynasty.context && <p className="dynasty-context">{dynasty.context}</p>}
      {dynasty.sections?.map((section, index) => (
        <section className="dynasty-reading-section" key={index}>
          {section.title && <h3>{section.title}</h3>}
          <ReadingText text={section.text} />
        </section>
      ))}
    </div>
  )
}
export default function DynastyPanel({
  dynasty,
  onPerson,
  onYear,
  events,
  onEvent,
  query,
  onQuery,
  world = false,
}: {
  dynasty: Dynasty
  onPerson: (id: string) => void
  onYear: (year: number) => void
  events: HistoryEvent[]
  onEvent: (id: string) => void
  query: string
  onQuery: (value: string) => void
  world?: boolean
}) {
  const inRange = dynasty.from >= MIN_YEAR && dynasty.from <= MAX_YEAR
  const chronologyRef = useRef<HTMLElement>(null)
  const allEvents = events.filter(
    (event) =>
      (world ? (event.endYear ?? event.year) : event.year) >= dynasty.from &&
      event.year <= dynasty.to,
  )
  const chronology = allEvents.filter((event) => matchesEvent(event, query.trim()))
  return (
    <article className="dynasty-detail">
      <span className="eyebrow">{world ? '世界政权档案' : '朝代与政权档案'}</span>
      <h2>{dynasty.name}</h2>
      {dynasty.id === 'qing' && (
        <section className="dynasty-roster" aria-labelledby="qing-rulers">
          <h3 id="qing-rulers" tabIndex={-1}>
            清朝历代皇帝
          </h3>
          <p>{qingRulerNote}</p>
          <ol>
            {qingRulers.map((ruler, i) => (
              <li key={ruler.id}>
                <ReadingLink href={personUrl(ruler.id)} onNavigate={() => onPerson(ruler.id)}>
                  <small>{i + 1}</small>
                  {ruler.label}
                </ReadingLink>
              </li>
            ))}
          </ol>
          <a className="ruler-source" href={qingRulerSource.url} target="_blank" rel="noreferrer">
            {qingRulerSource.title}
          </a>
        </section>
      )}
      {allEvents.length > 0 && (
        <button
          className="dynasty-jump"
          onClick={() =>
            chronologyRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' })
          }
        >
          浏览这一时期的大事 · {allEvents.length} 件 <ArrowRight size={13} />
        </button>
      )}
      <DynastyIntroduction dynasty={dynasty} />
      {dynasty.to < MIN_YEAR && (
        <p className="dynasty-date-note">
          这一朝代早于本版地图范围（约前2070—1912年）；可阅读档案，暂不绘制这一时期的疆域。
        </p>
      )}
      {inRange && (
        <button className="outline-action" onClick={() => onYear(dynasty.from)}>
          {world
            ? '查看阅读起始年代的地图'
            : dynasty.dateNote && dynasty.from < -841
              ? '查看约定起始年代'
              : '查看建立年份的地图'}
          <ArrowRight size={14} />
        </button>
      )}
      {allEvents.length > 0 && (
        <section ref={chronologyRef} className="dynasty-chronology">
          <h3>
            同时期主要大事 <small>{allEvents.length} 件</small>
          </h3>
          <p className="person-relation-note">
            {world
              ? '列出档案时间范围内的世界历史节点，用于同时代对照，不表示这些事件都发生在这一政权境内。'
              : '覆盖这一政权的存续年份，包含同时并立政权和周边地区的事件；按时间顺序阅读。'}
          </p>
          <input
            className="dynasty-event-filter"
            aria-label="筛选朝代大事"
            placeholder="查找事件、地点或年份"
            value={query}
            onChange={(event) => onQuery(event.target.value)}
          />
          {query && (
            <p className="dynasty-filter-count">
              找到 {chronology.length} 件 <button onClick={() => onQuery('')}>显示全部</button>
            </p>
          )}
          <ol>
            {chronology.map((event) => (
              <li key={event.id}>
                <ReadingLink href={eventUrl(event.id)} onNavigate={() => onEvent(event.id)}>
                  <span>{event.dateLabel ?? compactYear(event.year)}</span>
                  <div>
                    <small>
                      {event.category} · {event.location}
                    </small>
                    <strong>{event.title}</strong>
                  </div>
                  <ArrowRight size={13} />
                </ReadingLink>
              </li>
            ))}
          </ol>
        </section>
      )}
      <Sources sources={dynasty.sources} />
    </article>
  )
}
