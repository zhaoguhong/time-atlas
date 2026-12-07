import type { ReadingCatalog } from '../data/expand-catalog'
import { dynasties } from '../data/dynasties'
import { worldPolities } from '../data/world-polities'
import { readingArticles } from '../data/article-runtime'
import { eventRegion } from './time-pillar'
import { places } from './exploration'
import { matchesPerson } from './journeys'
import { formatYear, formatEventDate, compactYear } from './history'
import { matchesFields, normalizeSearchText, prepareQuery } from './search-text'
import { eventSearchMatch } from './search'
import { searchYears } from './year-search'
import { personSlug } from './record-url'
import { createSearchActions } from './search-actions'
import { topicMatchesQuery } from './topic-directory'

export function createGlobalSearch({ events, people, personById }: ReadingCatalog) {
  const { searchActions, suggestedSearchActions } = createSearchActions(personById)
  // Person URLs already contain the romanized name. Collision suffixes identify
  // records and are not part of a person's spelling.
  const romanized = new Map(
    people.flatMap((person) => {
      if (!/^\p{Script=Han}+$/u.test(person.name)) return []
      const syllables = personSlug(person.id).split('-').slice(0, Array.from(person.name).length)
      return [[person.id, [syllables.join(''), syllables.map((s) => s[0]).join('')]] as const]
    }),
  )
  return (query: string) => {
    const prepared = prepareQuery(query)
    const { text } = prepared
    const exact = (names: string[]) => names.some((name) => normalizeSearchText(name) === text)
    const namesMatch = (names: string[]) =>
      names.some((name) => normalizeSearchText(name).includes(text))
    if (!text) return suggestedSearchActions
    const bySpelling = (id: string) =>
      /^[a-z]{2,}$/.test(text) && romanized.get(id)?.some((name) => name === text)
    const dates = searchYears(query)
    const dated = new Map(dates.map((date) => [date.year, date]))
    // A dynasty qualified by another term scopes Chinese records to its dated span.
    const dynasty =
      prepared.terms.length > 1
        ? dynasties.find((d) => prepared.terms.includes(normalizeSearchText(d.name)))
        : undefined
    const otherTerms = prepared.terms.filter(
      (term) => !dynasty || term !== normalizeSearchText(dynasty.name),
    )
    const qualified = prepareQuery(otherTerms.join(' '))
    return [
      ...events.flatMap((event) => {
        const date = dated.get(event.year)
        const match = date
          ? { rank: 1, reason: date.reign }
          : (eventSearchMatch(event, prepared, personById) ??
            (dynasty &&
            otherTerms.length > 0 &&
            eventRegion(event) === 'china' &&
            event.year >= dynasty.from &&
            event.year <= dynasty.to
              ? eventSearchMatch(event, qualified, personById)
              : undefined))
        return match
          ? [
              {
                type: 'event' as const,
                id: event.id,
                title: event.title,
                sub: `${formatEventDate(event)} · ${event.location}`,
                rank: match.rank,
                reason: match.reason,
              },
            ]
          : []
      }),
      ...people
        .filter((person) => matchesPerson(person, prepared) || bySpelling(person.id))
        .map((person) => ({
          type: 'person' as const,
          id: person.id,
          title: person.name,
          sub: person.role,
          rank: exact([person.name, person.courtesy ?? '', ...(person.aliases ?? [])])
            ? 0
            : bySpelling(person.id) ||
                namesMatch([person.name, person.courtesy ?? '', ...(person.aliases ?? [])])
              ? 1
              : 4,
        })),
      ...[...dynasties, ...worldPolities]
        .filter((dynasty) =>
          matchesFields([dynasty.name, ...dynasty.aliases].map(normalizeSearchText), prepared),
        )
        .map((dynasty) => ({
          type: 'dynasty' as const,
          id: dynasty.id,
          title: dynasty.name,
          sub: `${compactYear(dynasty.from)}—${compactYear(dynasty.to)} · ${dynasty.capital}`,
          rank: exact([dynasty.name, ...dynasty.aliases]) ? 0 : 1,
        })),
      ...places
        .filter((place) =>
          matchesFields(
            [place.name, place.modern, ...place.names].map(normalizeSearchText),
            prepared,
          ),
        )
        .map((place) => ({
          type: 'place' as const,
          id: place.id,
          title: place.name,
          sub: place.modern,
          rank: exact([place.name, ...place.names]) ? 0 : 2,
        })),
      ...readingArticles
        .filter((topic) => topicMatchesQuery(topic, prepared))
        .map((topic) => ({
          type: 'topic' as const,
          id: topic.id,
          title: topic.name,
          sub: `${topic.subject ?? '历史专题'} · 文章`,
          rank: exact([topic.name]) ? 0 : namesMatch([topic.name]) ? 1 : 5,
        })),
      ...searchActions(query),
      ...dates.map((date) => ({
        type: 'year' as const,
        id: String(date.year),
        title: `前往${formatYear(date.year)}`,
        sub: date.reign ?? '切换观察年份',
        rank: -1,
      })),
    ].sort((a, b) => a.rank - b.rank)
  }
}
