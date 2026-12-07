import { createRoot } from 'react-dom/client'
import TopicExperimentPage from './components/TopicExperimentPage'
import type { TopicExperiment } from './data/topic-experiments'

export function mountExperiment(experiment: TopicExperiment) {
  // Vite serves the generic HTML shell on direct development visits.
  if (import.meta.env.DEV) {
    const title = `${experiment.title} · 山河纪`
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')!
    canonical.href = new URL(`${import.meta.env.BASE_URL}${experiment.path}`, canonical.href).href
    document.title = title
    for (const [selector, content] of [
      ['meta[name="description"]', experiment.description],
      ['meta[property="og:title"]', title],
      ['meta[property="og:description"]', experiment.description],
      ['meta[property="og:url"]', canonical.href],
    ])
      document.querySelector(selector)?.setAttribute('content', content)
  }
  createRoot(document.getElementById('root')!).render(
    <TopicExperimentPage kind={experiment.kind} />,
  )
}
