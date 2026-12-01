import type { HistoryEvent } from '../types'
import { cityGuides, cityStopMapUrl } from '../data/city-guides'
import { compactYear, formatEventDate } from '../lib/history'
import { eventUrl } from '../lib/record-url'
import type { Place } from '../lib/exploration'
import ReadingLink from './ReadingLink'

export default function CityGuide({
  place,
  events,
  onEvent,
}: {
  place: Place
  events: HistoryEvent[]
  onEvent: (id: string) => void
}) {
  const guide = cityGuides[place.id]
  if (!guide) return null
  return (
    <section className="city-guide" id="city-guide">
      <h3>{guide.title}</h3>
      <ol>
        {guide.stops.map((stop) => {
          const e = events.find((e) => e.id === stop.eventId)!
          return (
            <li key={e.id}>
              <small>{formatEventDate(e)}</small>
              <h4>{stop.title}</h4>
              <p>{stop.text}</p>
              <div>
                <ReadingLink href={eventUrl(e.id)} onNavigate={() => onEvent(e.id)}>
                  {e.title}
                </ReadingLink>
                <a href={cityStopMapUrl(import.meta.env.BASE_URL, e, place.coordinates)}>
                  {compactYear(e.year)}年开封地图
                </a>
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
