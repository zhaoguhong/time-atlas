/** The static reader shares these fields without loading React or the topic catalog. */
export const preferencesKey = 'time-atlas:v1'
export const readingKey = 'time-atlas:reading:v2'
const legacyReadingKey = 'time-atlas:reading:v1'

export interface RecentReading {
  key: string
  title: string
  hash: string
}

function storedObject(key: string): Record<string, unknown> | undefined {
  try {
    const data = JSON.parse(localStorage.getItem(key) ?? 'null')
    if (data && typeof data === 'object' && !Array.isArray(data)) return data
  } catch {
    // A damaged entry or blocked storage must not disable the reader.
  }
}

export function readStoredPreferences() {
  const raw = storedObject(preferencesKey)
  const bookmarks = raw?.bookmarks
  return {
    ...raw,
    bookmarks: Array.isArray(bookmarks)
      ? bookmarks.filter((key): key is string => typeof key === 'string')
      : [],
  } as Record<string, unknown> & { bookmarks: string[] }
}

export function saveBookmarks(bookmarks: string[]) {
  try {
    localStorage.setItem(preferencesKey, JSON.stringify({ ...readStoredPreferences(), bookmarks }))
    return true
  } catch {
    return false
  }
}

export function isRecentReading(entry: unknown): entry is RecentReading {
  if (!entry || typeof entry !== 'object') return false
  const { key, title, hash } = entry as Partial<RecentReading>
  return (
    typeof key === 'string' &&
    typeof title === 'string' &&
    typeof hash === 'string' &&
    /^(?:#|\/(?!\/))/.test(hash) &&
    !/[\\\u0000-\u001f]/.test(hash)
  )
}

export function recentReadings(value: unknown): RecentReading[] {
  if (!Array.isArray(value)) return []
  const recent: RecentReading[] = []
  const seen = new Set<string>()
  for (const item of value) {
    if (!isRecentReading(item) || seen.has(item.key)) continue
    const { key, title, hash } = item
    seen.add(key)
    recent.push({ key, title, hash })
    if (recent.length === 12) break
  }
  return recent
}

export function addRecent(recent: RecentReading[], item: RecentReading) {
  return [item, ...recent.filter(({ key }) => key !== item.key)].slice(0, 12)
}

export function readStoredProgress() {
  const current = storedObject(readingKey)
  // Older lightweight readers created v2 with just "recent" before the first
  // visit to a catalog-aware page. Only the catalog can migrate v1 step IDs.
  const legacy = !current?.topics && storedObject(legacyReadingKey)
  const recent = recentReadings(current?.recent)
  if (legacy)
    return {
      legacy: true,
      topics: legacy.topics,
      // Keep the old event anchors available to decodeProgress even when
      // twelve newer visits already fill the visible list.
      recent: [...recent, ...recentReadings(legacy.recent)],
    }
  return { legacy: false, topics: current?.topics, recent }
}

export function rememberRecord(item: RecentReading) {
  const { legacy, topics, recent } = readStoredProgress()
  const data = {
    topics: legacy ? undefined : topics,
    recent: addRecent(recentReadings(recent), item),
  }
  localStorage.setItem(readingKey, JSON.stringify(data))
}
