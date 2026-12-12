/** The deadline and caller cancellation cover both headers and the response body. */
export async function fetchWithDeadline<T>(
  url: string,
  read: (response: Response) => Promise<T>,
  timeoutMs = 20_000,
  signal?: AbortSignal,
): Promise<T> {
  signal?.throwIfAborted()
  const controller = new AbortController()
  const cancel = () => controller.abort(signal?.reason)
  signal?.addEventListener('abort', cancel, { once: true })
  const timer = setTimeout(() => controller.abort(new Error('Request timed out')), timeoutMs)
  try {
    return await Promise.race([
      new Promise<never>((_, reject) => {
        controller.signal.addEventListener('abort', () => reject(controller.signal.reason), {
          once: true,
        })
      }),
      fetch(url, { signal: controller.signal }).then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        return read(response)
      }),
    ])
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener('abort', cancel)
  }
}

export function fetchJson<T>(url: string, timeoutMs?: number, signal?: AbortSignal) {
  return fetchWithDeadline<T>(url, (response) => response.json(), timeoutMs, signal)
}
