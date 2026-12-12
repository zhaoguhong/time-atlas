/** Public track paths are also used from the lightweight article and person readers. */
import { articleSlug } from '../data/article-slugs'

const routeCollections: Record<string, string> = {
  'tea-kham-south': 'tea-horse-road',
  'tea-kham-north': 'tea-horse-road',
  'tea-puer-dali': 'tea-horse-road',
  'tea-dali-markam': 'tea-horse-road',
  'tea-chamdo-post': 'tea-horse-road',
  'tea-chamdo-grass': 'tea-horse-road',
  'tea-yingjing': 'tea-horse-road',
  'tea-tianquan': 'tea-horse-road',
  'galleon-eastbound': 'manila-galleons',
  'galleon-westbound': 'manila-galleons',
  'dias-cape': 'age-of-exploration',
  'cabral-india': 'age-of-exploration',
  'cabot-atlantic': 'age-of-exploration',
  'cartier-lawrence': 'age-of-exploration',
  'columbus-first': 'age-of-exploration',
  'gama-outbound': 'age-of-exploration',
  'first-circumnavigation': 'age-of-exploration',
  'zheng-first': 'zheng-he-voyages',
  'zheng-second': 'zheng-he-voyages',
  'zheng-third': 'zheng-he-voyages',
  'zheng-fourth': 'zheng-he-voyages',
  'zheng-fifth': 'zheng-he-voyages',
  'zheng-sixth': 'zheng-he-voyages',
  'zheng-seventh': 'zheng-he-voyages',
  'zheng-mecca': 'zheng-he-voyages',
  'silk-north': 'silk-road',
  'silk-south': 'silk-road',
  'silk-fergana': 'silk-road',
  'silk-sogdiana': 'silk-road',
  'silk-bactria': 'silk-road',
  'silk-parthia': 'silk-road',
  'silk-mediterranean': 'silk-road',
  'silk-red-sea': 'silk-road',
  'silk-south-china-sea': 'silk-road',
  'xuanzang-west': 'person-xuanzang',
  'ganjin-fifth': 'ganjin-crossing',
  'ganjin-sixth': 'ganjin-crossing',
  'canal-sui-tang': 'grand-canal',
  'canal-yuan': 'grand-canal',
  'canal-ming-qing': 'grand-canal',
}

const topicCollections: Record<string, string> = {
  'silk-road': 'silk-road',
  'age-of-exploration': 'age-of-exploration',
  'zheng-he-voyages': 'zheng-he-voyages',
  'grand-canal': 'grand-canal',
}

export function trackHref(id: string, base: string, routeId?: string, stopId?: string) {
  if (id.startsWith('person-') && (!routeId || routeId === 'life-' + id.slice(7)))
    return trackHrefForPerson(id.slice(7), base, stopId)
  const path = `${base}tracks/${encodeURIComponent(id)}/`
  const params = new URLSearchParams()
  if (routeId) params.set('route', routeId)
  if (stopId) params.set('stop', stopId)
  return params.size ? `${path}?${params}` : path
}

export function trackHrefForTopic(topicId: string, base: string) {
  const collection = topicCollections[topicId]
  return collection ? trackHref(collection, base) : null
}

export function trackHrefForRoute(routeId: string, base: string) {
  const collection = routeCollections[routeId]
  return collection ? trackHref(collection, base, routeId) : null
}

export function trackHrefForPerson(personId: string, base: string, stopId?: string) {
  const params = new URLSearchParams({ person: personId, journey: personId })
  if (stopId) params.set('point', stopId)
  else params.set('overview', '1')
  return base + '#' + params
}

export const suShiHuangzhou = {
  title: '乌台诗案后，苏轼怎样到了黄州',
  stops: ['sushi-arrest', 'sushi-prison', 'sushi-huangzhou', 'sushi-red-cliff'],
}

export interface TrackConnection {
  trackId: string
  routeId?: string
  stopId?: string
  kind: 'article' | 'event' | 'person' | 'place'
  id: string
  trackLabel: string
  readingLabel: string
}

// Each entry records an editorial reason to read one page from the other.
export const trackConnections: TrackConnection[] = [
  {
    trackId: 'manila-galleons',
    kind: 'article',
    id: 'age-of-exploration',
    trackLabel: '看马尼拉大帆船如何往返太平洋',
    readingLabel: '读大航海专题中的跨洋白银贸易',
  },
  {
    trackId: 'silk-road',
    kind: 'article',
    id: 'silk-road',
    trackLabel: '在地图上看丝绸之路各段',
    readingLabel: '丝绸之路专题',
  },
  {
    trackId: 'zheng-he-voyages',
    kind: 'article',
    id: 'silk-road',
    trackLabel: '比较郑和下西洋的航次',
    readingLabel: '丝绸之路专题 · 海路与郑和航行',
  },
  {
    trackId: 'age-of-exploration',
    kind: 'article',
    id: 'age-of-exploration',
    trackLabel: '在地图上比较大航海航线',
    readingLabel: '大航海专题',
  },
  {
    trackId: 'person-xuanzang',
    routeId: 'xuanzang-west',
    kind: 'article',
    id: 'buddhist-texts-and-networks',
    trackLabel: '看玄奘西行地图',
    readingLabel: '读佛教经典如何跨地域流传',
  },
  {
    trackId: 'ganjin-crossing',
    routeId: 'ganjin-sixth',
    kind: 'article',
    id: 'buddhist-texts-and-networks',
    trackLabel: '看鉴真第六次东渡地图',
    readingLabel: '读佛教经典如何跨地域流传',
  },
  {
    trackId: 'grand-canal',
    kind: 'article',
    id: 'grand-canal',
    trackLabel: '在地图上看历代运河与漕运',
    readingLabel: '读河流、运河与城市专题',
  },
  {
    trackId: 'person-sushi',
    stopId: 'sushi-arrest',
    kind: 'article',
    id: 'chinese-literature-and-performance',
    trackLabel: suShiHuangzhou.title,
    readingLabel: '读中国文学专题里的苏轼与赤壁赋',
  },
  {
    trackId: 'person-sushi',
    stopId: 'sushi-arrest',
    kind: 'event',
    id: 'wutai-poetry',
    trackLabel: '看苏轼在湖州被捕的记录',
    readingLabel: '读乌台诗案',
  },
  {
    trackId: 'person-sushi',
    stopId: 'sushi-prison',
    kind: 'event',
    id: 'wutai-poetry',
    trackLabel: '看苏轼被押往汴京受审的记录',
    readingLabel: '读乌台诗案',
  },
  {
    trackId: 'person-sushi',
    stopId: 'sushi-huangzhou',
    kind: 'event',
    id: 'wutai-poetry',
    trackLabel: '到黄州看苏轼贬居的记录',
    readingLabel: '读乌台诗案与贬居黄州的经过',
  },
  {
    trackId: 'person-sushi',
    stopId: 'sushi-huangzhou',
    kind: 'article',
    id: 'chinese-literature-and-performance',
    trackLabel: '沿苏轼行迹看到黄州',
    readingLabel: '读中国文学专题里的苏轼与赤壁赋',
  },
  {
    trackId: 'person-sushi',
    stopId: 'sushi-red-cliff',
    kind: 'event',
    id: 'sushi-red-cliff',
    trackLabel: '看苏轼在黄州游赤壁的记录',
    readingLabel: '读苏轼在黄州写前后赤壁赋',
  },
  {
    trackId: 'person-sushi',
    stopId: 'sushi-prison',
    kind: 'place',
    id: 'kaifeng',
    trackLabel: '看苏轼在汴京受审的记录',
    readingLabel: '读开封档案',
  },
  {
    trackId: 'grand-canal',
    routeId: 'canal-yuan',
    stopId: 'canal-yuan-tongzhou',
    kind: 'event',
    id: 'tonghui',
    trackLabel: '在地图上看粮船由通州进大都',
    readingLabel: '读1293年通惠河建成',
  },
  {
    trackId: 'grand-canal',
    routeId: 'canal-ming-qing',
    stopId: 'canal-ming-qing-yangzhou',
    kind: 'place',
    id: 'yangzhou',
    trackLabel: '在漕运地图上看扬州',
    readingLabel: '读扬州档案',
  },
  {
    trackId: 'person-region-person-battuta',
    stopId: 'battuta-timbuktu',
    kind: 'place',
    id: 'timbuktu',
    trackLabel: '看伊本·白图泰到访廷巴克图的记录',
    readingLabel: '读廷巴克图档案',
  },
  {
    trackId: 'person-region-person-battuta',
    stopId: 'battuta-timbuktu',
    kind: 'event',
    id: 'world-mansa-musa',
    trackLabel: '看数十年后白图泰亲历的马里',
    readingLabel: '读此前曼萨·穆萨的朝觐',
  },
  {
    trackId: 'person-category-person-darwin',
    kind: 'event',
    id: 'world-darwin',
    trackLabel: '回看达尔文随小猎犬号的考察',
    readingLabel: '读达尔文后来发表的《物种起源》',
  },
  {
    trackId: 'grand-canal',
    routeId: 'canal-sui-tang',
    kind: 'event',
    id: 'canal',
    trackLabel: '看隋唐通济渠沿线',
    readingLabel: '读隋开凿通济渠',
  },
  {
    trackId: 'zheng-he-voyages',
    routeId: 'zheng-seventh',
    stopId: 'zheng-seventh-0',
    kind: 'event',
    id: 'zhenghe-seventh-voyage',
    trackLabel: '从南京龙湾看第七次下西洋',
    readingLabel: '读郑和第七次下西洋的史事',
  },
  {
    trackId: 'age-of-exploration',
    routeId: 'columbus-first',
    kind: 'event',
    id: 'world-columbus',
    trackLabel: '看哥伦布第一次横渡大西洋',
    readingLabel: '读哥伦布航行抵达加勒比海',
  },
  {
    trackId: 'age-of-exploration',
    routeId: 'gama-outbound',
    stopId: 'gama-outbound-6',
    kind: 'event',
    id: 'world-dagama',
    trackLabel: '在航线上看达·伽马抵达印度',
    readingLabel: '读达·伽马抵达印度',
  },
  {
    trackId: 'age-of-exploration',
    routeId: 'first-circumnavigation',
    kind: 'event',
    id: 'world-circumnavigation',
    trackLabel: '展开首次环球航行路线',
    readingLabel: '读首次环球航行的史事',
  },
  {
    trackId: 'zheng-he-voyages',
    kind: 'person',
    id: 'zhenghe',
    trackLabel: '比较郑和船队的远航',
    readingLabel: '郑和人物档案与本人行迹',
  },
  {
    trackId: 'ganjin-crossing',
    kind: 'person',
    id: 'q714061',
    trackLabel: '在地图上看鉴真东渡成功的航程',
    readingLabel: '鉴真人物档案与活动年谱',
  },
]

export function linksToTracks(kind: TrackConnection['kind'], id: string, base: string) {
  return trackConnections
    .filter((connection) => connection.kind === kind && connection.id === id)
    .map(({ trackId, routeId, stopId, trackLabel }) => ({
      href: trackHref(trackId, base, routeId, stopId),
      label: trackLabel,
    }))
}

export function linksFromTrack(
  trackId: string,
  base: string,
  recordHref: (kind: Exclude<TrackConnection['kind'], 'article'>, id: string) => string,
  stopId?: string,
) {
  const shown = new Set<string>()
  return trackConnections
    .filter(
      (connection) =>
        connection.trackId === trackId &&
        (stopId
          ? connection.stopId === stopId
          : connection.kind === 'article' || !connection.stopId),
    )
    .map(({ kind, id, readingLabel }) => ({
      href: kind === 'article' ? `${base}topics/${articleSlug(id)}/` : recordHref(kind, id),
      label: readingLabel,
    }))
    .filter(({ href }) => {
      if (shown.has(href)) return false
      shown.add(href)
      return true
    })
}
