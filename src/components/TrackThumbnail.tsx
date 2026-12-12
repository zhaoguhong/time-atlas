import type { TopicRoute } from '../data/topic-routes'
import type { TrackCollection } from '../lib/track-atlas'

export function TrackThumbnail({
  collection,
  route,
}: {
  collection: TrackCollection
  route?: TopicRoute
}) {
  const id = route && !route.id.startsWith('life-') ? route.id : collection.id
  return (
    <img
      className="track-thumbnail"
      src={`${import.meta.env.BASE_URL}data/track-previews/${id}.svg`}
      alt=""
      decoding="async"
      loading="lazy"
      width={300}
      height={150}
      style={{ objectFit: 'contain' }}
    />
  )
}
