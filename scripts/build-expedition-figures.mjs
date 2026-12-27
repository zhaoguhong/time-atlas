import { renderFigures } from './render-topic-figures.mjs'
const ready = '.march-map[data-render="relief"]'
await renderFigures({
  directory: 'public/images/topic-films/expedition',
  entry: 'expedition-chart',
  targets: { passage: ready, divide: ready, camp: ready, 'passage-portrait': ready },
})
