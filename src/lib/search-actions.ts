import { kangxiViews } from '../data/qing-rulers'
import type { ReadingCatalog } from '../data/expand-catalog'
import { journeyByPerson } from '../data/journeys'
import trackDirectory from '../data/generated/track-search.json'
import { compactYear } from './history'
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

const roster = {
  type: 'rulers' as const,
  id: 'qing',
  title: '查看清朝历代皇帝',
  sub: '按承继顺序，从努尔哈赤到溥仪',
  rank: 0.5,
}
export function createSearchActions(personById: ReadingCatalog['personById']) {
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

  function searchActions(query: string) {
    const q = normalizeSearchText(query)
      .replace(/^(?:请问|我想知道|我想看)/, '')
      .replace(/[？?。！!]+$/, '')
    if (!q) return []
    if (q === '郑和船队各次航行去了哪里') return [trackResult(voyages)]
    const qing = q.match(/^(?:清朝|清代|大清)(?:的)?(.*)$/)
    if (qing) {
      const question = qing[1]
      if (!question) return [roster]
      const role = question.match(/^(.*?)(?:皇帝|君主)(.*)$/)
      if (role) {
        const before = /^(?:都有哪几位|都?有哪些|一共有几位|有几位|有多少位|历代|历任|所有|全部)?$/
        const after =
          /^(?:都有谁|都?有哪些|都有哪几位|有谁|顺序|列表|名单|次序|有几位|有多少位|一览表|一览)?$/
        if (before.test(role[1]) && after.test(role[2])) return [{ ...roster, rank: -1 }]
        return [
          {
            type: 'dynasty' as const,
            id: 'qing',
            title: '清朝',
            sub: '相关政权档案 · 存续年代、都城与同时期大事',
            rank: 3,
          },
        ]
      }
    }
    if (/^康熙(?:帝)?(?:在位时|时期)(?:的世界|世界发生了什么)$/.test(q))
      return [{ type: 'view' as const, id: 'kangxi-world', ...kangxiViews.world, rank: -1 }]
    if (/^康熙(?:帝)?(?:第一次|首次)南巡去了哪(?:里|儿|些地方)$/.test(q))
      return [{ type: 'view' as const, id: 'kangxi-first-tour', ...kangxiViews.tour, rank: -1 }]
    const journey = q.match(
      /^(.+?)(?:的)?(?:都?去过哪(?:里|儿|些地方)|到过哪(?:里|儿|些地方)|行迹|足迹|年谱|游历路线)$/,
    )
    const ids = journeyNames.get(journey?.[1] ?? q)
    if (ids) return Array.from(ids, (id) => journeyResult(id, journey ? -1 : 0.5))

    // Only a documented stop may open the map at a particular place. An event
    // mentioning both a name and a place is not evidence of a visit.
    const search = journey?.[1] ?? q
    if (search.length < 2) return []
    return stations.flatMap(({ id, names, stops }) => {
      const name = names.find((name) => search.startsWith(name) || search.endsWith(name))
      const place = name ? search.replace(name, '') : search
      if (place.length < 2) return []
      const archive = placeBySearchName.get(place)
      return stops
        .filter(({ location, node }) =>
          archive ? namesPlace(node.location, archive) : location.includes(place),
        )
        .map(({ node, location }) => ({
          type: 'journey' as const,
          id,
          point: node.id,
          title: `${personById.get(id)!.name} · ${node.title}`,
          sub: `${node.dateApproximate ? '约' : ''}${compactYear(node.year)}年 · ${node.location}`,
          reason: archive && !location.includes(place) ? `地点档案：${archive.name}` : undefined,
          rank: name ? 0.75 : 2,
        }))
    })
  }

  const voyages = routes.find(({ id }) => id === 'zheng-he-voyages')!
  const suggestedSearchActions = [
    { ...roster, title: '清朝有哪些皇帝？' },
    { ...journeyResult('sushi', 0), title: '苏轼去过哪里？' },
    { ...trackResult(voyages), title: '郑和船队各次航行去了哪里？' },
  ]
  return { searchActions, suggestedSearchActions }
}
