import { questionFor } from '../data/topic-questions'
import type { ReadingCatalog } from '../data/expand-catalog'
import { dynasties, worldPolities } from '../data/polity-catalog'
import { readingArticles } from '../data/article-runtime'
import { eventRegion } from './time-pillar'
import { placeBySearchName, placeNames } from './search-places'
import { formatYear, formatEventDate, compactYear } from './history'
import { matchesFields, normalizeSearchText, prepareQuery, type SearchQuery } from './search-text'
import { eventSearchMatch, personSearchRank, type EventSearchMatch } from './search'
import { civilYear, dateQuestion, qualifiedYear, searchYears } from './year-search'
import { personSlug } from './record-url'
import { createSearchActions, trackSearchResults, whereaboutsSubject } from './search-actions'
import { findTopicMatch, seriesForQuery } from './topic-directory'

const governments = [...dynasties, ...worldPolities].map((record) => ({
  record,
  names: [record.name, ...record.aliases].map(normalizeSearchText),
}))

function eventResult(event: ReadingCatalog['events'][number], match: EventSearchMatch) {
  return {
    type: 'event' as const,
    id: event.id,
    title: event.title,
    sub: `${formatEventDate(event)} · ${event.location}`,
    ...match,
  }
}

function topicResults(lookup: SearchQuery, literalDate?: string) {
  const results = readingArticles.flatMap((topic) => {
    const hit = findTopicMatch(topic, lookup, literalDate)
    if (!hit) return []
    const scene = hit.section ? undefined : hit.scene
    const sub = scene
      ? '互动 · 第' + scene.number + '幕 · ' + scene.title
      : hit.event
        ? '史事 · ' + hit.event
        : hit.section
          ? '章节 · ' + hit.section.title
          : hit.formerTitle
            ? '旧题 · ' + hit.formerTitle
            : (topic.subject ?? '历史专题') + ' · 文章'
    return [
      {
        type: 'topic' as const,
        id: topic.id,
        title: topic.name,
        sub,
        paragraph: hit.section?.paragraph,
        scene: scene?.number,
        preset: scene?.preset,
        reason: hit.reason,
        // A combination of words in a question should not displace a matching
        // event and participant, e.g. “赤壁 周瑜”.
        rank:
          hit.rank === 0
            ? 0
            : normalizeSearchText(topic.name).includes(lookup.text)
              ? 1
              : Math.max(5, hit.rank + 3),
      },
    ]
  })
  const series = seriesForQuery(lookup)
  if (series) results.sort((a, b) => series.topics.indexOf(a.id) - series.topics.indexOf(b.id))
  return results
}

function foldSpelling(text: string) {
  return text
    .normalize('NFD')
    .replace(/[\p{M}'’\s-]/gu, '')
    .toLowerCase()
}

function indexSpellings(people: ReadingCatalog['people']) {
  const romanized = new Map<string, Set<string>>()
  function add(spelling: string, id: string) {
    if (!/^[a-z]{2,}$/.test(spelling)) return
    const ids = romanized.get(spelling) ?? new Set<string>()
    ids.add(id)
    romanized.set(spelling, ids)
  }
  for (const person of people) {
    const name = person.name.replace(/（[^（）]+）$/u, '')
    if (!/^\p{Script=Han}+$/u.test(name)) continue
    // Omit URL collision suffixes and parenthesized disambiguators. Published
    // slugs are stable even when the default transliteration misreads a name.
    const syllables = personSlug(person.id).split('-').slice(0, Array.from(name).length)
    add(syllables.join(''), person.id)
    add(syllables.map((s) => s[0]).join(''), person.id)
    for (const alias of person.aliases ?? []) {
      if (/^[a-z]/i.test(alias)) add(foldSpelling(alias), person.id)
    }
  }
  return romanized
}

export function createGlobalSearch({ events, people, personById }: ReadingCatalog) {
  const { searchActions, searchStops, profileAlternatives, suggestedSearchActions } =
    createSearchActions(personById, events)
  let romanized: ReturnType<typeof indexSpellings> | undefined

  return (query: string) => {
    const prepared = prepareQuery(query)
    const text = dateQuestion(prepared.text)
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
          .map((event) => eventResult(event, { rank: 1 })),
      ]
    }

    // Preserve the event ranking for dated queries, then include every
    // independently documented stop, including repeated visits in one year.
    const filter = !dates.length && qualifiedYear(prepared)
    if (filter) {
      const { candidates } = filter
      if (!candidates.length) return []
      const context = prepareQuery(filter.context)
      const person = whereaboutsSubject(context.text)
      if (person) {
        const stops = searchStops(person, candidates, true)
        return stops.length ? stops : profileAlternatives(person, candidates)
      }
      const matches = events
        .flatMap((event) => {
          const date = candidates.find((candidate) => candidate.year === event.year)
          if (!date) return []
          const match = eventSearchMatch(event, context, personById, placeBySearchName)
          return match ? [eventResult(event, { ...match, reason: match.reason ?? date.reign })] : []
        })
        .sort((a, b) => a.rank - b.rank)
      return [
        ...matches,
        ...searchStops(context.text, candidates),
        ...topicResults(prepared, filter.date),
      ]
    }

    // Fold tone marks, spaces and syllable separators only for an exact spelling.
    // Keep the original query for names with punctuation or non-Latin scripts.
    const spelling = foldSpelling(text)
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

    const question = questionFor(lookup.text)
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
      if (match) eventResults.push(eventResult(event, match))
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
        .filter(
          ({ names, record }) =>
            question?.places?.includes(record.id) || matchesFields(names, lookup),
        )
        .map(({ record, names }) => ({
          type: 'place' as const,
          id: record.id,
          title: record.name,
          sub: question?.places?.includes(record.id)
            ? '城市导读 · ' + record.modern
            : record.modern,
          rank: question?.places?.includes(record.id)
            ? question.places[0] === 'hangzhou'
              ? -1
              : 1
            : placeBySearchName.get(lookup.text) === record
              ? -0.5
              : names.includes(lookup.text)
                ? 0
                : 2,
        })),
      ...topicResults(lookup),
      ...results,
    ].sort((a, b) => a.rank - b.rank)
  }
}

export type GlobalSearchResult = ReturnType<ReturnType<typeof createGlobalSearch>>[number]
