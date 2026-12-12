import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { rememberRecord } from './reading-storage'
import { readProgress, writeProgress, readingKey, topicStepFromHash } from './reading-progress'

const original = [{ id: 'topic', steps: ['first', 'second', 'third'] }]
const recent = [{ key: 'topic:topic', title: '专题', hash: '#tour=topic&step=1' }]
let storage: Map<string, string>
beforeEach(() => {
  storage = new Map()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, value),
  })
})
afterEach(() => vi.unstubAllGlobals())

test('read and resume positions follow the same event after insertion and reordering', () => {
  writeProgress({ topics: { topic: { lastStep: 1, read: [0, 1] } }, recent }, original)
  expect(JSON.parse(storage.get(readingKey)!).topics.topic).toEqual({
    lastEventId: 'second',
    readEventIds: ['first', 'second'],
  })
  const updated = [{ id: 'topic', steps: ['new', 'third', 'second', 'first'] }]
  expect(readProgress(updated)).toEqual({
    topics: { topic: { lastStep: 2, read: [3, 2] } },
    recent,
  })
})

test('legacy positional progress migrates without losing recent reading', () => {
  storage.set(
    'time-atlas:reading:v1',
    JSON.stringify({ topics: { topic: { lastStep: 1, read: [0, 1, 1, -1, 9] } }, recent }),
  )
  const migrated = readProgress(original)
  expect(migrated.topics.topic).toEqual({ lastStep: 1, read: [0, 1] })
  writeProgress(migrated, original)
  expect(readProgress([{ id: 'topic', steps: ['second', 'first'] }])).toEqual({
    topics: { topic: { lastStep: 0, read: [1, 0] } },
    recent,
  })
})

test('removed chapters and unknown topics cannot mark unrelated chapters as read', () => {
  writeProgress({ topics: { topic: { lastStep: 1, read: [1] } }, recent: [] }, original)
  expect(readProgress([{ id: 'topic', steps: ['new', 'first'] }]).topics.topic).toEqual({
    lastStep: 0,
    read: [],
  })
  expect(readProgress([]).topics).toEqual({})
})

test('legacy recent event IDs recover the last chapter even if an old index has already moved', () => {
  storage.set(
    'time-atlas:reading:v1',
    JSON.stringify({
      topics: { topic: { lastStep: 1, read: [0, 1] } },
      recent: [{ ...recent[0], hash: '#tour=topic&step=1&event=second' }],
    }),
  )
  const reordered = [{ id: 'topic', steps: ['new', 'first', 'second', 'third'] }]
  expect(readProgress(reordered).topics.topic).toEqual({ lastStep: 2, read: [2] })
  expect(topicStepFromHash(original[0], '#step=99')).toBeUndefined()
  expect(topicStepFromHash(original[0], '#step=1')).toBe(1)
})

test('malformed progress and unavailable storage do not prevent reading', () => {
  storage.set(readingKey, '{broken')
  expect(readProgress(original)).toEqual({ topics: {}, recent: [] })
  vi.stubGlobal('localStorage', {
    getItem() {
      throw new Error('Denied')
    },
    setItem() {
      throw new Error('Denied')
    },
  })
  expect(readProgress(original)).toEqual({ topics: {}, recent: [] })
  expect(() => writeProgress({ topics: {}, recent: [] }, original)).not.toThrow()
})

test('recent reading retains article paths and rejects network-path references', () => {
  const entries = [
    { key: 'topic:silk-road', title: '丝绸之路', hash: '/topics/silk-road/#year=741' },
    { key: 'event:second', title: '事件', hash: '/#event=second&tour=topic&step=1' },
  ]
  writeProgress(
    { topics: {}, recent: [...entries, { key: 'bad', title: 'bad', hash: '//example.com/' }] },
    original,
  )
  expect(readProgress(original).recent).toEqual(entries)
  expect(topicStepFromHash(original[0], entries[1].hash)).toBe(1)
})

test('a lightweight visit preserves legacy chapter IDs until a catalog can migrate them', () => {
  const legacy = {
    topics: { topic: { lastStep: 1, read: [0, 1] } },
    recent: [{ ...recent[0], hash: '#tour=topic&step=1&event=second' }],
  }
  storage.set('time-atlas:reading:v1', JSON.stringify(legacy))
  const person = { key: 'person:sushi', title: '苏轼', hash: '/people/su-shi/' }
  rememberRecord(person)
  expect(JSON.parse(storage.get('time-atlas:reading:v1')!)).toEqual(legacy)
  const reordered = [{ id: 'topic', steps: ['second', 'first', 'third'] }]
  const migrated = readProgress(reordered)
  expect(migrated.recent).toEqual([person, ...legacy.recent])
  expect(migrated.topics.topic).toEqual({ lastStep: 0, read: [0] })
  for (let i = 1; i < 12; i++) rememberRecord({ ...person, key: 'person:' + i })
  const full = readProgress(reordered)
  expect(full.recent).toHaveLength(12)
  expect(full.recent.some((item) => item.key === 'topic:topic')).toBe(false)
  expect(full.topics).toEqual(migrated.topics)
  writeProgress(full, reordered)
  rememberRecord(person)
  expect(readProgress(original).topics.topic).toEqual({ lastStep: 1, read: [1] })
  writeProgress({ topics: {}, recent: [] }, original)
  expect(readProgress(original)).toEqual({ topics: {}, recent: [] })
})

test('invalid addresses and duplicate keys do not hide other saved entries', () => {
  const valid = { key: 'person:sushi', title: '苏轼', hash: '/people/su-shi/' }
  const rejected = ['//invalid', '/\\', '/\t/invalid', 'invalid', 123]
  storage.set(
    readingKey,
    JSON.stringify({
      topics: {},
      recent: [
        ...rejected.map((hash) => ({ ...valid, hash })),
        { ...valid, extra: 'discard' },
        valid,
      ],
    }),
  )
  expect(readProgress(original).recent).toEqual([valid])
})

test('progress follows catalog IDs even after many retired guides', () => {
  const prior = Object.fromEntries(Array.from({ length: 100 }, (_, i) => [i, {}]))
  storage.set(
    readingKey,
    JSON.stringify({
      topics: { ...prior, topic: { lastEventId: 'second', readEventIds: ['third'] } },
    }),
  )
  expect(readProgress(original).topics.topic).toEqual({ lastStep: 1, read: [2] })
})
