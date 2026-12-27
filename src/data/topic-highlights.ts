import { civilizationSeries } from './topic-stories'

/** One primary subject per essay. The first format is its main reading experience. */
export const topicSubjects = ['山河与交通', '战争与变局', '制度与社会', '生产与贸易', '知识与文化']
export const topicFormats = ['地图纪录片', '互动推演', '人文故事', '深度阅读'] as const
type TopicFormat = (typeof topicFormats)[number]

interface Highlight {
  action: string
  inlineAction?: string
  formats: [TopicFormat, '文物探索'] | [TopicFormat]
}

export const highlights: Record<string, Highlight> = {
  guanzhong: { action: '比较两京粮路', formats: ['互动推演'] },
  southward: {
    action: '对照南下与北伐',
    inlineAction: '看长江上的三场仗',
    formats: ['地图纪录片'],
  },
  sichuan: {
    action: '重走三次入蜀路',
    inlineAction: '比较三次剑门战事',
    formats: ['地图纪录片'],
  },
  xiangyang: {
    action: '重走襄阳水路',
    inlineAction: '拆看两城浮桥',
    formats: ['地图纪录片'],
  },
  'marching-army': { action: '推演诸葛亮北伐', formats: ['互动推演'] },
  'qin-unification': { action: '查三封秦朝公文', formats: ['人文故事', '文物探索'] },
  'tang-turning-point': {
    action: '看两京的攻守',
    formats: ['地图纪录片'],
  },
  'opium-wars': { action: '走进马尾船厂', formats: ['深度阅读'] },
  'xinhai-revolution': { action: '回看这125天', formats: ['地图纪录片'] },
  'silk-road': {
    action: '带商队过河西',
    inlineAction: '沿丝路读信',
    formats: ['互动推演', '文物探索'],
  },
  'mongol-conquests': { action: '跟使者换马', formats: ['互动推演', '文物探索'] },
  'age-of-exploration': { action: '比较远航路线', formats: ['深度阅读'] },
  'buddhist-texts-and-networks': { action: '比较两代译文', formats: ['人文故事', '文物探索'] },
  'porcelain-world': { action: '辨认瓷上纹章', formats: ['人文故事', '文物探索'] },
  'qiaopi-remittances': { action: '追踪一笔汇款', formats: ['人文故事', '文物探索'] },
  'nanhai-shipwreck': { action: '探索沉船', formats: ['人文故事', '文物探索'] },
  'constitutions-rights-and-participation': { action: '对读三份文献', formats: ['深度阅读'] },
  'industry-transport-and-life': { action: '追踪一匹棉布', formats: ['深度阅读'] },
  'world-wars': { action: '对读和约条文', formats: ['深度阅读'] },
  'grand-canal': { action: '运一批粮食进京', formats: ['地图纪录片'] },
  'tax-money-markets': {
    action: '过一季青黄不接',
    inlineAction: '算一笔农家账',
    formats: ['互动推演'],
  },
  'west-asian-urban-worlds': { action: '比较三座古城', formats: ['深度阅读', '文物探索'] },
}

/** Each half has its own sources and timeline. The other activity is the next stop. */
export const pairedTopics = [
  {
    slug: 'dispatches',
    name: '千里传书',
    topics: ['qin-unification', 'mongol-conquests'],
    prompts: ['查一份秦简上的收件与回报日期', '替元代使者安排下一站的马匹'],
    guide: '秦代县吏等不到回信，元代使者等不到马。沿途谁来承担这些差事？',
  },
  {
    slug: 'porcelain',
    name: '瓷器的海上生意',
    topics: ['nanhai-shipwreck', 'porcelain-world'],
    prompts: ['从一船南宋瓷货里寻找年代线索', '把欧洲订货人的纹章与瓷器对照'],
    guide: '从南宋沉船读出当年的货物，再到几百年后的景德镇，追一张欧洲订单。',
  },
]

export const topicSeries = [
  {
    slug: 'civilization',
    ...civilizationSeries,
    topics: [...civilizationSeries.topics] as string[],
  },
  ...pairedTopics,
  {
    slug: 'routes',
    name: '山河之间',
    guide:
      '先跟着漕船去北京，再看军粮怎样翻过秦岭，江南米又怎样运进长安。走到丝路和海上，商人在哪里停下脚步？',
    topics: [
      'grand-canal',
      'marching-army',
      'guanzhong',
      'silk-road',
      'mongol-conquests',
      'age-of-exploration',
      'west-asian-urban-worlds',
    ],
  },
  {
    slug: 'daily-life',
    name: '古人的一天',
    guide: '跟隶臣送一份公文，算一户农家的收支。也可以从侨批里的汇款和景德镇的瓷壶读起。',
    topics: ['qin-unification', 'tax-money-markets', 'qiaopi-remittances', 'porcelain-world'],
  },
  {
    slug: 'objects',
    name: '一件文物的世界史',
    guide: '从沉船、瓷器和信件里找出发地和收件人，再看一面通行牌和一卷书，曾经靠谁传到远方。',
    topics: [
      'nanhai-shipwreck',
      'porcelain-world',
      'silk-road',
      'qiaopi-remittances',
      'buddhist-texts-and-networks',
      'mongol-conquests',
    ],
  },
  {
    slug: 'technology',
    name: '改变世界的技术',
    guide:
      '航海者怎样测经度，雕版怎样印书，工厂怎样纺纱？再到船厂和运河看看，人们怎样把技术用在水上。',
    topics: [
      'age-of-exploration',
      'buddhist-texts-and-networks',
      'industry-transport-and-life',
      'opium-wars',
      'grand-canal',
    ],
  },
]

export type TopicSeries = (typeof topicSeries)[number]

export function seriesPath(series: TopicSeries) {
  return 'topics/series/' + series.slug + '/'
}

/** The small cover is a separately framed map without text near its edges. */
export const portraitCovers: Partial<Record<string, string>> = {
  southward: 'regions/plains-portrait.webp',
  sichuan: 'regions/sichuan-portrait.webp',
  xiangyang: 'regions/xiangyang-portrait.webp',
  'marching-army': 'expedition/passage-portrait.webp',
}

/** Film stills supply the fallback. On terrain covers the same scene is
 * also rendered without place labels that would run under the headline. */
export const featuredTopics = [
  {
    id: 'southward',
    image: 'regions/plains-basins.webp',
    art: 'regions/plains-cover.webp',
    pairedCover: 'images/topic-films/previews/southward-2.webp',
    title: ['为什么北方政权', '常能南下统一？'],
    label: '长江与南北',
  },
  {
    id: 'porcelain-world',
    image: 'flagship/porcelain-company.webp',
    title: ['瓷器上的订货人'],
    label: '外销瓷',
  },
  {
    id: 'age-of-exploration',
    image: 'world/strait.webp',
    title: ['借着风，绕过半个地球'],
    label: '大航海',
  },
  {
    id: 'sichuan',
    image: 'regions/sichuan-basin.webp',
    art: 'regions/sichuan-cover.webp',
    pairedCover: 'images/topic-films/previews/sichuan-2.webp',
    title: ['剑门守得住吗？'],
    label: '三次入蜀',
  },
  {
    id: 'xiangyang',
    image: 'regions/xiangyang-basin.webp',
    art: 'regions/xiangyang-cover.webp',
    pairedCover: 'images/topic-films/previews/xiangyang-3.webp',
    title: ['为什么襄阳', '如此重要？'],
    label: '汉水双城',
  },
  {
    id: 'silk-road',
    image: 'flagship/silk-road-qilian.webp',
    pairedCover: 'images/topic-films/previews/silk-road-2.webp',
    title: ['带一队商旅，', '过河西走廊'],
    label: '丝绸之路',
  },
  {
    id: 'tang-turning-point',
    image: 'regions/plains-cover.webp',
    pairedCover: 'images/topic-films/previews/tang-turning-point-2.webp',
    title: ['安史之乱', '两京的攻守'],
    label: '长安与洛阳',
  },
  {
    id: 'opium-wars',
    image: 'archive/foochow-yard.webp',
    title: ['马尾船厂的水师'],
    label: '晚清海防',
  },
  {
    id: 'qiaopi-remittances',
    image: 'archive/qiaopi-harbour.webp',
    title: ['侨批，家书与汇款'],
    label: '一封银信',
  },
  {
    id: 'guanzhong',
    image: 'regions/guanzhong-old-road.webp',
    title: ['长安和洛阳，', '运粮差在哪？'],
    label: '两京粮路',
  },
  {
    id: 'tax-money-markets',
    image: 'world/rice-harvest.webp',
    title: ['春借秋还的代价'],
    label: '青苗钱',
  },
  {
    id: 'xinhai-revolution',
    image: 'archive/xinhai-bond.webp',
    pairedCover: 'images/topic-films/previews/xinhai-revolution-2.webp',
    title: ['从武昌到北京'],
    label: '辛亥革命',
  },
  {
    id: 'marching-army',
    image: 'expedition/passage.webp',
    pairedCover: 'images/topic-films/previews/marching-army-3.webp',
    title: ['十万大军，', '能走多远？'],
    label: '诸葛亮北伐',
  },
  {
    id: 'grand-canal',
    image: 'world/suzhou.webp',
    title: ['粮船怎样进京？'],
    label: '大运河',
  },
  {
    id: 'nanhai-shipwreck',
    image: 'world/bowls.webp',
    title: ['船舱里的瓷器'],
    label: '南宋沉船',
  },
]

export const featureGroups = [
  ['marching-army', 'guanzhong', 'nanhai-shipwreck'],
  ['xiangyang', 'grand-canal', 'tax-money-markets'],
  ['silk-road', 'xinhai-revolution', 'sichuan'],
  ['tang-turning-point', 'opium-wars', 'qiaopi-remittances'],
  ['southward', 'age-of-exploration', 'porcelain-world'],
].map((ids) => ids.map((id) => featuredTopics.find((topic) => topic.id === id)!))
