import { teaOverview, teaHorseRoutes, manilaGalleonRoutes } from '../data/tea-and-galleon-routes'
import { silkNetworkRoutes } from '../data/silk-network'
import { canalNetworkRoutes } from '../data/canal-network'
import { articleSlug } from '../data/article-slugs'
import trackPeople from '../data/generated/track-people.json'
import { journeys } from '../data/journeys'
import { topicRouteById, type TopicRoute, type TopicRouteStop } from '../data/topic-routes'
import { zhengRecordedPorts } from '../data/zheng-he-ports'
import type { PersonJourney } from '../types'
import { compactYear } from './history'
import { visibleLocationNote } from './editorial-notes'
import { matchesFields, normalizeSearchText, prepareQuery } from './search-text'

export const trackCategoryLabels = { people: '人物行迹', voyages: '航海远行', trade: '交通商路' }
export type TrackCategory = keyof typeof trackCategoryLabels
export interface TrackCollection {
  id: string
  title: string
  category: TrackCategory
  period: string
  overview?: string
  description?: string
  places: string[]
  routes: TopicRoute[]
  /** Date range of the records or historical periods represented, for browsing. */
  years: [number, number]
  regions: string[]
  readingHref?: string
  /** Central longitude for a regional map spanning the date line. */
  centralMeridian?: number
  focusZoom?: number
  personId?: string
  topicId?: string
}
export interface TrackResult {
  collection: TrackCollection
  route?: TopicRoute
  stop?: TopicRouteStop
}

function route(id: string) {
  const found = topicRouteById.get(id) ?? zhengRecordedPorts.find((item) => item.id === id)
  if (!found) throw new Error(`Missing atlas route: ${id}`)
  return found
}

const subjects: Omit<TrackCollection, 'readingHref'>[] = [
  {
    id: 'zheng-he-voyages',
    title: '郑和下西洋',
    category: 'voyages',
    period: '1405—1433',
    description: '从刘家港到印度洋与东非',
    years: [1405, 1433],
    places: ['长乐', '古里', '忽鲁谟斯'],
    regions: ['东亚', '东南亚', '南亚', '西亚', '非洲'],
    routes: ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'mecca'].map((id) =>
      route('zheng-' + id),
    ),
    topicId: 'silk-road',
  },
  {
    id: 'age-of-exploration',
    title: '大航海',
    category: 'voyages',
    period: '1487—1536',
    years: [1487, 1536],
    places: ['大西洋', '印度洋', '太平洋'],
    regions: ['欧洲', '美洲', '非洲', '南亚', '东南亚', '大洋洲'],
    description: '从绕过好望角到横渡北大西洋',
    routes: [
      'columbus-first',
      'dias-cape',
      'gama-outbound',
      'cabot-atlantic',
      'cabral-india',
      'first-circumnavigation',
      'cartier-lawrence',
    ].map(route),
    topicId: 'age-of-exploration',
  },
  {
    id: 'ganjin-crossing',
    title: '鉴真东渡',
    description: '扬州筹备、漂至海南与第六次抵日',
    category: 'voyages',
    period: '742—754',
    years: [742, 754],
    places: ['黄泗浦', '屋久岛', '奈良'],
    regions: ['东亚'],
    routes: [route('ganjin-fifth'), route('ganjin-sixth')],
    topicId: 'buddhist-texts-and-networks',
  },
  {
    id: 'silk-road',
    title: '丝绸之路',
    category: 'trade',
    period: '汉代至中世纪 · 各段分期',
    description: '跨时期路网',
    years: [-206, 1400],
    places: ['长安', '撒马尔罕', '罗马'],
    regions: ['东亚', '中亚', '西亚', '南亚', '东南亚', '非洲', '欧洲'],
    routes: [route('silk-north'), route('silk-south'), ...silkNetworkRoutes],
    topicId: 'silk-road',
  },
  {
    id: 'grand-canal',
    title: '大运河与漕运',
    category: 'trade',
    period: '隋唐、元、明清',
    description: '看运河怎样改线、漕粮怎样进都城',
    years: [605, 1911],
    places: ['洛阳', '扬州', '通州'],
    regions: ['东亚'],
    routes: canalNetworkRoutes,
    topicId: 'grand-canal',
  },
  {
    id: 'tea-horse-road',
    title: '茶马古道',
    focusZoom: 8,
    category: 'trade',
    period: '清代 · 川藏与滇藏茶路',
    years: [1644, 1911],
    overview: teaOverview,
    description: '从雅安和普洱出发，经打箭炉、大理、昌都到拉萨',
    places: ['普洱府城', '打箭炉', '拉萨'],
    regions: ['东亚'],
    routes: teaHorseRoutes,
  },
  {
    id: 'manila-galleons',
    title: '马尼拉大帆船',
    category: 'voyages',
    period: '1571—1815',
    years: [1571, 1815],
    centralMeridian: 180,
    description: '白银西渡、丝瓷东航的太平洋商路',
    places: ['马尼拉', '关岛', '阿卡普尔科'],
    regions: ['东南亚', '美洲', '大洋洲'],
    routes: manilaGalleonRoutes,
    topicId: 'age-of-exploration',
  },
]
const featuredPeople = ['sushi', 'xuanzang', 'category-person-darwin']
const peopleById = new Map(trackPeople.map((person) => [person.id, person]))
// Geographic facets describe the documented stops. New sets of records can be
// browsed immediately, even before their regions have been classified.
const personRegions: Record<string, string[]> = {
  sushi: ['东亚'],
  kangxi: ['东亚'],
  zhugeliang: ['东亚'],
  xuxiake: ['东亚'],
  dufu: ['东亚'],
  q313324: ['东亚'],
  q318998: ['东亚'],
  wangyangming: ['东亚'],
  libai: ['东亚'],
  liqingzhao: ['东亚'],
  linzexu: ['东亚', '中亚'],
  q714061: ['东亚'],
  confucius: ['东亚'],
  simaqian: ['东亚'],
  xuanzang: ['东亚', '中亚', '南亚'],
  zhangqian: ['东亚', '中亚'],
  zhenghe: ['东亚', '东南亚', '西亚'],
  'category-person-darwin': ['欧洲', '非洲', '美洲', '大洋洲'],
  'region-person-battuta': ['非洲', '西亚'],
  'region-person-douglass': ['美洲', '欧洲'],
  'exp-em-nightingale': ['欧洲', '西亚'],
}
const featuredPlaces: Record<string, string[]> = {
  sushi: ['黄州', '惠州', '儋州'],
  xuanzang: ['长安', '高昌', '那烂陀寺'],
  'category-person-darwin': ['普利茅斯', '加拉帕戈斯', '悉尼'],
  'region-person-battuta': ['丹吉尔', '麦加', '廷巴克图'],
}
const personDescriptions: Record<string, string> = {
  sushi: '从眉山到黄州、惠州与儋州',
  xuanzang: '西行求法与回到长安之后',
  'category-person-darwin': '小猎犬号环球考察选录',
  'region-person-battuta': '从丹吉尔赴麦加，晚年穿越撒哈拉',
  xuxiake: '早年名山游与晚年西南游',
}
function personTrack(journey: PersonJourney): TrackCollection {
  const { personId, nodes } = journey
  const person = peopleById.get(personId)
  if (!person) throw new Error(`Missing atlas person: ${personId}`)
  const years: [number, number] = [nodes[0].year, nodes.at(-1)!.year]
  const period = years.map(compactYear).join('—')
  const stops = nodes.map((node) => ({
    id: node.id,
    activity: node.title,
    breakBefore: node.breakBefore,
    year: node.year,
    name: node.location,
    coordinates: node.coordinates,
    dateLabel: `${node.dateApproximate ? '约' : ''}${compactYear(node.year)}年`,
    dateNote: node.dateNote,
    dateApproximate: node.dateApproximate,
    text: [node.title, node.summary, visibleLocationNote(node.locationNote)]
      .filter(Boolean)
      .join('\n'),
    sources: node.sources,
  }))
  const life: TopicRoute = {
    id: `life-${personId}`,
    name: `${person.name}行迹`,
    period,
    note: '按年谱列出有记载的活动地点。同一地点可能多次到访，站点之间的实际道路通常已经难以考定。',
    stops,
    sources: [
      ...new Map(stops.flatMap((stop) => stop.sources).map((s) => [s.url + s.title, s])).values(),
    ],
  }
  const distinct = [...new Set(nodes.map((node) => node.location.split(/[·（(]/)[0].trim()))]
  const places =
    distinct.length <= 3
      ? distinct
      : [distinct[0], distinct[Math.floor(distinct.length / 2)], distinct.at(-1)!]
  return {
    id: `person-${personId}`,
    title: personId === 'region-person-battuta' ? '伊本·白图泰 · 朝觐与马里之行' : life.name,
    category: 'people',
    personId,
    period,
    description: personDescriptions[personId] ?? '活动年谱选录',
    years,
    regions: personRegions[personId] ?? [],
    places: featuredPlaces[personId] ?? places,
    routes: personId === 'xuanzang' ? [life, route('xuanzang-west')] : [life],
    readingHref: `${import.meta.env.BASE_URL}people/${person.slug}/`,
  }
}
function featureOrder(id: string) {
  const index = featuredPeople.indexOf(id)
  return index < 0 ? featuredPeople.length : index
}
export const trackCollections: TrackCollection[] = [
  ...subjects.map((subject) => ({
    ...subject,
    readingHref: subject.topicId
      ? `${import.meta.env.BASE_URL}topics/${articleSlug(subject.topicId)}/`
      : undefined,
  })),
  ...[...journeys]
    .sort((a, b) => featureOrder(a.personId) - featureOrder(b.personId))
    .map(personTrack),
]

export function trackCountLabel(collection: TrackCollection) {
  if (collection.category === 'people') return `${collection.routes[0].stops.length} 条记录`
  if (collection.category === 'trade') return `${collection.routes.length} 条路段`
  if (collection.id === 'manila-galleons') return `${collection.routes.length} 条航线`
  const branches = collection.routes.filter((r) => r.parentRouteId).length
  const voyages = `${collection.routes.length - branches} 次航行`
  return branches ? `${voyages} · ${branches} 条分遣路线` : voyages
}

type TrackScope = Pick<TrackCollection, 'years' | 'regions'>
const routeScopes: Record<string, TrackScope> = {
  'tea-yingjing': { years: [1706, 1911], regions: ['东亚'] },
  'tea-tianquan': { years: [1706, 1911], regions: ['东亚'] },
  'tea-kham-south': { years: [1718, 1911], regions: ['东亚'] },
  'tea-puer-dali': { years: [1729, 1911], regions: ['东亚'] },
  'galleon-eastbound': { years: [1571, 1815], regions: ['东南亚', '美洲'] },
  'dias-cape': { years: [1487, 1488], regions: ['欧洲', '非洲'] },
  'cabral-india': { years: [1500, 1501], regions: ['欧洲', '美洲', '非洲', '南亚'] },
  'cabot-atlantic': { years: [1497, 1497], regions: ['欧洲', '美洲'] },
  'cartier-lawrence': { years: [1535, 1536], regions: ['美洲'] },
  'ganjin-fifth': { years: [748, 750], regions: ['东亚'] },
  'ganjin-sixth': { years: [753, 754], regions: ['东亚'] },
  'columbus-first': { years: [1492, 1493], regions: ['欧洲', '非洲', '美洲'] },
  'gama-outbound': { years: [1497, 1499], regions: ['欧洲', '非洲', '南亚'] },
  'first-circumnavigation': {
    years: [1519, 1522],
    regions: ['欧洲', '美洲', '大洋洲', '东南亚', '非洲'],
  },
  'zheng-mecca': { years: [1431, 1433], regions: ['南亚', '西亚'] },
  'zheng-first': { years: [1405, 1407], regions: ['东亚', '东南亚', '南亚'] },
  'zheng-second': { years: [1407, 1409], regions: ['东南亚', '南亚'] },
  'zheng-third': { years: [1409, 1411], regions: ['南亚'] },
  'zheng-fourth': { years: [1413, 1415], regions: ['东南亚', '西亚'] },
  'zheng-fifth': { years: [1417, 1419], regions: ['西亚', '非洲'] },
  'zheng-sixth': { years: [1421, 1422], regions: ['东南亚', '西亚'] },
  'zheng-seventh': { years: [1431, 1433], regions: ['东亚', '东南亚', '南亚', '西亚'] },
  'silk-north': { years: [-206, 907], regions: ['东亚', '中亚'] },
  'silk-fergana': { years: [-200, 1400], regions: ['东亚', '中亚'] },
  'silk-sogdiana': { years: [401, 800], regions: ['中亚'] },
  'silk-bactria': { years: [-200, 300], regions: ['东亚', '中亚'] },
  'silk-parthia': { years: [-30, 224], regions: ['中亚', '西亚'] },
  'silk-mediterranean': { years: [64, 300], regions: ['西亚', '欧洲'] },
  'silk-red-sea': { years: [1, 200], regions: ['南亚', '西亚', '非洲', '欧洲'] },
  'silk-south-china-sea': { years: [801, 900], regions: ['东亚', '东南亚', '南亚'] },
  'silk-south': { years: [-206, 220], regions: ['东亚', '中亚'] },
  'xuanzang-west': { years: [629, 645], regions: ['东亚', '中亚', '南亚'] },
  'canal-sui-tang': { years: [605, 907], regions: ['东亚'] },
  'canal-yuan': { years: [1293, 1368], regions: ['东亚'] },
  'canal-ming-qing': { years: [1368, 1911], regions: ['东亚'] },
}

export function trackResultScope({ collection, route, stop }: TrackResult): TrackScope {
  const scope = (route && routeScopes[route.id]) ?? collection
  return stop?.year === undefined ? scope : { ...scope, years: [stop.year, stop.year] }
}

const routeAliases: Record<string, string[]> = {
  'zheng-mecca': ['郑和使团麦加支线', '第七次下西洋分遣路线', '七人赴麦加', '天方国', '吉达'],
  'zheng-first': [
    '郑和首次下西洋',
    '郑和第一次下西洋',
    '郑和下西洋第一次',
    '郑和第1次下西洋',
    '郑和第一次远航',
  ],
  'zheng-second': ['郑和第二次下西洋', '郑和第2次下西洋', '第二航次'],
  'zheng-third': ['郑和第三次下西洋', '郑和第3次下西洋', '第三航次'],
  'zheng-fourth': ['郑和第四次下西洋', '郑和第4次下西洋', '第四航次'],
  'zheng-fifth': ['郑和第五次下西洋', '郑和第5次下西洋', '第五航次'],
  'zheng-sixth': ['郑和第六次下西洋', '郑和第6次下西洋', '第六航次'],
  'zheng-seventh': [
    '郑和第七次下西洋',
    '郑和第七次远航',
    '郑和下西洋第七次',
    '郑和下西洋第7次',
    '郑和第7次下西洋',
    '郑和最后一次下西洋',
    '第七次航行',
    '第七航次',
  ],
  'first-circumnavigation': [
    '麦哲伦',
    '埃尔卡诺',
    '麦哲伦环球航行',
    '麦哲伦环游地球',
    '麦哲伦船队',
    '埃尔卡诺环球航行',
  ],
  'columbus-first': ['哥伦布首次航行'],
  'gama-outbound': ['达伽马', '达伽马首次航行'],
  'silk-south-china-sea': ['海上丝绸之路', '海上丝路', '海丝'],
  'silk-red-sea': ['海上丝绸之路', '海上丝路', '海丝'],
  'silk-mediterranean': ['地中海丝路', '罗马皇港'],
  'silk-north': ['丝绸之路北道', '丝路北线'],
  'silk-south': ['丝绸之路南道', '丝路南线'],
  'ganjin-sixth': ['鉴真第六次东渡'],
  'xuanzang-west': ['玄奘西行', '玄奘取经'],
  'canal-sui-tang': ['隋唐大运河', '通济渠'],
  'canal-yuan': ['元代大运河', '通惠河', '郭守敬'],
  'canal-ming-qing': ['明清大运河', '京杭大运河', '南粮北运'],
}
const collectionAliases: Record<string, string[]> = {
  'zheng-he-voyages': ['郑和七下西洋', '郑和航次'],
  'tea-horse-road': [
    '川藏茶路',
    '滇藏茶路',
    '滇藏茶马古道',
    '川藏茶马古道',
    '茶马古道川藏线',
    '雅安到康定',
  ],
  'manila-galleons': ['马尼拉大帆船贸易', 'Manila Galleon'],
  'ganjin-crossing': ['鉴真东渡'],
  'person-xuxiake': ['徐霞客西南游', '徐霞客名山游'],
  'silk-road': ['陆上丝绸之路', '长安到罗马', '丝绸之路罗马', '丝路全程'],
  'person-region-person-battuta': [
    '伊本·白图泰行迹',
    '伊本白图泰',
    '伊本巴图塔',
    '白图泰',
    '巴图塔',
    'Ibn Battuta',
    '撒哈拉到马里',
  ],
}
const routeNames: Record<string, string[]> = {
  'first-circumnavigation': ['麦哲伦', '埃尔卡诺'],
}
// Build a name-only directory for the atlas search. Person records are already
// present in the atlas and must stay distinct from a fleet's published routes.
export function trackSearchDirectory() {
  return trackCollections.flatMap((collection) => {
    const routes = collection.routes
      .filter((route) => !route.id.startsWith('life-'))
      .map(({ id, name, period }) => ({ id, name, period, aliases: routeAliases[id] ?? [] }))
    if (!routes.length) return []
    return [
      {
        id: collection.id,
        title: collection.title,
        period: collection.period,
        aliases: collectionAliases[collection.id] ?? [],
        routes,
      },
    ]
  })
}

const searchIndex = trackCollections.map((collection) => {
  const aliases = collection.personId ? peopleById.get(collection.personId)!.aliases : []
  const terms = [
    collection.title,
    ...(collectionAliases[collection.id] ?? []),
    ...aliases,
    collection.period,
    ...collection.regions,
    trackCategoryLabels[collection.category],
  ].map(normalizeSearchText)
  const routes = collection.routes.map((route) => {
    const scope = trackResultScope({ collection, route })
    const terms = [
      route.name,
      route.period,
      ...scope.regions,
      ...(routeAliases[route.id] ?? []),
    ].map(normalizeSearchText)
    const stops = route.stops.map((stop) => ({
      stop,
      placeTerms: [
        stop.name,
        ...(collection.personId ? [peopleById.get(collection.personId)!.name + stop.name] : []),
        ...(stop.name.includes('廷巴克图') ? ['通布图'] : []),
      ]
        .filter(Boolean)
        .map(normalizeSearchText),
      activity: normalizeSearchText(stop.activity ?? ''),
    }))
    return { route, terms, stops }
  })
  return { collection, terms, routes }
})

export function searchTracks(
  query: string,
  category?: TrackCategory,
  byRoute = false,
): TrackResult[] {
  const prepared = prepareQuery(query)
  const found: (TrackResult & { rank: number })[] = []
  for (const { collection, terms, routes } of searchIndex) {
    if (category && collection.category !== category) continue
    const broad = !prepared.text || matchesFields(terms, prepared)
    if (broad && (!byRoute || collection.category === 'people')) {
      found.push({ collection, rank: terms[0].includes(prepared.text) ? 0 : 2 })
      continue
    }
    const matchedStops = new Set<string>()
    for (const { route, terms: childTerms, stops } of routes) {
      const routeTerms = [...terms, ...childTerms]
      const matchedRoute = broad || matchesFields(routeTerms, prepared)
      const nameMatch = routeNames[route.id]?.includes(prepared.text)
      if (nameMatch) found.push({ collection, route, rank: 0 })
      const places = broad
        ? []
        : stops.filter(
            ({ placeTerms }) =>
              matchesFields(placeTerms, prepared) ||
              (!matchedRoute && matchesFields([...routeTerms, ...placeTerms], prepared)),
          )
      const candidates =
        broad || places.length
          ? places
          : stops.filter(
              ({ activity }) =>
                activity && matchesFields([...routeTerms, activity], prepared) && !matchedRoute,
            )
      if (candidates.length) {
        for (const { stop } of candidates) {
          if (matchedStops.has(stop.id)) continue
          matchedStops.add(stop.id)
          found.push({ collection, route, stop, rank: 1 })
        }
      } else if (matchedRoute && !nameMatch) {
        found.push({ collection, route: route.id.startsWith('life-') ? undefined : route, rank: 2 })
      }
    }
  }
  return found.sort((a, b) => a.rank - b.rank)
}
