import {
  clampYear,
  formatEventDate,
  formatYear,
  MAX_YEAR,
  TERRITORY_MAX_YEAR,
} from '../lib/history'
import type { TopicEvent } from '../lib/topic-reading-presentation'
import type { ArticleMap } from '../types'
import ModernMapNote from './ModernMapNote'

export function inlineMapEvents(
  ids: ArticleMap['eventIds'],
  eventById: ReadonlyMap<string, TopicEvent>,
) {
  return (ids ?? []).flatMap((id) => {
    const event = eventById.get(id)
    return event ? [event] : []
  })
}

// Keep the map's text in the same position before and after the WebGL chunk loads.
export function InlineMapHeading({ figure }: { figure: ArticleMap }) {
  const mapYear = clampYear(figure.year)
  return (
    <header className="topic-inline-map-heading">
      <strong>{figure.title}</strong>
      <span>{formatYear(mapYear)} · 章节地理背景</span>
    </header>
  )
}

export function InlineMapNotes({
  figure,
  events,
  locate,
  selectedEvent,
  emptyYear,
}: {
  figure: ArticleMap
  events: TopicEvent[]
  locate?: (event: TopicEvent) => void
  selectedEvent?: string | null
  emptyYear?: boolean
}) {
  const mapYear = clampYear(figure.year)
  return (
    <>
      {figure.caption && <p className="topic-inline-map-caption">{figure.caption}</p>}
      {figure.year > MAX_YEAR && (
        <p className="topic-inline-map-note">
          本段涉及{formatYear(figure.year)}
          ，地图年份为{MAX_YEAR}年，地点标记供阅读参照。
        </p>
      )}
      {mapYear > TERRITORY_MAX_YEAR && <ModernMapNote year={mapYear} inline />}
      {emptyYear && (
        <p className="topic-inline-map-note">
          这一年暂无可用疆域轮廓，保留已有地点与自然地理参照。
        </p>
      )}
      <p className="topic-inline-map-note">
        空白处表示暂缺合适的疆域资料。河流、湖泊与海岸采用现代地理参照。地点标记不表示精确范围或行程路线。
      </p>
      {!!events.length && (
        <div className="topic-inline-map-places" aria-label="文中地图地点">
          {events.map((item, index) => (
            <button
              key={item.id}
              disabled={!locate}
              onClick={() => locate?.(item)}
              aria-pressed={selectedEvent === item.id}
            >
              <span>{index + 1}</span>
              {item.location}
              <small>{formatEventDate(item)}</small>
            </button>
          ))}
        </div>
      )}
    </>
  )
}
