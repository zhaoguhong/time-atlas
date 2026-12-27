import './stories.css'
import { createRoot } from 'react-dom/client'
import { isStory, storyLinks, storyPageTitle, storyPath, type StoryId } from '../data/topic-stories'
import { siteBase } from '../lib/article-url'
import { StoryReader, type StoryRenderer } from './StoryReader'
const editions: Record<StoryId, () => Promise<StoryRenderer>> = {
  southward: async () => (await import('./Southward')).southwardStory,
  sichuan: async () => (await import('./Sichuan')).sichuanStory,
  xiangyang: async () => (await import('./Xiangyang')).xiangyangStory,
  'silk-road': async () => (await import('./Caravan')).caravanStory,
  'tang-turning-point': async () => (await import('./Shihao')).shihaoStory,
  'tax-money-markets': async () => (await import('./Harvest')).harvestStory,
  'marching-army': async () => (await import('./Expedition')).expeditionStory,
  'grand-canal': async () => (await import('./Canal')).canalStory,
  'nanhai-shipwreck': async () => (await import('./Wreck')).wreckStory,
  'xinhai-revolution': async () => (await import('./Xinhai')).xinhaiStory,
}

export async function mountStory(path: string) {
  const id = Object.keys(storyLinks)
    .filter(isStory)
    .find((key) => siteBase + storyPath(key) === path)
  const root = document.getElementById('root')!
  if (!id) {
    const link = document.createElement('a')
    link.href = siteBase + 'topics/'
    link.textContent = '返回历史专题'
    root.replaceChildren(link)
    return
  }
  document.title = storyPageTitle(id)
  const render = await editions[id]()
  createRoot(root).render(<StoryReader id={id} render={render} />)
}
