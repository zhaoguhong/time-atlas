import { kangxiViews } from '../data/qing-rulers'
import { rulerRosters } from '../data/ruler-rosters'
import { readingQuestions } from '../data/reading-questions'
import type { ReadingCatalog } from '../data/expand-catalog'
import { journeyByPerson } from '../data/journeys'
import trackDirectory from '../data/generated/track-search.json'
import { compactYear } from './history'
import { personSearchRank } from './search'
import { eventsForPerson } from './time-pillar'
import { matchesFields, normalizeSearchText, type SearchQuery } from './search-text'
import { trackHref } from './track-links'
import { namesPlace } from './exploration'
import { placeBySearchName } from './search-places'

const routes = trackDirectory.map((collection) => ({
  ...collection,
  names: [collection.title, ...collection.aliases].map(normalizeSearchText),
  routes: collection.routes.map((route) => ({
    ...route,
    names: [route.name, ...route.aliases].map(normalizeSearchText),
  })),
}))

const questionKey = (query: string) => normalizeSearchText(query).replace(/[，,？?。！!]/g, '')
const questions = Object.entries(readingQuestions).map(([id, { title, keywords }]) => ({
  id,
  title,
  matches: [title, ...keywords].map(questionKey),
}))

/** The remaining name must match a documented timeline before we show a visit. */
export function whereaboutsSubject(text: string) {
  return /^(?:请问|我想知道)?(.+?)(?:在|于)?(?:身在何处|在何处|在哪[里儿]?|都?去[了过]?哪(?:里|儿|些地方)?|到[了过]?哪(?:里|儿|些地方)?)[？?。！!]*$/.exec(
    text,
  )?.[1]
}

function trackResult(
  collection: (typeof routes)[number],
  route?: (typeof collection.routes)[number],
  text = '',
) {
  return {
    type: 'track' as const,
    id: route?.id ?? collection.id,
    href: trackHref(collection.id, import.meta.env.BASE_URL, route?.id),
    title: route?.name ?? collection.title,
    sub: route ? `${collection.title} · ${route.period}` : collection.period,
    rank: (route ?? collection).names.includes(text) ? 0.75 : 1,
  }
}

export function trackSearchResults(query: SearchQuery) {
  if (query.text.length < 2) return []
  const results = []
  for (const collection of routes) {
    if (matchesFields(collection.names, query)) {
      if (!collection.id.startsWith('person-')) {
        results.push(trackResult(collection, undefined, query.text))
      }
      continue
    }
    for (const route of collection.routes) {
      if (matchesFields([...collection.names, ...route.names], query))
        results.push(trackResult(collection, route, query.text))
    }
  }
  return results
}

function rosterResult(id: string, rank: number, entry?: number) {
  const { name, entries } = rulerRosters[id]
  return {
    type: 'rulers' as const,
    id,
    entry,
    title: entry === undefined ? '查看' + name + '历代皇帝' : entries[entry].label + ' · ' + name,
    sub: `按承继顺序，从${entries[0].label}到${entries.at(-1)!.label}`,
    rank,
  }
}

// People without separate profiles can still be found in the succession list.
// Temple names by themselves are ambiguous across dynasties.
const rulerNames = Object.entries(rulerRosters).flatMap(([id, roster]) =>
  roster.entries.flatMap(({ label, id: person }, entry) => {
    const [temple, name] = label.split(' ').map(normalizeSearchText)
    if (!name) return []
    const names = new Set([temple + name])
    if (!person) names.add(name)
    for (const prefix of roster.aliases) {
      names.add(prefix + temple)
      names.add(prefix + name)
    }
    return [{ id, entry, names }]
  }),
)

function rulerResults(query: string) {
  const name = query.replace(/皇帝$/, '')
  const ruler = rulerNames.find(({ names }) => names.has(name))
  if (ruler) return [rosterResult(ruler.id, 0.75, ruler.entry)]
  const results = []
  for (const [id, roster] of Object.entries(rulerRosters)) {
    const prefix = roster.aliases.find((name) => query.startsWith(name))
    if (!prefix) continue
    const question = query.slice(prefix.length).replace(/^的/, '')
    if (!question) {
      results.push(rosterResult(id, 0.5))
      continue
    }
    const role = question.match(/^(.*?)(?:皇帝|君主|帝王)(.*)$/)
    if (!role) continue
    const count = /^(?:一共|共)?有?(?:几|多少)(?:位|个)?$/
    const before = /^(?:都?有哪几位|都?有哪些|历代|历任|所有|全部)?$/
    const after = /^(?:都有谁|都?有哪些|都?有哪几位|有谁|顺序表?|列表|名单|次序|一览表|一览)?$/
    if (
      (before.test(role[1]) || count.test(role[1])) &&
      (after.test(role[2]) || count.test(role[2]))
    )
      results.push(rosterResult(id, -1))
    else if (prefix.length > 1)
      results.push({
        type: 'dynasty' as const,
        id,
        title: roster.name,
        sub: '相关政权档案 · 存续年代、都城与同时期大事',
        rank: 3,
      })
  }
  return results
}
export function createSearchActions(
  personById: ReadingCatalog['personById'],
  events: ReadingCatalog['events'],
) {
  const journeyNames = new Map<string, Set<string>>()
  const stations = Array.from(journeyByPerson, ([id, journey]) => {
    const person = personById.get(id)!
    const names = new Set<string>()
    for (const name of [person.name, person.courtesy, ...(person.aliases ?? [])]) {
      if (!name) continue
      const key = normalizeSearchText(name)
      names.add(key)
      const ids = journeyNames.get(key) ?? new Set()
      ids.add(id)
      journeyNames.set(key, ids)
    }
    return {
      id,
      names: [...names].sort((a, b) => b.length - a.length),
      stops: journey.nodes.map((node) => ({ node, location: normalizeSearchText(node.location) })),
    }
  })
  function journeyResult(id: string, rank: number) {
    return {
      type: 'journey' as const,
      id,
      point: undefined,
      title: '在地图上看' + personById.get(id)!.name + '的行迹',
      sub: journeyByPerson.get(id)!.nodes.length + ' 条已核对的活动记录',
      rank,
    }
  }

  // An exact identity can still lead to a profile. A matching event provides
  // reading context only and must never be returned as a journey or a stop.
  function profileAlternatives(subject: string, dates?: { year: number }[]) {
    if (journeyNames.has(subject)) return []
    const query = { text: subject, terms: [subject] }
    return Array.from(personById.values())
      .flatMap((person) => {
        if (personSearchRank(person, query) !== 0) return []
        const related = eventsForPerson(events, person.id).find(
          (event) => !dates || dates.some(({ year }) => event.year === year),
        )
        return [
          {
            type: 'person' as const,
            id: person.id,
            title: person.name,
            sub: person.role,
            rank: related ? 0 : 1,
            focusYear: dates?.length === 1 ? related?.year : undefined,
            reason: related
              ? `尚未整理个人行迹。档案中有${dates ? '该年' : ''}相关事件「${related.title}」。`
              : '尚未整理个人行迹，可先查看人物档案。',
          },
        ]
      })
      .sort((a, b) => a.rank - b.rank)
  }

  function searchActions(query: string) {
    const q = normalizeSearchText(query)
      .replace(/^(?:请问|我想知道|我想看)/, '')
      .replace(/[？?。！!]+$/, '')
    if (!q) return []
    const key = questionKey(q)
    const question = questions.find(({ matches }) => matches.includes(key))
    if (question) {
      return [
        {
          type: 'question' as const,
          id: question.id,
          title: question.title,
          sub: '按顺序读三站，或从感兴趣的一站开始',
          rank: -1,
        },
      ]
    }
    if (q === '郑和船队各次航行去了哪里') return [trackResult(voyages)]
    const rulers = rulerResults(q)
    if (rulers.length) return rulers
    if (/^康熙(?:帝)?(?:在位时|时期)(?:的世界|世界发生了什么)$/.test(q))
      return [{ type: 'view' as const, id: 'kangxi-world', ...kangxiViews.world, rank: -1 }]
    if (/^康熙(?:帝)?(?:第一次|首次)南巡去了哪(?:里|儿|些地方)$/.test(q))
      return [{ type: 'view' as const, id: 'kangxi-first-tour', ...kangxiViews.tour, rank: -1 }]
    const person = whereaboutsSubject(q)
    const journey = person ?? /^(.+?)(?:的)?(?:行迹|足迹|年谱|游历路线)$/.exec(q)?.[1]
    const ids = journeyNames.get(journey ?? q)
    if (ids) return Array.from(ids, (id) => journeyResult(id, journey ? -1 : 0.5))
    if (journey) {
      const profiles = profileAlternatives(journey)
      if (person || profiles.length) return profiles
    }
    return searchStops(journey ?? q)
  }

  // Match the stop itself. An event mentioning a person and a place doesn't
  // establish a visit, even when it has the right year.
  function searchStops(
    search: string,
    dates?: { year: number; reign?: string }[],
    requirePerson = false,
  ) {
    const personOnly = journeyNames.get(search)
    if ((requirePerson || search.length < 2) && !personOnly) return []
    return stations
      .flatMap(({ id, names, stops }) => {
        if (personOnly && !personOnly.has(id)) return []
        const name = names.find((name) => search.startsWith(name) || search.endsWith(name))
        const place = name ? search.replace(name, '').replace(/^(?:在|到|去)(?=..)/u, '') : search
        if (!personOnly && place.length < 2) return []
        const archive = placeBySearchName.get(place)
        return stops.flatMap(({ node, location }) => {
          const date = dates?.find((candidate) => candidate.year === node.year)
          if (dates && !date) return []
          if (
            !personOnly &&
            !(archive ? namesPlace(node.location, archive) : location.includes(place))
          )
            return []
          return [
            {
              type: 'journey' as const,
              id,
              point: node.id,
              year: node.year,
              title: `${personById.get(id)!.name} · ${node.title}`,
              sub: `${node.dateApproximate ? '约' : ''}${compactYear(node.year)}年 · ${node.location}`,
              reason:
                archive && !location.includes(place) ? `地点档案：${archive.name}` : date?.reign,
              rank: name ? 0.75 : 2,
            },
          ]
        })
      })
      .sort((a, b) => a.year - b.year)
  }

  const voyages = routes.find(({ id }) => id === 'zheng-he-voyages')!
  const suggestedSearchActions = [
    { ...rosterResult('qing', 0.5), title: '清朝有哪些皇帝？' },
    { ...journeyResult('sushi', 0), title: '苏轼去过哪里？' },
    { ...trackResult(voyages), title: '郑和船队各次航行去了哪里？' },
  ]
  return { searchActions, searchStops, profileAlternatives, suggestedSearchActions }
}
