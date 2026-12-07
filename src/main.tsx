import { setupReader } from './reader'
import { topicExperiments } from './data/topic-experiments'
import { startAtlas } from './start-atlas'
import './reader.css'

const reader = document.querySelector<HTMLElement>('[data-static-reader]')
const topic = document.querySelector<HTMLScriptElement>('#reading-topic')
const { retryAtlasCanvas, ...historyState } = history.state ?? {}
if (retryAtlasCanvas) history.replaceState(historyState, '')
const path = location.pathname.replace(/(?:\/index\.html|\/)?$/, '/')
const experiment = Object.values(topicExperiments).find(
  ({ path: relative }) => path === `${import.meta.env.BASE_URL}${relative}`,
)
if (experiment)
  void import('./topic-experiment-entry').then(({ mountExperiment }) => mountExperiment(experiment))
else if (reader) {
  if (retryAtlasCanvas) void startAtlas().catch(() => setupReader(reader, startAtlas))
  else setupReader(reader, startAtlas)
} else if (topic) void import('./topic-entry').then(({ mountTopic }) => mountTopic(topic))
else {
  async function launch() {
    try {
      await startAtlas()
    } catch {
      const root = document.getElementById('root')!
      const retry = document.createElement('button')
      retry.textContent = '地图未能加载，点击重试'
      retry.onclick = () => {
        retry.disabled = true
        void launch()
      }
      root.querySelector('[data-atlas-retry]')?.remove()
      retry.dataset.atlasRetry = ''
      root.prepend(retry)
      retry.focus()
    }
  }
  void launch()
}
