export type TopicAction =
  | {
      type:
        | 'map'
        | 'pillar'
        | 'tracks'
        | 'topics'
        | 'explore'
        | 'home'
        | 'saved'
        | 'sources'
        | 'overview'
    }
  | { type: 'event'; id: string }
  | { type: 'journey'; id: string }
  | { type: 'resume' }
  | { type: 'search'; query: string }
