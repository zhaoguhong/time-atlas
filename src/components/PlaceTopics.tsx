import { placeTopicHref, placeTopics } from '../data/place-topics'
import '../place-topics.css'

export default function PlaceTopics({ placeId, base }: { placeId: string; base: string }) {
  const links = placeTopics.get(placeId)
  if (!links?.length) return null
  return (
    <nav className="place-topics" aria-label="相关专题">
      <strong>相关专题</strong>
      <div>
        {links.map((link) => (
          <a key={link.label} href={placeTopicHref(link, base)}>
            {link.label}
          </a>
        ))}
      </div>
    </nav>
  )
}
