import { activityAnchor, grainActivityUrl } from '../lib/article-url'
import type { GrainSelection } from './guanzhong-route'
import { articleSlug } from './article-slugs'
import { storyPath, type StoryId } from './topic-stories'

type PlaceTopic = { label: string } & (
  | { id: StoryId; scene: number; preset?: string }
  | { id: string; target: 'activity' | 'diamond-scroll' | number }
  | { id: 'guanzhong'; target: 'activity'; plan: GrainSelection }
)

// Keep the atlas free of the article bodies and story renderers. The tests
// verify the hand-picked scenes and paragraph offsets against those sources.
export const placeTopics = new Map<string, readonly PlaceTopic[]>([
  [
    'dunhuang',
    [
      { label: '跟商队找水', id: 'silk-road', scene: 3, preset: 'water=1&station=3' },
      { label: '读商人的信', id: 'silk-road', target: 'activity' },
      { label: '展开一卷《金刚经》', id: 'buddhist-texts-and-networks', target: 'diamond-scroll' },
    ],
  ],
  [
    'hangzhou',
    [
      {
        label: '从杭州沿运河北上',
        id: 'grand-canal',
        scene: 4,
        preset: 'reach=canal-ming-qing-hangzhou',
      },
    ],
  ],
  [
    'chengdu',
    [
      { label: '看岷山到成都的地形剖面', id: 'sichuan', scene: 1, preset: 'profile=1' },
      { label: '比较三次剑门战事', id: 'sichuan', target: 'activity' },
      { label: '回看成都的保路运动', id: 'xinhai-revolution', scene: 1 },
    ],
  ],
  ['kaifeng', [{ label: '粮船怎样沿汴河进开封？', id: 'grand-canal', target: 0 }]],
  ['beijing', [{ label: '粮到通州，怎样运进大都？', id: 'grand-canal', target: 'activity' }]],
  [
    'changan',
    [
      {
        label: '把江南米改送长安',
        id: 'guanzhong',
        target: 'activity',
        plan: { city: 'changan', method: 'old', condition: 'clear' },
      },
    ],
  ],
  ['luoyang', [{ label: '洛阳交了粮，长安还得找车', id: 'guanzhong', target: 4 }]],
])

export function placeTopicHref(link: PlaceTopic, base: string) {
  if ('plan' in link) return grainActivityUrl(link.plan, base)
  if ('scene' in link) {
    const params = new URLSearchParams(link.preset)
    params.set('scene', String(link.scene))
    return base + storyPath(link.id) + '#' + params
  }
  const anchor =
    link.target === 'diamond-scroll'
      ? link.target
      : link.target === 'activity'
        ? activityAnchor(link.id)
        : 'topic-paragraph-' + link.target
  return base + 'topics/' + articleSlug(link.id) + '/#' + anchor
}
