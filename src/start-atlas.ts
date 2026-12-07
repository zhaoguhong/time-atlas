import type { Root } from 'react-dom/client'
import type { TopicAction } from './lib/topic-action'
import catalogUrl from './data/generated/reading-catalog.json?url'
import { fetchJson } from './lib/fetch-json'
import { expandCatalog, type CompactCatalog, type ReadingCatalog } from './data/expand-catalog'

let catalog: Promise<ReadingCatalog> | undefined
export async function startAtlas(action?: TopicAction, root?: Root) {
  catalog ??= fetchJson<CompactCatalog>(catalogUrl)
    .then(expandCatalog)
    .catch((error) => {
      catalog = undefined
      throw error
    })
  const [records, { mountAtlas }] = await Promise.all([catalog, import('./app-entry')])
  mountAtlas(records, root, action)
}
