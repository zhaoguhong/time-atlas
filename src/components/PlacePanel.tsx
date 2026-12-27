import PlaceTopics from './PlaceTopics'
import CityGuide from './CityGuide'
import ReadingLink from './ReadingLink'
import { eventUrl, personUrl } from '../lib/record-url'
import { placeReading } from '../data/place-reading'
import { cityGuides } from '../data/city-guides'
import { trackHrefForPerson } from '../lib/track-links'
import { MapPin, ArrowRight } from 'lucide-react'
import type { HistoryEvent, Person, PersonJourney } from '../types'
import { eventAtPlace, namesPlace, type Place } from '../lib/exploration'
import { visibleLocationNote } from '../lib/editorial-notes'
import { compactYear, formatEventDate, periodAt } from '../lib/history'
import EventSources from './EventSources'
import { SourceCitation } from './Sources'

export default function PlacePanel({
  place,
  events,
  people,
  journeys,
  onEvent,
  onPerson,
  onLocate,
  period,
  onPeriod,
}: {
  place: Place
  events: HistoryEvent[]
  people: Map<string, Person>
  journeys: PersonJourney[]
  onEvent: (id: string) => void
  onPerson: (id: string) => void
  onLocate: () => void
  period: string
  onPeriod: (value: string) => void
}) {
  const introduction = placeReading[place.id]
  const related = events.filter((event) => eventAtPlace(event, place))
  const periods = [
    ...new Map(
      related.map((event) => {
        const p = periodAt(event.year)
        return [p.id, p]
      }),
    ).values(),
  ]
  const visible = related.filter((event) => period === 'all' || periodAt(event.year).id === period)
  const peopleIds = [...new Set(visible.flatMap((event) => event.people))]
  const visits = journeys.flatMap((journey) =>
    journey.nodes
      .filter((node) => namesPlace(node.location, place))
      .map((node) => ({ person: people.get(journey.personId)!, node })),
  )
  const sources = [
    ...(introduction?.sources ?? []),
    ...visits.flatMap((visit) => visit.node.sources),
  ]
  function jumpTo(selector: string) {
    const heading = document.querySelector<HTMLElement>('.place-detail ' + selector)
    heading?.focus({ preventScroll: true })
    heading?.scrollIntoView({ block: 'start' })
  }
  return (
    <article className="place-detail">
      <span className="eyebrow">地点档案 · 本版收录的历史线索</span>
      <h2>{place.name}</h2>
      <p className="detail-location">
        <MapPin size={14} />
        {place.modern}
      </p>
      {(cityGuides[place.id] || visits.length > 0) && (
        <nav className="place-sections" aria-label="跳到地点档案章节">
          {cityGuides[place.id] && (
            <button onClick={() => jumpTo('.city-guide h3')}>城市导读</button>
          )}
          {related.length > 0 && (
            <button onClick={() => jumpTo('.archive-heading h3')}>相关事件 {related.length}</button>
          )}
          {visits.length > 0 && (
            <button onClick={() => jumpTo('#place-visits')}>人物行迹 {visits.length}</button>
          )}
        </nav>
      )}
      {introduction && <p className="detail-lead">{introduction.text}</p>}
      <p className="person-relation-note">
        不同年代的城址与行政范围有所变化，地图坐标为区域参照。以下汇集本版收录的事件与独立核对的行迹。
      </p>
      <button className="outline-action" onClick={onLocate}>
        在地图上查看此地
        <ArrowRight size={15} />
      </button>
      <PlaceTopics placeId={place.id} base={import.meta.env.BASE_URL} />
      <CityGuide place={place} events={events} onEvent={onEvent} />
      <details className="place-names">
        <summary>本版地图中的地名标签</summary>
        <p>以下为本版地图标注的常用历史称谓与起止时期，便于按年代对照阅读。</p>
        {place.labels.map((label) => (
          <p key={label.id}>
            <strong>{label.name}</strong> · {compactYear(label.from)}—{compactYear(label.to)}年
          </p>
        ))}
      </details>
      <div className="archive-heading">
        <h3 tabIndex={-1}>相关事件 · {visible.length}</h3>
        <select aria-label="地点档案时期" value={period} onChange={(e) => onPeriod(e.target.value)}>
          <option value="all">历代记录</option>
          {periods.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>
      {!visible.length && <p>此处暂未收录可关联的史事记录，可点击其他年份或周边地点继续探索。</p>}
      <div className="archive-event-list">
        {visible.map((event) => (
          <ReadingLink
            href={eventUrl(event.id)}
            key={event.id}
            onNavigate={() => onEvent(event.id)}
          >
            <small>
              {formatEventDate(event)} · {event.category}
            </small>
            <strong>{event.title}</strong>
            <span>{event.summary}</span>
            <small>{event.location}</small>
          </ReadingLink>
        ))}
      </div>
      {!!peopleIds.length && (
        <>
          <h3>事件中的关联人物</h3>
          <p className="person-relation-note">事件参与、决策等关系不证明本人曾到此地。</p>
          <div className="place-people">
            {peopleIds.map((id) => (
              <ReadingLink href={personUrl(id)} key={id} onNavigate={() => onPerson(id)}>
                {people.get(id)?.name}
              </ReadingLink>
            ))}
          </div>
        </>
      )}
      <h3 id="place-visits" tabIndex={-1}>
        独立核对的行迹记录 · {visits.length}
      </h3>
      {!visits.length ? (
        <p>本版尚无匹配的已核对行迹，不从关联事件推断到访。</p>
      ) : (
        <div className="place-visits">
          {visits.map(({ person, node }) => (
            <div key={`${person.id}:${node.id}`}>
              <ReadingLink href={personUrl(person.id)} onNavigate={() => onPerson(person.id)}>
                {person.name}
              </ReadingLink>
              <strong>
                {node.dateApproximate && '约'}
                {compactYear(node.year)}年 · {node.kind} · {node.location}
              </strong>
              {node.dateNote && <small>{node.dateNote}</small>}
              <p>{node.summary}</p>
              <a
                className="place-visit-map"
                href={trackHrefForPerson(person.id, import.meta.env.BASE_URL, node.id)}
              >
                在地图上看{person.name}这一站 <ArrowRight size={14} aria-hidden="true" />
              </a>
              {visibleLocationNote(node.locationNote) && (
                <small>{visibleLocationNote(node.locationNote)}</small>
              )}
              {node.sources.map((source) => (
                <SourceCitation key={source.url} source={source} />
              ))}
            </div>
          ))}
        </div>
      )}
      <EventSources
        group={`place-${place.id}`}
        eventIds={related.map((event) => event.id)}
        sources={sources}
        title="地点介绍与历史线索的来源"
        initialLimit={8}
      />
    </article>
  )
}
