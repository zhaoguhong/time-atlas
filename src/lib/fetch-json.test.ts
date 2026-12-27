import { afterEach, expect, test, vi } from 'vitest'
import { fetchJson } from './fetch-json'

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

test('returns parsed JSON and clears the deadline on success or HTTP failure', async () => {
  vi.useFakeTimers()
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{"id":"event"}')))
  await expect(fetchJson('/article.json')).resolves.toEqual({ id: 'event' })
  expect(vi.getTimerCount()).toBe(0)
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('', { status: 503 })))
  await expect(fetchJson('/article.json')).rejects.toThrow('HTTP 503')
  expect(vi.getTimerCount()).toBe(0)
})

test.each(['headers', 'body'])(
  'a stalled %s transfer aborts and permits a fresh retry',
  async (stage) => {
    vi.useFakeTimers()
    let signal: AbortSignal | undefined
    const hang = new Promise(() => {})
    const fetch = vi.fn((_url: string, options: RequestInit) => {
      signal = options.signal as AbortSignal
      return stage === 'headers' ? hang : Promise.resolve({ ok: true, json: () => hang })
    })
    vi.stubGlobal('fetch', fetch)
    const pending = expect(fetchJson('/article.json', 1000)).rejects.toThrow('Request timed out')
    await vi.advanceTimersByTimeAsync(1000)
    await pending
    expect(signal?.aborted).toBe(true)
    expect(vi.getTimerCount()).toBe(0)
    fetch.mockImplementation(() => Promise.resolve(new Response('{"id":"retry"}')))
    await expect(fetchJson('/article.json')).resolves.toEqual({ id: 'retry' })
  },
)

test('cancellation before and during a body read releases the deadline', async () => {
  vi.useFakeTimers()
  const before = AbortSignal.abort()
  let began!: () => void
  const reading = new Promise<void>((resolve) => {
    began = resolve
  })
  const request = vi.fn((_url: string, init: RequestInit) =>
    Promise.resolve({
      ok: true,
      json() {
        began()
        return new Promise<never>(() => {})
      },
      signal: init.signal,
    }),
  )
  vi.stubGlobal('fetch', request)
  await expect(fetchJson('/map', 500, before)).rejects.toMatchObject({ name: 'AbortError' })
  expect(request).not.toHaveBeenCalled()
  const external = new AbortController()
  const result = fetchJson('/map', 500, external.signal)
  await reading
  external.abort()
  await expect(result).rejects.toMatchObject({ name: 'AbortError' })
  expect(request.mock.calls[0][1].signal?.aborted).toBe(true)
  expect(vi.getTimerCount()).toBe(0)
})

test('a signal without abort helpers still distinguishes cancellation from a deadline', async () => {
  vi.useFakeTimers()
  class BasicController extends AbortController {
    constructor() {
      super()
      Object.defineProperties(this.signal, {
        reason: { value: undefined },
        throwIfAborted: { value: undefined },
      })
    }
  }
  vi.stubGlobal('AbortController', BasicController)
  const request = vi.fn(() => new Promise(() => {}))
  vi.stubGlobal('fetch', request)
  const before = new AbortController()
  before.abort()
  await expect(fetchJson('/map', 500, before.signal)).rejects.toMatchObject({ name: 'AbortError' })
  expect(request).not.toHaveBeenCalled()
  const waiting = new AbortController()
  const pending = fetchJson('/map', 500, waiting.signal)
  waiting.abort()
  await expect(pending).rejects.toMatchObject({ name: 'AbortError' })
  const stalled = expect(fetchJson('/map', 500, new AbortController().signal)).rejects.toThrow(
    'Request timed out',
  )
  await vi.advanceTimersByTimeAsync(500)
  await stalled
  expect(vi.getTimerCount()).toBe(0)
})

test('the caller’s cancellation reason survives an active fetch', async () => {
  vi.stubGlobal('fetch', () => new Promise(() => {}))
  const controller = new AbortController()
  const request = fetchJson('/map', 500, controller.signal)
  const reason = new Error('Leaving the map')
  controller.abort(reason)
  await expect(request).rejects.toBe(reason)
})
