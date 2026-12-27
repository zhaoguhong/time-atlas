import type { ArticleMap, ArticleMedia, Source, Tour } from '../../types'

export interface EssaySection {
  directoryQuestion?: string
  /** Names or concepts worth finding here even when the heading omits them. */
  keywords?: string[]
  /** Optional context remains addressable at its existing chapter anchor. */
  supplement?: boolean
  title: string
  paragraphs: string[]
  eventLinks?: { eventId: string; label: string }[]
  map?: Omit<ArticleMap, 'afterParagraph'>
  media?: Omit<ArticleMedia, 'afterParagraph'>[]
}

/** Authored long-form text. Legacy guides supply compatible event and route metadata. */
export interface ArticleEssay {
  name: string
  question?: string
  description: string
  subject?: string
  color?: string
  icon?: 'route' | 'swords'
  /** Explicit links for new essays, independent of any legacy tour. */
  eventIds?: string[]
  /** Restrict the visible guide to this essay’s selection while retaining old memberships. */
  focusedGuide?: boolean
  /** Optional context and map notes for events read from this article. */
  chapters?: Tour['chapters']
  introduction: string[]
  sections: EssaySection[]
  conclusion?: string
  sources?: Source[]
}
