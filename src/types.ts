import type { Feature, MultiPolygon, Polygon } from 'geojson'

export type Category = '战争' | '政治' | '文化' | '交流' | '社会'
export type EventScope = 'year' | 'nearby' | 'period'
export interface Source {
  title: string
  url: string
  note?: string
}
export interface Period {
  id: string
  name: string
  short: string
  from: number
  to: number
  focus: number
  color: string
  summary: string
  subtitle: string
}
export interface HistoryEvent {
  id: string
  year: number
  endYear?: number
  dateLabel?: string
  title: string
  category: Category
  aliases?: string[]
  location: string
  coordinates: [number, number]
  /** Explicit reading-place links. An empty list deliberately excludes name-based matches. */
  placeIds?: string[]
  summary: string
  background: string
  impact: string
  people: string[]
  sources: Source[]
  importance: number
  locationNote?: string
  dateNote?: string
  peopleNotes?: Record<string, string>
  /** Checked references for a role note, keyed by person. Full record only. */
  roleSources?: Record<string, Source[]>
  details?: string[]
  /** Event-specific prose; untitled sections keep a continuous narrative. */
  narrative?: {
    sections: { title?: string; paragraphs: string[] }[]
    note?: string
  }
  /** Curated reading geography, not inferred from modern borders or marker coordinates. */
  region?: HistoryRegion
  themes?: string[]
  relatedEvents?: { id: string; label: string; note: string }[]
}
export type HistoryRegion =
  | 'china'
  | 'europe'
  | 'west-asia'
  | 'central-asia'
  | 'south-asia'
  | 'east-asia'
  | 'southeast-asia'
  | 'africa'
  | 'americas'
  | 'oceania'
export interface Person {
  id: string
  name: string
  courtesy?: string
  birth: number | null
  death: number | null
  /** Competing chronologies. The primary pair remains the timeline reference. */
  lifeDateNote?: string
  role: string
  color: string
  summary: string
  biography: string
  sources: Source[]
  /** Same references as on the event, keyed by event. Full record only. */
  roleSources?: Record<string, Source[]>
  aliases?: string[]
  era?: string
  recordKind?: 'catalog' | 'curated'
  wikidata?: string
  revision?: number | null
}
export interface JourneyNode {
  /** Starts a separate documented journey after a gap in the itinerary. */
  breakBefore?: boolean
  id: string
  year: number
  /** Order within the same year comes from the cited chronology, never spatial sorting. */
  title: string
  location: string
  coordinates: [number, number]
  kind: '出生' | '任职' | '居住' | '到访' | '出行' | '逝世'
  summary: string
  sources: Source[]
  dateNote?: string
  dateApproximate?: boolean
  locationNote: string
}
export interface PersonJourney {
  personId: string
  introduction: string
  stages?: { title: string; firstNode: string }[]
  nodes: JourneyNode[]
}
export interface JourneyView {
  overview?: boolean
  personId: string
  name: string
  nodes: JourneyNode[]
  activeId: string | null
  showFuture: boolean
}
export interface Dynasty {
  id: string
  name: string
  aliases: string[]
  mapNames: string[]
  from: number
  to: number
  capital: string
  summary: string
  context: string
  sources: Source[]
  dateNote?: string
  sections?: { title: string; text: string }[]
}
export interface City {
  id: string
  name: string
  modern: string
  coordinates: [number, number]
  from: number
  to: number
  capitals: [number, number][]
}
export interface Tour {
  id: string
  name: string
  subtitle: string
  description: string
  color: string
  icon: 'route' | 'swords'
  steps: string[]
  question?: string
  introduction?: string[]
  conclusion?: string
  subject?: string
  routeIds?: string[]
  article?: {
    paragraphs: string[]
    headings?: Record<number, string>
    eventIds: string[]
    mapStops?: { afterParagraph: number; eventId: string; label: string }[]
  }
  /** The workspace index keeps membership while chapter text is loaded separately. */
  hasChapters?: boolean
  chapters?: { eventId: string; explanation: string; mapReading: string }[]
  sources?: Source[]
}
export interface ArticleMedia {
  lead?: boolean
  id: string
  afterParagraph: number
  src: string
  alt: string
  caption: string
  credit?: string
  sourceUrl?: string
  aiGenerated?: boolean
  width?: number
  height?: number
}
export interface ArticleMap {
  bounds?: [[number, number], [number, number]]
  id: string
  afterParagraph: number
  title: string
  year: number
  center: [number, number]
  zoom?: number
  eventIds?: string[]
  routeIds?: string[]
  places?: { name: string; coordinates: [number, number] }[]
  caption?: string
  sources?: Source[]
}
/** An independent essay; events and geographic exploration are optional. */
export interface ReadingArticle extends Omit<Tour, 'steps' | 'chapters' | 'article'> {
  cover?: Omit<ArticleMedia, 'afterParagraph'>
  directorySection?: { question: string; paragraph: number }
  legacyIds?: string[]
  searchTerms?: string[]
  storyTerms?: string[]
  storyScenes?: { title: string; stamp: string; keywords?: string[] }[]
  searchSections?: {
    paragraph: number
    title: string
    keywords?: string[]
    events?: string[]
    supplement?: boolean
  }[]
  guideId?: string
  relatedEventIds?: string[]
  pairedReading?: { name: string; guide: string; id: string; prompt: string; next: boolean }
  relatedArticles?: { id: string; name: string }[]
  mapOverview?: boolean
  article: {
    paragraphs: string[]
    headings?: Record<number, string>
    supplements?: number[]
    mapStops?: { afterParagraph: number; eventId: string; label: string }[]
    media?: ArticleMedia[]
    maps?: ArticleMap[]
  }
}
export interface PeriodProfile {
  focusReason: string
  question: string
  context: string
  chronologyNote: string
  polities: string[]
  people: string[]
  steps: string[]
}
export interface PolityProperties {
  id: string
  name: string
  nameZh: string
  nameSource?: string | null
  from: number
  to: number
  color: string
  label: [number, number]
  area: number
  source: string
  wikidata: string
  wikipedia: string
  displayNote?: string
}
export type PolityFeature = Feature<Polygon | MultiPolygon, PolityProperties>
export type Selection = { type: 'event' | 'person' | 'polity' | 'dynasty' | 'place'; id: string }
export type PanelMode =
  'events' | 'people' | 'dynasties' | 'places' | 'tours' | 'saved' | 'overview' | 'comparison'
export type MapBounds = [number, number, number, number]
export interface ExplorationFilter {
  place: string
  range: [number, number] | null
  bounds: MapBounds | null
}
export interface Preferences {
  compactTimeline?: boolean
  year: number
  cities: boolean
  events: boolean
  bookmarks: string[]
  scope: EventScope
}
