import { createRoot } from 'react-dom/client'
import ReadingSupplement from './components/ReadingSupplement'
import { supplementaryActivities } from './data/article-activities'
import './reading-supplement.css'

export function mountReadingSupplement(container: HTMLElement) {
  const id = container.dataset.readingSupplement
  if (!id || !supplementaryActivities.has(id)) return
  createRoot(container).render(<ReadingSupplement id={id} />)
}
