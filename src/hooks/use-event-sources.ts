import sourceIndexUrl from '../data/generated/reading-sources.json?url'
import type { Source } from '../types'
import { createReadingIndex } from './use-reading-index'

const useSourceIndex = createReadingIndex(
  sourceIndexUrl,
  (data): data is Record<string, Source[]> =>
    !!data &&
    typeof data === 'object' &&
    !Array.isArray(data) &&
    Object.values(data).every(Array.isArray),
)

export function useEventSources(eventIds: string[]) {
  const { index, ...state } = useSourceIndex(eventIds.length > 0)
  return { ...state, sources: eventIds.flatMap((id) => index?.[id] ?? []) }
}
