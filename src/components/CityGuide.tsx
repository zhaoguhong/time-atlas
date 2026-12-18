import type { HistoryEvent } from '../types'
import { cityGuides, cityMapLabel, cityStopMapUrl } from '../data/city-guides'
import { formatEventDate } from '../lib/history'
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
      <h3 tabIndex={-1}>{guide.title}</h3>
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
                  {cityMapLabel(guide, stop, e.year)}
                </a>
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
