// Synchronous entry for the data preparation scripts, static pages and their tests.
import compact from './generated/reading-catalog.json'
import { expandCatalog } from './expand-catalog'
export const { events, people, eventById, personById } = expandCatalog(compact)
export type { CatalogEvent, CatalogPerson } from './expand-catalog'
