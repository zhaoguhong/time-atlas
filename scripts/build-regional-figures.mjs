import { renderFigures } from './render-topic-figures.mjs'
const ready = '.story-map[data-render="relief"]'
const targets = {
  'guanzhong-luoyang': '.guanzhong-map-ready',
  'guanzhong-old-road': '.guanzhong-map-ready',
  'guanzhong-relay': '.guanzhong-map-ready',
  'plains-portrait': ready,
  'sichuan-portrait': ready,
  'xiangyang-portrait': ready,
  'plains-cover': ready,
  'sichuan-cover': ready,
  'xiangyang-cover': ready,
  'plains-basins': ready,
  'plains-households': ready,
  'plains-east': ready,
  'plains-north': ready,
  'sichuan-basin': ready,
  'sichuan-detour': ready,
  'sichuan-reinforce': ready,
  'xiangyang-basin': ready,
  'xiangyang-bridge': '.twin-cities',
  'xiangyang-boats': ready,
}
const selected = process.argv.slice(2)
for (const id of selected) if (!Object.hasOwn(targets, id)) throw new Error('Unknown figure ' + id)
await renderFigures({
  directory: 'public/images/topic-films/regions',
  entry: 'regional-chart',
  scale: 2,
  targets: selected.length ? Object.fromEntries(selected.map((id) => [id, targets[id]])) : targets,
})
