import { archiveFilms } from './topic-films-archive'
import { flagshipFilms } from './topic-films-flagship'
import { worldFilms } from './topic-films-world'
import type { TopicFilm } from './topic-film-types'

export const topicFilms: Record<string, TopicFilm> = {
  ...archiveFilms,
  ...flagshipFilms,
  ...worldFilms,
}

export function filmPreview(topicId: string, index: number) {
  return 'images/topic-films/previews/' + topicId + '-' + (index + 1) + '.webp'
}
