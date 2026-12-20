import { useEffect, useState } from 'react'
import { fetchJson } from '../lib/fetch-json'

/** One request per optional index, shared by readers and retried after failure. */
export function createReadingResource<T>(url: string, valid: (value: unknown) => value is T) {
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

  return { load, read: () => cached }
}

type Resource<T> = ReturnType<typeof createReadingResource<T>>

export function useReadingResource<T>(resource: Resource<T> | undefined, needed = true) {
  const [result, setResult] = useState<{ resource: Resource<T>; failed: boolean }>()
  const [attempt, setAttempt] = useState(0)
  const index = resource?.read()
  const failed = !index && (!resource || (result?.resource === resource && result.failed))
  useEffect(() => {
    if (!needed || !resource || index) return
    let current = true
    void resource.load().then(
      () => {
        if (current) setResult({ resource, failed: false })
      },
      () => {
        if (current) setResult({ resource, failed: true })
      },
    )
    return () => {
      current = false
    }
  }, [resource, needed, index, attempt])
  return {
    index,
    loading: needed && !index && !failed,
    failed: needed && failed,
    retry: () => {
      setResult(undefined)
      setAttempt((value) => value + 1)
    },
  }
}

export function createReadingIndex<T>(url: string, valid: (value: unknown) => value is T) {
  const resource = createReadingResource(url, valid)
  return function useReadingIndex(needed = true) {
    return useReadingResource(resource, needed)
  }
}
