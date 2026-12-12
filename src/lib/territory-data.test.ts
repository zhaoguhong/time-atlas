import { readFileSync } from 'node:fs'
import { afterEach, expect, test, vi } from 'vitest'
import { loadTerritories } from './territory-data'

const source = readFileSync(new URL('../../public/data/maps/han/10.json', import.meta.url), 'utf8')
const empty = { version: 1, rings: [], records: [] }

afterEach(() => {
  vi.unstubAllGlobals()
})

test('location-only maps make no request, and a source year of zero survives decoding', async () => {
  const fetch = vi.fn(async () => new Response(source))
  vi.stubGlobal('fetch', fetch)
  const { signal } = new AbortController()
  await expect(loadTerritories(null, signal)).resolves.toEqual([])
  expect(fetch).not.toHaveBeenCalled()
  const items = await loadTerritories('/han', signal)
  expect(items.some((item) => item.properties.to === 0)).toBe(true)
  expect(await loadTerritories('/han', signal)).toBe(items)
  expect(fetch).toHaveBeenCalledOnce()
})

test('rejects malformed slices before caching and permits a valid empty retry', async () => {
  const { rings, records } = JSON.parse(source)
  const [properties, shape] = records[0]
  const fetch = vi.fn()
  vi.stubGlobal('fetch', fetch)
  const { signal } = new AbortController()
  for (const broken of [
    { type: 'FeatureCollection' },
    { ...empty, version: 2 },
    { ...empty, rings, records: [[{ ...properties, label: [null, 0] }, shape]] },
    { ...empty, rings: ['??????'], records: [[properties, [0]]] },
    // Complete coordinate pairs, but the fourth point differs from the first on one axis.
    { ...empty, rings: ['??A??A@?'], records: [[properties, [0]]] },
    { ...empty, rings: ['???AA??@'], records: [[properties, [0]]] },
  ]) {
    fetch.mockResolvedValueOnce(Response.json(broken))
    await expect(loadTerritories('/broken', signal)).rejects.toThrow('Invalid territory data')
  }
  fetch.mockResolvedValueOnce(Response.json(empty))
  await expect(loadTerritories('/broken', signal)).resolves.toEqual([])
  expect(fetch).toHaveBeenCalledTimes(7)
})

test('the visible year can take over an in-flight prefetch without downloading twice', async () => {
  let respond!: (response: Response) => void
  const fetch = vi.fn(
    () =>
      new Promise<Response>((resolve) => {
        respond = resolve
      }),
  )
  vi.stubGlobal('fetch', fetch)
  const prefetch = new AbortController()
  const pending = expect(loadTerritories('/next', prefetch.signal)).rejects.toMatchObject({
    name: 'AbortError',
  })
  prefetch.abort()
  const requested = loadTerritories('/next', new AbortController().signal)
  respond(Response.json(empty))
  await pending
  await expect(requested).resolves.toEqual([])
  expect(fetch).toHaveBeenCalledOnce()
})

test('cancels an obsolete slice when the last reader leaves and retries on revisit', async () => {
  const fetch = vi
    .fn()
    .mockImplementationOnce(() => new Promise(() => {}))
    .mockResolvedValueOnce(Response.json(empty))
  vi.stubGlobal('fetch', fetch)
  const main = new AbortController()
  const comparison = new AbortController()
  const readers = [main, comparison].map(({ signal }) =>
    expect(loadTerritories('/shared', signal)).rejects.toMatchObject({ name: 'AbortError' }),
  )
  const signal = fetch.mock.calls[0][1].signal as AbortSignal
  main.abort()
  await Promise.resolve()
  expect(signal.aborted).toBe(false)
  comparison.abort()
  await Promise.all(readers)
  expect(signal.aborted).toBe(true)
  await expect(loadTerritories('/shared', new AbortController().signal)).resolves.toEqual([])
  expect(fetch).toHaveBeenCalledTimes(2)
})

test('shares at most four decoded slices in most recently used order', async () => {
  const fetch = vi.fn(async () => Response.json(empty))
  vi.stubGlobal('fetch', fetch)
  const { signal } = new AbortController()
  for (const id of [1, 2, 3, 4, 1, 5, 1, 2]) await loadTerritories('/lru/' + id, signal)
  expect(fetch).toHaveBeenCalledTimes(6)
  expect(fetch).toHaveBeenLastCalledWith('/lru/2', expect.anything())
})

test('rejects broken coordinates, out-of-range indexes and truncated pairs', async () => {
  const { records } = JSON.parse(source)
  const [properties] = records[0]
  const fetch = vi.fn()
  vi.stubGlobal('fetch', fetch)
  for (const text of ['?', '\x7f?', '~~~~~?', '?!', '???????']) {
    fetch.mockResolvedValueOnce(
      Response.json({ ...empty, rings: [text], records: [[properties, [0]]] }),
    )
    await expect(loadTerritories('/damaged', new AbortController().signal)).rejects.toThrow(
      'Invalid map coordinate',
    )
  }
  fetch.mockResolvedValueOnce(Response.json({ ...empty, records: [[properties, [1]]] }))
  await expect(loadTerritories('/damaged', new AbortController().signal)).rejects.toThrow(
    'Invalid map ring index',
  )
})
