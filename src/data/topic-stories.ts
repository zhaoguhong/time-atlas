import { articleSlug } from './article-slugs'

/** Keep the reading page independent of the stage, narrative and simulation modules. */
export const storyLinks = {
  southward: {
    title: '为什么北方政权常能南下统一？',
    action: '对照南下与北伐',
    image: 'regions/plains-basins.webp',
    format: '地图纪录片',
    sceneCount: 6,
  },
  sichuan: {
    title: '为什么四川容易形成割据政权？',
    action: '重走三次入蜀路',
    image: 'regions/sichuan-basin.webp',
    format: '地图纪录片',
    sceneCount: 6,
  },
  xiangyang: {
    title: '为什么襄阳如此重要？',
    action: '重走襄阳水路',
    image: 'regions/xiangyang-basin.webp',
    format: '地图纪录片',
    sceneCount: 7,
  },
  'marching-army': {
    title: '十万大军，能走多远？',
    action: '推演诸葛亮北伐',
    sceneCount: 6,
    format: '互动推演',
    image: 'expedition/passage.webp',
  },
  'grand-canal': {
    title: '一船粮，几程水',
    action: '运粮进京',
    sceneCount: 6,
    format: '地图纪录片',
    image: 'world/suzhou.webp',
  },
  'nanhai-shipwreck': {
    title: '打开南海Ⅰ号的船舱',
    action: '探索沉船',
    sceneCount: 5,
    format: '文物探索',
    image: 'world/bowls.webp',
  },
  'xinhai-revolution': {
    title: '从武昌起义到清帝退位',
    action: '回看125天',
    sceneCount: 6,
    format: '地图纪录片',
    image: 'archive/xinhai-bond.webp',
  },
  'silk-road': {
    title: '如果你是一名丝路商人',
    action: '带商队过河西',
    sceneCount: 6,
    format: '互动推演',
    image: 'flagship/silk-road-qilian.webp',
  },
  'tang-turning-point': {
    title: '安史之乱，两京如何失守与收复？',
    action: '看两京的攻守',
    sceneCount: 8,
    format: '地图纪录片',
    image: 'regions/plains-cover.webp',
  },
  'tax-money-markets': {
    title: '假如你是一个北宋农民',
    action: '过一季青黄不接',
    sceneCount: 5,
    format: '互动推演',
    image: 'world/rice-harvest.webp',
  },
} as const

export type StoryId = keyof typeof storyLinks
export const civilizationSeries = {
  name: '中国文明的底层逻辑',
  topics: [
    'southward',
    'xiangyang',
    'sichuan',
    'marching-army',
    'silk-road',
    'grand-canal',
    'tax-money-markets',
  ] satisfies StoryId[],
  guide:
    '先看南下和北伐，再沿汉水进襄阳，越过剑门入蜀。试过军队和商队怎样走远路，最后跟着运粮的船，回到借粮过春的农家。',
}

export function seriesEpisode(id: StoryId) {
  const topics: readonly StoryId[] = civilizationSeries.topics
  const index = topics.indexOf(id)
  if (index < 0) return
  return {
    name: civilizationSeries.name,
    topics,
    position: `第 ${index + 1} / ${topics.length} 篇`,
    next: topics.at(index + 1),
  }
}

export function isStory(id: string): id is StoryId {
  return Object.prototype.hasOwnProperty.call(storyLinks, id)
}
export function storyPageTitle(id: StoryId) {
  const { title, format } = storyLinks[id]
  return title + ' · ' + format + ' · 山河纪'
}
export function storyPath(id: StoryId) {
  return 'topics/' + articleSlug(id) + '/explore/'
}

export function storyUrl(id: StoryId, scene?: number, preset?: string) {
  const path = import.meta.env.BASE_URL + storyPath(id)
  return scene ? path + '#' + (preset ? preset + '&' : '') + 'scene=' + scene : path
}
