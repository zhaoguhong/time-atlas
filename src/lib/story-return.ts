import { isStory, storyLinks, storyUrl } from '../data/topic-stories'
import { storyParams } from './story-position'
import { articleUrl } from './article-url'
import type { ReadingArticle } from '../types'

export function storyReturn(topic: ReadingArticle, entry: unknown) {
  if (
    !entry ||
    typeof entry !== 'object' ||
    !('path' in entry) ||
    !('hash' in entry) ||
    !('paragraph' in entry)
  )
    return
  const { id } = topic
  if (
    !isStory(id) ||
    entry.path !== articleUrl(id) ||
    typeof entry.hash !== 'string' ||
    entry.hash.length > 2048 ||
    typeof entry.paragraph !== 'number' ||
    !topic.article.headings?.[entry.paragraph]
  )
    return
  const params = storyParams(id, entry.hash)
  const scene = Number(params.get('scene'))
  const title = topic.storyScenes?.[scene - 1]?.title
  if (!Number.isInteger(scene) || scene < 1 || scene > storyLinks[id].sceneCount || !title) return
  return { paragraph: entry.paragraph, scene, title, href: storyUrl(id) + '#' + params }
}
