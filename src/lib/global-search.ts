import type { ReadingCatalog } from '../data/expand-catalog'
import { dynasties } from '../data/dynasties'
import { worldPolities } from '../data/world-polities'
import { readingArticles } from '../data/article-runtime'
import { eventRegion } from './time-pillar'
import { placeBySearchName, placeNames } from './search-places'
import { formatYear, formatEventDate, compactYear } from './history'
import { matchesFields, normalizeSearchText, prepareQuery } from './search-text'
import { eventSearchMatch, personSearchRank } from './search'
import { civilYear, searchYears } from './year-search'
import { personSlug } from './record-url'
import { createSearchActions, trackSearchResults } from './search-actions'
import { topicMatchesQuery } from './topic-directory'

const governments = [...dynasties, ...worldPolities].map((record) => ({
  record,
  names: [record.name, ...record.aliases].map(normalizeSearchText),
}))

function eventResult(event: ReadingCatalog['events'][number], rank: number, reason?: string) {
  return {
    type: 'event' as const,
    id: event.id,
    title: event.title,
    sub: `${formatEventDate(event)} · ${event.location}`,
    rank,
    reason,
  }
}

function indexSpellings(people: ReadingCatalog['people']) {
  // Person URLs already contain the romanized name. Collision suffixes identify
  // records and are not part of a person's spelling.
  const romanized = new Map<string, Set<string>>()
  for (const person of people) {
    if (!/^\p{Script=Han}+$/u.test(person.name)) continue
    const syllables = personSlug(person.id).split('-').slice(0, Array.from(person.name).length)
    for (const spelling of [syllables.join(''), syllables.map((s) => s[0]).join('')]) {
      const ids = romanized.get(spelling) ?? new Set<string>()
      ids.add(person.id)
      romanized.set(spelling, ids)
    }
  }
  return romanized
}

export function createGlobalSearch({ events, people, personById }: ReadingCatalog) {
  const { searchActions, suggestedSearchActions } = createSearchActions(personById)
  let romanized: ReturnType<typeof indexSpellings> | undefined

  return (query: string) => {
    const prepared = prepareQuery(query)
    const { text } = prepared
    if (!text) return suggestedSearchActions

    const dates = searchYears(text)
    const years = dates.map((date) => ({
      type: 'year' as const,
      id: String(date.year),
      title: `前往${formatYear(date.year)}`,
      sub: date.reign ?? '切换观察年份',
      rank: -1,
    }))
    // A signed year is never a substring filter. In particular, 221 must not
    // return -221, and 0 must not find every year ending in zero.
    if (civilYear(text) !== undefined) {
      if (!dates.length) return []
      return [
        ...years,
        ...events
          .filter((event) => event.year === dates[0].year)
          .map((event) => eventResult(event, 1)),
      ]
    }

    // In a qualified search the year narrows the candidate events; it is not a
    // separate instruction to leave the current view and jump to that year.
    if (!dates.length && prepared.terms.length > 1) {
      const terms = [...prepared.terms]
      for (let i = 0; i < terms.length; i++) {
        if (/^(?:公元|前|公元前|-)$/.test(terms[i]) && /^\d+年?$/.test(terms[i + 1]))
          terms.splice(i, 2, terms[i] + terms[i + 1])
        const term = terms[i]
        const candidates = searchYears(term)
        if (!candidates.length && civilYear(term) === undefined) continue
        terms.splice(i, terms[i + 1] === '年' ? 2 : 1)
        const context = prepareQuery(terms.join(' '))
        return events
          .flatMap((event) => {
            const date = candidates.find((candidate) => candidate.year === event.year)
            if (!date) return []
            const match = eventSearchMatch(event, context, personById, placeBySearchName)
            return match ? [eventResult(event, match.rank, match.reason ?? date.reign)] : []
          })
          .sort((a, b) => a.rank - b.rank)
      }
    }

    // Fold tone marks, spaces and syllable separators only for an exact spelling.
    // Keep the original query for names with punctuation or non-Latin scripts.
    const spelling = text.normalize('NFD').replace(/[\p{M}'’\-]/gu, '')
    const bySpelling = /^[a-z]{2,}$/.test(spelling)
      ? (romanized ??= indexSpellings(people)).get(spelling)
      : undefined
    const lookup = bySpelling ? { text: spelling, terms: [spelling] } : prepared
    const dated = new Map(dates.map((date) => [date.year, date]))
    // A dynasty qualified by another term scopes Chinese records to its dated span.
    const dynasty =
      lookup.terms.length > 1
        ? dynasties.find((d) => lookup.terms.includes(normalizeSearchText(d.name)))
        : undefined
    const qualified =
      dynasty &&
      prepareQuery(
        lookup.terms.filter((term) => term !== normalizeSearchText(dynasty.name)).join(' '),
      )

    const results = [...years, ...searchActions(lookup.text), ...trackSearchResults(lookup)]
    const eventResults = []
    for (const event of events) {
      const date = dated.get(event.year)
      const match = date
        ? { rank: 1, reason: date.reign }
        : (eventSearchMatch(event, lookup, personById, placeBySearchName) ??
          (dynasty &&
          qualified?.text &&
          eventRegion(event) === 'china' &&
          event.year >= dynasty.from &&
          event.year <= dynasty.to
            ? eventSearchMatch(event, qualified, personById, placeBySearchName)
            : undefined))
      if (match) eventResults.push(eventResult(event, match.rank, match.reason))
    }
    const peopleResults = []
    for (const person of people) {
      const rank = bySpelling?.has(person.id) ? 0 : personSearchRank(person, lookup)
      if (rank !== undefined)
        peopleResults.push({
          type: 'person' as const,
          id: person.id,
          title: person.name,
          sub: person.role,
          rank,
        })
    }
    return [
      ...eventResults,
      ...peopleResults,
      ...governments
        .filter(({ names }) => matchesFields(names, lookup))
        .map(({ record, names }) => ({
          type: 'dynasty' as const,
          id: record.id,
          title: record.name,
          sub: `${compactYear(record.from)}—${compactYear(record.to)} · ${record.capital}`,
          rank: names.includes(lookup.text) ? 0 : 1,
        })),
      ...placeNames
        .filter(({ names }) => matchesFields(names, lookup))
        .map(({ record, names }) => ({
          type: 'place' as const,
          id: record.id,
          title: record.name,
          sub: record.modern,
          rank:
            placeBySearchName.get(lookup.text) === record
              ? -0.5
              : names.includes(lookup.text)
                ? 0
                : 2,
        })),
      ...readingArticles
        .filter((topic) => topicMatchesQuery(topic, lookup))
        .map((topic) => {
          const title = normalizeSearchText(topic.name)
          return {
            type: 'topic' as const,
            id: topic.id,
            title: topic.name,
            sub: `${topic.subject ?? '历史专题'} · 文章`,
            rank: title === lookup.text ? 0 : title.includes(lookup.text) ? 1 : 5,
          }
        }),
      ...results,
    ].sort((a, b) => a.rank - b.rank)
  }
}

export type GlobalSearchResult = ReturnType<ReturnType<typeof createGlobalSearch>>[number]
