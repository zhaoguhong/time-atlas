import { pairedReading } from '../data/person-pairs'
import { useReadingCatalog } from '../data/catalog-context'
import { eventUrl, personUrl } from '../lib/record-url'
import ReadingLink from './ReadingLink'

export default function PersonPair({
  id,
  onPerson,
  onEvent,
}: {
  id: string
  onPerson: (id: string) => void
  onEvent: (id: string) => void
}) {
  const { personById, eventById } = useReadingCatalog()
  const pair = pairedReading(id)
  if (!pair) return null
  const other = personById.get(pair.personId)!
  const event = pair.eventId ? eventById.get(pair.eventId) : null
  return (
    <section className="person-pair" aria-label="人物对读">
      <h3>人物对读</h3>
      <p>{pair.question}</p>
      <div>
        <ReadingLink href={personUrl(other.id)} onNavigate={() => onPerson(other.id)}>
          读{other.name}的档案
        </ReadingLink>
        {event && (
          <ReadingLink href={eventUrl(event.id)} onNavigate={() => onEvent(event.id)}>
            {event.title}
          </ReadingLink>
        )}
      </div>
    </section>
  )
}
