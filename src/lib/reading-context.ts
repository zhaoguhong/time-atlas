import { seriesFromPath } from './topic-directory'
import { articleIdFromPath, topicDirectoryUrl } from './article-url'
import { recordFromPath } from './record-url'

const contextKey = 'time-atlas:reading-context'
/** Restore this tab's hidden map state on reload, never on a fresh shared visit. */
export function readingContextHash() {
  if (window.location.hash) return window.location.hash
  if (
    window.location.pathname !== topicDirectoryUrl &&
    !seriesFromPath(window.location.pathname) &&
    !articleIdFromPath(window.location.pathname) &&
    !recordFromPath(window.location.pathname)
  )
    return ''
  const entry = window.history?.state?.timeAtlas
  const expectedId = articleIdFromPath(window.location.pathname)
  const record = recordFromPath(window.location.pathname)
  if (entry?.version !== 1) return ''
  if (
    record
      ? entry.view?.selection?.type !== record.type || entry.view?.selection?.id !== record.id
      : entry.view?.mode !== 'tours' || (entry.view.articleId ?? null) !== expectedId
  )
    return ''
  try {
    const saved = JSON.parse(sessionStorage.getItem(contextKey) ?? 'null')
    return saved?.path === window.location.pathname && typeof saved.hash === 'string'
      ? saved.hash
      : ''
  } catch {
    return ''
  }
}
export function saveReadingContext(path: string, hash: string) {
  try {
    sessionStorage.setItem(contextKey, JSON.stringify({ path, hash }))
  } catch {
    /* Storage is optional. */
  }
}
