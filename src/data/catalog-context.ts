import { createContext, useContext } from 'react'
import type { ReadingCatalog } from './expand-catalog'

export const CatalogContext = createContext<ReadingCatalog | null>(null)
export function useReadingCatalog() {
  const catalog = useContext(CatalogContext)
  if (!catalog) throw new Error('Missing reading catalog')
  return catalog
}
