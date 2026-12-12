import { namesPlace, places, type Place } from './exploration'
import { normalizeSearchText } from './search-text'

// A place card can match a fragment of its description. Expanding that match
// to related records requires a full, unambiguous name from the place archive.
const aliases = new Map<string, Place | undefined>()
export const placeNames = places.map((record) => {
  // In particular, 东京 on its own cannot establish a link to Kaifeng.
  const names = [record.name, ...record.names]
    .filter((name) => namesPlace(name, record))
    .map(normalizeSearchText)
  for (const name of names) {
    if (name.length < 2) continue
    if (aliases.has(name) && aliases.get(name) !== record) aliases.set(name, undefined)
    else aliases.set(name, record)
  }
  return { record, names: [...names, normalizeSearchText(record.modern)] }
})
export const placeBySearchName: ReadonlyMap<string, Place | undefined> = aliases
