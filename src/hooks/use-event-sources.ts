import sourceFiles from '../data/generated/reading-sources.json'
import type { Source } from '../types'
import { createReadingResource, useReadingResource } from './use-reading-index'

type SourceIndex = Record<string, Source[]>
const hashes: Record<string, string> = sourceFiles
const resources = new Map<string, ReturnType<typeof createReadingResource<SourceIndex>>>()

function validSource(value: unknown): value is Source {
  if (!value || typeof value !== 'object') return false
  const { title, url, note } = value as Source
  return (
    typeof title === 'string' &&
    !!title.trim() &&
    typeof url === 'string' &&
    !!url.trim() &&
    (note === undefined || typeof note === 'string')
  )
}

function sourceResource(group: string, ids: string[]) {
  const hash = hashes[group]
  if (!hash || !ids.length) return
  let resource = resources.get(hash)
  if (!resource) {
    const path = `${import.meta.env.BASE_URL}data/reading-sources/reading-sources-${hash}.json`
    const expected = new Set(ids)
    resource = createReadingResource(path, (data): data is SourceIndex => {
      if (!data || typeof data !== 'object' || Array.isArray(data)) return false
      const records = Object.entries(data)
      return (
        records.length === expected.size &&
        records.every(
          ([id, sources]) =>
            expected.has(id) &&
            Array.isArray(sources) &&
            sources.length > 0 &&
            sources.every(validSource),
        )
      )
    })
    resources.set(hash, resource)
  }
  return resource
}

export function useEventSources(group: string, eventIds: string[]) {
  const { index, ...state } = useReadingResource(
    sourceResource(group, eventIds),
    eventIds.length > 0,
  )
  return { ...state, sources: eventIds.flatMap((id) => index?.[id] ?? []) }
}
