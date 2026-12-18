import { expect, it } from 'vitest'
import { dynasties as fullDynasties, dynastyForMap as fullDynastyForMap } from '../data/dynasties'
import {
  worldPolities as fullWorld,
  worldPolityForMap as fullWorldForMap,
} from '../data/world-polities'
import {
  dynasties,
  worldPolities,
  dynastyForMap,
  worldPolityForMap,
  type PolityText,
} from '../data/polity-catalog'
import polityText from '../data/generated/polity-reading.json'

it('reconstructs every archive exactly and keeps the original map alias and date gates', () => {
  const text: Record<string, PolityText> = polityText
  expect(Object.keys(text)).toHaveLength(fullDynasties.length + fullWorld.length)
  for (const [catalog, originals, forMap, originalForMap] of [
    [dynasties, fullDynasties, dynastyForMap, fullDynastyForMap],
    [worldPolities, fullWorld, worldPolityForMap, fullWorldForMap],
  ] as const) {
    expect(catalog.map((record) => ({ ...record, ...text[record.id] }))).toEqual(originals)
    for (const record of catalog) {
      expect(record).not.toHaveProperty('context')
      expect(record).not.toHaveProperty('sections')
      expect(record.sources.length).toBeGreaterThan(0)
      for (const name of record.mapNames) {
        for (const year of [record.from, record.to]) {
          expect(forMap(name, year)?.id).toBe(originalForMap(name, year)?.id)
        }
      }
    }
  }
})
