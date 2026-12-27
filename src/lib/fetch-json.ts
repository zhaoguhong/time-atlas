// Some embedded browsers can abort a request but expose neither
// AbortSignal.throwIfAborted() nor AbortSignal.reason.
function abortReason(signal?: AbortSignal) {
  return signal?.reason === undefined
    ? new DOMException('The operation was aborted.', 'AbortError')
    : signal.reason
}

export function throwIfAborted(signal?: AbortSignal) {
  if (signal?.aborted) throw abortReason(signal)
}

/** The deadline and caller cancellation cover both headers and the response body. */
export async function fetchWithDeadline<T>(
  url: string | Request,
  read: (response: Response) => Promise<T>,
  timeoutMs = 20_000,
  signal?: AbortSignal,
): Promise<T> {
  throwIfAborted(signal)
  const controller = new AbortController()
  let failure: unknown
  const abort = (reason: unknown) => {
    failure = reason
    controller.abort(reason)
  }
  const cancel = () => abort(abortReason(signal))
  signal?.addEventListener('abort', cancel, { once: true })
  const timer = setTimeout(() => abort(new Error('Request timed out')), timeoutMs)
  try {
    return await Promise.race([
      new Promise<never>((_, reject) => {
        controller.signal.addEventListener('abort', () => reject(failure), {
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
