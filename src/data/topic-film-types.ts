export interface FilmShot {
  label: string
  caption: string
  image: string
  alt: string
  material?: string
  seconds: number
  focus?: string
  motion?: 'approach' | 'travel' | 'rise' | 'still'
  framing?: 'cover' | 'contain'
  clip?: string
}

export interface TopicFilm {
  title: string
  credit: string
  sourceUrl?: string
  video?: string
  shots: [FilmShot, ...FilmShot[]]
}
