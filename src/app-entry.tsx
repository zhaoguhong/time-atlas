import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { CatalogContext } from './data/catalog-context'
import type { ReadingCatalog } from './data/expand-catalog'
import './atlas-styles'
import type { TopicAction } from './lib/topic-action'
export { expandCatalog } from './data/expand-catalog'

export function mountAtlas(
  catalog: ReadingCatalog,
  root = createRoot(document.getElementById('root')!),
  action?: TopicAction,
) {
  root.render(
    <React.StrictMode>
      <CatalogContext.Provider value={catalog}>
        <App topicAction={action} />
      </CatalogContext.Provider>
    </React.StrictMode>,
  )
}
