import { useCallback, useEffect, useRef, useState } from 'react'
import { canonicalArticleId } from '../data/article-groups'
import { consolidateArticleProgress, consolidateBookmarks } from '../lib/article-migration'
import { readProgress, writeProgress, type ReadingProgress } from '../lib/reading-progress'
import {
  preferencesKey,
  readingKey,
  readStoredPreferences,
  saveBookmarks,
} from '../lib/reading-storage'

function loadBookmarks() {
  return consolidateBookmarks(readStoredPreferences().bookmarks, canonicalArticleId)
}

/** Storage events refresh the view only. A user action reads the latest value
 * before writing, even if another tab's notification hasn't arrived yet. */
function useReadingValue<T>(key: string, load: () => T, save: (value: T) => boolean) {
  const [value, setValue] = useState(load)
  const unsaved = useRef<T | null>(null)
  useEffect(() => {
    const refresh = () => {
      if (unsaved.current === null) {
        const next = load()
        setValue((old) => (JSON.stringify(old) === JSON.stringify(next) ? old : next))
      }
    }
    const changed = (event: StorageEvent) => {
      if (event.key === key || event.key === null) refresh()
    }
    const restored = (event: PageTransitionEvent) => {
      if (event.persisted) refresh()
    }
    window.addEventListener('storage', changed)
    window.addEventListener('pageshow', restored)
    return () => {
      window.removeEventListener('storage', changed)
      window.removeEventListener('pageshow', restored)
    }
  }, [key, load])
  const update = useCallback(
    (change: (current: T) => T) => {
      const next = change(unsaved.current ?? load())
      const saved = save(next)
      unsaved.current = saved ? null : next
      setValue(next)
      return saved
    },
    [load, save],
  )
  return [value, update] as const
}

export function useReadingLibrary(guides: Parameters<typeof consolidateArticleProgress>[1]) {
  const load = useCallback(
    () => consolidateArticleProgress(readProgress(guides), guides, canonicalArticleId),
    [guides],
  )
  const save = useCallback((next: ReadingProgress) => writeProgress(next, guides), [guides])
  const [progress, updateProgress] = useReadingValue(readingKey, load, save)
  const [bookmarks, updateBookmarks] = useReadingValue(preferencesKey, loadBookmarks, saveBookmarks)

  useEffect(() => {
    const stored = readStoredPreferences().bookmarks
    const migrated = consolidateBookmarks(stored, canonicalArticleId)
    if (JSON.stringify(stored) !== JSON.stringify(migrated)) saveBookmarks(migrated)
  }, [])

  function toggleSaved(key: string) {
    const remove = bookmarks.includes(key)
    return updateBookmarks((old) =>
      remove ? old.filter((item) => item !== key) : [...new Set([...old, key])],
    )
  }
  return { progress, updateProgress, bookmarks, updateBookmarks, toggleSaved }
}
