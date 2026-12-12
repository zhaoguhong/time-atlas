import type { Root } from 'react-dom/client'
import type { TopicAction } from './lib/topic-action'
import catalogUrl from './data/generated/reading-catalog.json?url'
import { fetchJson } from './lib/fetch-json'
import type { CompactCatalog, ReadingCatalog } from './data/expand-catalog'

export class AtlasModuleError extends Error {}

// A failed module import can stay rejected in this document. Keep static reading
// available until the reader chooses to start a fresh module graph.
export function offerReload() {
  document.querySelector('[data-atlas-retry]')?.remove()
  const retry = document.createElement('button')
  retry.dataset.atlasRetry = ''
  retry.textContent = '互动内容未能加载，点此重新打开'
  retry.onclick = () => location.reload()
  document.body.prepend(retry)
  retry.focus({ preventScroll: true })
}

let catalog: Promise<ReadingCatalog> | undefined
export async function startAtlas(action?: TopicAction, root?: Root) {
  const application = import('./app-entry').catch((cause) => {
    throw new AtlasModuleError('Atlas module unavailable', { cause })
  })
  catalog ??= Promise.all([fetchJson<CompactCatalog>(catalogUrl), application])
    .then(([data, { expandCatalog }]) => expandCatalog(data))
    .catch((error) => {
      catalog = undefined
      throw error
    })
  const [records, { mountAtlas }] = await Promise.all([catalog, application])
  mountAtlas(records, root, action)
}
