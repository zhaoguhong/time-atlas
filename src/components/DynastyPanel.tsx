import { matchesEvent } from '../lib/search'
import ReadingLink from './ReadingLink'
import { rulerRosters } from '../data/ruler-rosters'
import { personUrl, eventUrl } from '../lib/record-url'
import { ArrowRight } from 'lucide-react'
import { useRef } from 'react'
import type { HistoryEvent } from '../types'
import {
  dynasties,
  worldPolities,
  type PolitySummary,
  type PolityText,
} from '../data/polity-catalog'
import readingUrl from '../data/generated/polity-reading.json?url'
import { createReadingIndex } from '../hooks/use-reading-index'
import ReadingText from './ReadingText'
import Sources from './Sources'
import { compactYear, MAX_YEAR, MIN_YEAR } from '../lib/history'

const usePolityText = createReadingIndex(
  readingUrl,
  (value): value is Record<string, PolityText> => {
    if (!value || typeof value !== 'object') return false
    const records = value as Record<string, PolityText>
    return [...dynasties, ...worldPolities].every(({ id }) => {
      const record = records[id]
      return (
        typeof record?.context === 'string' &&
        Array.isArray(record.sections) &&
        record.sections.length > 0 &&
        record.sections.every((s) => typeof s?.text === 'string' && typeof s.title === 'string')
      )
    })
  },
)

export function DynastyIntroduction({ dynasty }: { dynasty: PolitySummary }) {
  const { index, failed, loading, retry } = usePolityText()
  const text = index?.[dynasty.id]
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
      {loading && (
        <p role="status" data-reading-pending>
          正在加载政权介绍…
        </p>
      )}
      {failed && (
        <p role="alert">
          政权介绍暂时无法加载。
          <button type="button" className="outline-action" onClick={retry}>
            重试加载政权介绍
          </button>
        </p>
      )}
      {text && <p className="dynasty-context">{text.context}</p>}
      {text?.sections?.map((section, index) => (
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
  dynasty: PolitySummary
  onPerson: (id: string) => void
  onYear: (year: number) => void
  events: HistoryEvent[]
  onEvent: (id: string) => void
  query: string
  onQuery: (value: string) => void
  world?: boolean
}) {
  const inRange = dynasty.from >= MIN_YEAR && dynasty.from <= MAX_YEAR
  const roster = !world && rulerRosters[dynasty.id]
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
      {roster && (
        <section className="dynasty-roster" aria-labelledby={dynasty.id + '-rulers'}>
          <details key={dynasty.id} open={dynasty.id === 'qing'}>
            <summary id={dynasty.id + '-rulers'}>{roster.name}历代皇帝</summary>
            <p>{roster.note}</p>
            <ol>
              {roster.entries.map(({ label, id }, i) => (
                <li key={label} id={dynasty.id + '-ruler-' + i} tabIndex={-1}>
                  {id ? (
                    <ReadingLink href={personUrl(id)} onNavigate={() => onPerson(id)}>
                      <small>{i + 1}</small>
                      {label}
                    </ReadingLink>
                  ) : (
                    <span>
                      <small>{i + 1}</small>
                      {label}
                    </span>
                  )}
                </li>
              ))}
            </ol>
            {roster.sources.map((source) => (
              <a
                key={source.url}
                className="ruler-source"
                href={source.url}
                target="_blank"
                rel="noreferrer"
              >
                {source.title}
              </a>
            ))}
          </details>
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
