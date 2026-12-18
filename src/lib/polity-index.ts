import type { Dynasty } from '../types'

/** Keep the exact upstream name and the archive's own years as separate constraints. */
export function indexPolities<T extends Pick<Dynasty, 'id' | 'mapNames' | 'from' | 'to'>>(
  records: readonly T[],
) {
  const byMapName = new Map<string, T[]>()
  for (const record of records) {
    for (const name of record.mapNames) {
      const matches = byMapName.get(name) ?? []
      matches.push(record)
      byMapName.set(name, matches)
    }
  }
  return {
    byId: new Map(records.map((record) => [record.id, record])),
    forMap: (name: string, year: number) =>
      byMapName.get(name)?.find((record) => record.from <= year && record.to >= year),
  }
}
