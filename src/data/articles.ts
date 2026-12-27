import type { ReadingArticle, Tour } from '../types'
import { topicTours } from './topics'
import { standaloneArticles } from './standalone-articles'
import { eventById } from './catalog'
import { canonicalSources } from './sources'
import { articleGroups, canonicalArticleId, previousMergedArticleGroups } from './article-groups'
import {
  articleEssays,
  focusedEditionTitles,
  previousArticleTitles,
  previousDirectoryQuestions,
  recentArticleTitles,
  retainedGuideEvents,
} from './article-essays'
import { pairedTopics } from './topic-highlights'
import { articleVisuals } from './article-media'
import { articleCovers, filmPreview, topicFilms } from './topic-films'
import { isStory, storyLinks } from './topic-stories'
import { stories } from '../stories/chapters'
import { origins, carriers, supplyNames } from '../lib/expedition'

// The former one-event essay used its own step numbering. Keep that numbering
// when importing saved progress, without publishing another reading page.
const shihaoGuide: Tour = {
  id: 'shihao',
  name: '石壕村的那个夜晚',
  question: '杜甫写《石壕吏》，为什么没记下官吏的一句话？',
  steps: ['early-plus-dufu-three-officers'],
  subtitle: '杜甫与三吏三别',
  description: '相州之败与河阳征役',
  color: '#71836b',
  icon: 'route',
}
const legacyArticles: (Tour | ReadingArticle)[] = [
  ...topicTours,
  ...standaloneArticles,
  shihaoGuide,
]
const legacyById = new Map(legacyArticles.map((article) => [article.id, article]))
const geographicArticles = new Set([
  'southward',
  'sichuan',
  'xiangyang',
  'guanzhong',
  'qin-unification',
  'tang-turning-point',
  'opium-wars',
  'xinhai-revolution',
  'mongol-conquests',
  'silk-road',
  'grand-canal',
  'age-of-exploration',
  'west-asian-urban-worlds',
])
const explanatoryArticles = new Set([
  'chinese-literature-and-performance',
  'writing-and-knowledge',
  'tax-money-markets',
  'observing-sky-measuring-position',
])
const readingPairs = [
  ['southward', 'sichuan'],
  ['southward', 'xiangyang'],
  ['guanzhong', 'grand-canal'],
  ['guanzhong', 'tang-turning-point'],
  ['southward', 'qin-unification'],
  ['sichuan', 'marching-army'],
  ['marching-army', 'grand-canal'],
  ['marching-army', 'mongol-conquests'],
  ['buddhist-texts-and-networks', 'silk-road'],
  ['opium-wars', 'xinhai-revolution'],
  ['age-of-exploration', 'silk-road'],
] as const
const unique = <T>(values: T[]) => [...new Set(values)]

const storySearchTerms: Record<keyof typeof storyLinks, string[]> = {
  southward: [
    '南北统一',
    '北方统一南方',
    '中国统一',
    '北方政权南下',
    '南征',
    '南下统一',
    '长江天险',
    '长江是屏障还是水路',
    '明朝北伐',
    '徐达北伐',
    '朱元璋北伐',
    '赤壁之战',
    '晋灭吴',
    '西晋灭吴',
    '隋灭陈',
    '北方骑兵',
    '南方统一北方',
    '北方政权为什么容易南下',
    '三国归一',
  ],
  sichuan: [
    '四川',
    '蜀道',
    '剑阁',
    '金牛道',
    '巴蜀',
    '刘备入蜀',
    '姜维',
    '邓艾偷渡阴平',
    '魏灭蜀汉',
    '后唐伐蜀',
    '后蜀',
    '宋灭后蜀',
    '四川盆地',
    '蜀道难',
    '割据政权',
    '剑门关',
  ],
  xiangyang: [
    '襄阳',
    '襄樊',
    '汉水',
    '汉江',
    '围城',
    '襄阳保卫战',
    '蒙古灭宋',
    '元灭南宋',
    '南阳盆地',
    '岳飞北伐',
    '关羽北伐',
  ],
  'marching-army': [
    storyLinks['marching-army'].title.replace('十万', '10万'),
    '蜀道',
    '粮草',
    '粮道',
    '军粮',
    '五丈原',
    '运粮',
    '行军',
    '运夫',
    '回程',
    ...origins.map(({ name }) => name),
    ...carriers.map(({ name }) => name),
    ...supplyNames,
  ],
  'nanhai-shipwreck': [
    ...['一', '1'].map((n) => storyLinks['nanhai-shipwreck'].title.replace('Ⅰ', n)),
    '艉尖舱',
    '船尾结构',
    '铁条',
    '银铤',
  ],
  'grand-canal': ['京杭大运河'],
  'xinhai-revolution': ['一百二十五天'],
  'silk-road': [
    '河西走廊',
    '商旅',
    '驼队',
    '丝路商人',
    '绿洲补给',
    '酒泉',
    '张掖',
    '武威',
    '祁连山',
  ],
  'tang-turning-point': [
    '从相州到石壕村',
    '跟杜甫读战局',
    '石壕村一夜与安史之乱：大唐帝国如何转折',
    '安史之乱的战火，怎样烧到了石壕村？',
    '石壕村',
    '石壕吏',
    '安史之乱',
    '邺城之战',
    '相州之战',
    '杜甫',
    '三吏三别',
    '郭子仪',
  ],
  'tax-money-markets': ['青苗法', '春借秋还', '北宋农民', '春荒', '粮食', '还贷', '粮价', '欠收'],
}

function storySources(id: string) {
  return isStory(id)
    ? stories[id].sources.map(({ label, href, detail }) => ({
        title: label,
        url: href,
        note: detail,
      }))
    : []
}

function originalsFor(id: string, aliases: readonly string[]) {
  return [id, ...aliases].flatMap((key) => {
    const original = legacyById.get(key)
    if (!original && (key !== id || !articleEssays[id]))
      throw new Error(`Missing legacy article: ${key}`)
    return original ? [original] : []
  })
}

/** Canonical guides keep all explicitly associated events; old guides remain addressable. */
function createArticleGuide([id, ...aliases]: readonly string[]): Tour[] {
  const originals = originalsFor(id, aliases).filter(
    (original): original is Tour => 'steps' in original,
  )
  const essay = articleEssays[id]
  if (!essay) throw new Error(`Missing authored essay: ${id}`)
  const steps = unique([
    ...(essay.focusedGuide ? [] : originals.flatMap((original) => original.steps)),
    ...(retainedGuideEvents[id] ?? []),
    ...(essay.eventIds ?? []),
    ...(essay.chapters ?? []).map((chapter) => chapter.eventId),
  ])
  if (!steps.length) return []
  for (const eventId of steps)
    if (!eventById.has(eventId)) throw new Error(`Unknown article event: ${id}/${eventId}`)
  steps.sort((a, b) => eventById.get(a)!.year - eventById.get(b)!.year)
  const chapters = new Map(
    [...originals, essay].flatMap((original) =>
      (original.chapters ?? []).map((chapter) => [chapter.eventId, chapter] as const),
    ),
  )
  return [
    {
      ...originals[0],
      id,
      name: essay.name,
      description: essay.description,
      subtitle: `${steps.length} 则相关史事`,
      color: essay.color ?? originals[0]?.color ?? '#71836b',
      icon: essay.icon ?? originals[0]?.icon ?? 'route',
      subject: essay.subject ?? originals[0]?.subject,
      steps,
      chapters: steps.map(
        (eventId) =>
          chapters.get(eventId) ?? {
            eventId,
            explanation: '',
            mapReading: '',
          },
      ),
      routeIds: unique(originals.flatMap((original) => original.routeIds ?? [])),
      sources: canonicalSources([
        ...originals.flatMap((original) => original.sources ?? []),
        ...(essay.sources ?? []),
        ...storySources(id),
      ]),
    },
  ]
}
export const articleGuides: Tour[] = articleGroups.flatMap(createArticleGuide)
const currentIds = new Set(articleGuides.map((guide) => guide.id))
const previousGuides = previousMergedArticleGroups
  .filter(([id]) => !currentIds.has(id))
  .flatMap(createArticleGuide)
const mergedGuideIds = new Set([...articleGuides, ...previousGuides].map((guide) => guide.id))
/** Read older event marks against their full former membership before migrating them. */
export const articleTourCatalog: Tour[] = [
  ...articleGuides,
  ...previousGuides,
  shihaoGuide,
  ...topicTours.filter((guide) => !mergedGuideIds.has(guide.id)),
]
const guideById = new Map(articleGuides.map((guide) => [guide.id, guide]))

export const readingArticles: ReadingArticle[] = articleGroups.map(([id, ...aliases]) => {
  const originals = originalsFor(id, aliases)
  const base = originals[0]
  const essay = articleEssays[id]
  if (!essay) throw new Error(`Missing authored essay: ${id}`)
  const guide = guideById.get(id)
  const paragraphs: string[] = []
  let directorySection: ReadingArticle['directorySection']
  const headings: Record<number, string> = {}
  const searchSections: NonNullable<ReadingArticle['searchSections']> = []
  const mapStops: NonNullable<ReadingArticle['article']['mapStops']> = []
  const maps: NonNullable<ReadingArticle['article']['maps']> = []
  const media: NonNullable<ReadingArticle['article']['media']> = []
  const visuals = articleVisuals[id] ?? []
  for (const section of essay.sections) {
    const sectionStart = paragraphs.length
    if (section.directoryQuestion)
      directorySection = { question: section.directoryQuestion, paragraph: sectionStart }
    headings[sectionStart] = section.title
    const keywords = unique([
      ...(section.keywords ?? []),
      ...(section.map?.places?.map((place) => place.name) ?? []),
      ...(section.directoryQuestion ? [section.directoryQuestion] : []),
    ])
    searchSections.push({
      paragraph: sectionStart,
      title: section.title,
      keywords: keywords.length ? keywords : undefined,
      supplement: section.supplement,
      events: section.eventLinks?.map((link) => link.label),
    })
    paragraphs.push(...section.paragraphs)
    const afterParagraph = paragraphs.length - 1
    mapStops.push(...(section.eventLinks ?? []).map((link) => ({ ...link, afterParagraph })))
    media.push(
      ...visuals
        .filter((visual) => visual.section === section.title)
        .map((visual) => ({
          ...visual.media,
          afterParagraph:
            visual.paragraph === undefined ? afterParagraph : sectionStart + visual.paragraph,
        })),
    )
    if (section.map) maps.push({ ...section.map, afterParagraph })
    media.push(...(section.media ?? []).map((image) => ({ ...image, afterParagraph })))
  }
  return {
    id,
    legacyIds: aliases.slice(),
    question: essay.question,
    directorySection,
    cover: articleCovers[id] ?? {
      id: id + '-poster',
      src: filmPreview(id, 0),
      width: 480,
      height: 270,
      alt: topicFilms[id].shots[0].alt,
      caption: topicFilms[id].title,
      credit: topicFilms[id].credit,
      sourceUrl: topicFilms[id].sourceUrl,
    },
    pairedReading: pairedTopics.flatMap(({ name, topics, prompts, guide }) => {
      const index = topics.indexOf(id)
      if (index < 0) return []
      const other = 1 - index
      return [{ name, guide, id: topics[other], prompt: prompts[other], next: index === 0 }]
    })[0],
    relatedArticles: readingPairs
      .filter((pair) => pair.some((key) => key === id))
      .map((pair) => {
        const other = pair[0] === id ? pair[1] : pair[0]
        return { id: other, name: articleEssays[other].name }
      }),
    searchSections,
    storyScenes: isStory(id)
      ? stories[id].scenes.map(({ stamp, title, keywords }) => ({ stamp, title, keywords }))
      : undefined,
    storyTerms: isStory(id)
      ? unique([
          storyLinks[id].title,
          storyLinks[id].action,
          storyLinks[id].format,
          ...storySearchTerms[id],
        ])
      : undefined,
    // Former titles remain searchable. Retired blurbs and headings can describe
    // a completely different subject from the article that replaced them.
    searchTerms: unique(
      [
        previousDirectoryQuestions[id],
        focusedEditionTitles[id],
        recentArticleTitles[id],
        ...[id, ...aliases].flatMap((key) => [
          previousArticleTitles[key],
          recentArticleTitles[key],
          focusedEditionTitles[key],
          previousDirectoryQuestions[key],
        ]),
        ...(id === 'age-of-exploration'
          ? ['船上正午，港口几点？', '航海钟', '经度', '大洋上的方向']
          : []),
        ...originals.flatMap((original) => [original.name, original.question]),
      ].filter((term): term is string => !!term),
    ),
    name: essay.name,
    subtitle: '历史专题读本',
    description: essay.description,
    subject: essay.subject ?? base?.subject ?? '重大历史转折',
    color: essay.color ?? base?.color ?? '#71836b',
    icon: essay.icon ?? base?.icon ?? 'route',
    introduction: essay.introduction,
    conclusion: essay.conclusion,
    guideId: guide?.id,
    relatedEventIds: explanatoryArticles.has(id) ? undefined : guide?.steps,
    mapOverview: geographicArticles.has(id) || undefined,
    routeIds: guide?.routeIds?.length ? guide.routeIds : undefined,
    sources: canonicalSources([
      ...(essay.sources ?? []),
      ...storySources(id),
      ...originals.flatMap((original) =>
        (original.sources ?? []).map((source) => ({
          ...source,
          note: source.note ? `既有专题的来源记录：${source.note}` : undefined,
        })),
      ),
    ]),
    article: {
      paragraphs,
      headings,
      supplements: searchSections.filter((section) => section.supplement).map((s) => s.paragraph),
      mapStops: mapStops.length ? mapStops : undefined,
      maps: maps.length ? maps : undefined,
      media: media.length ? media : undefined,
    },
  }
})

export const articleById = new Map(readingArticles.map((article) => [article.id, article]))
export { canonicalArticleId }
