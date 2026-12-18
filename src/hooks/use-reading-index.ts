import { useEffect, useState } from 'react'
import { fetchJson } from '../lib/fetch-json'

/** One request per optional index, shared by readers and retried after failure. */
export function createReadingIndex<T>(url: string, valid: (value: unknown) => value is T) {
  let cached: T | undefined
  let pending: Promise<T> | undefined

  async function load() {
    if (cached) return cached
    pending ??= fetchJson<unknown>(url)
      .then((data) => {
        if (!valid(data)) throw new Error('Invalid reading index')
        cached = data
        return data
      })
      .finally(() => {
        pending = undefined
      })
    return pending
  }

  return function useReadingIndex(needed = true) {
    const [index, setIndex] = useState(cached)
    const [failed, setFailed] = useState(false)
    const [attempt, setAttempt] = useState(0)
    useEffect(() => {
      if (!needed || index) return
      let current = true
      void load().then(
        (value) => {
          if (current) setIndex(value)
        },
        () => {
          if (current) setFailed(true)
        },
      )
      return () => {
        current = false
      }
    }, [needed, index, attempt])
    return {
      index,
      loading: needed && !index && !failed,
      failed: needed && !index && failed,
      retry: () => {
        setFailed(false)
        setAttempt((value) => value + 1)
      },
    }
  }
}
