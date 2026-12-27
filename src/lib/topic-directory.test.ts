import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Tour } from '../types'
import { lastStory, rememberStory } from './story-position'
import {
  findTopicMatch,
  readTopicDirectoryPreferences,
  topicDirectoryStorageKey,
  topicMatchesQuery,
  topicReadingStats,
  writeTopicDirectoryPreferences,
} from './topic-directory'

const topic: Tour = {
  id: 'paper-money',
  name: '一张纸为什么能当钱用？',
  subject: '生产与经济',
  subtitle: '相关史事',
  description: '从交子读懂发行与信用。',
  introduction: ['纸币使交易更便捷。'],
  article: {
    headings: { 0: '兑现的承诺' },
    paragraphs: ['持有人需要相信，下一次付款仍有人愿意接受纸币。'],
    eventIds: ['jiaozi'],
  },
  conclusion: '信用需要持续维持。',
  chapters: [
    {
      eventId: 'jiaozi',
      explanation: '这段延伸事件的说明不计入文章阅读时长。'.repeat(100),
      mapReading: '查看发行地。',
    },
  ],
  steps: ['jiaozi'],
  color: '#71836b',
  icon: 'route',
}

afterEach(() => vi.unstubAllGlobals())

describe('topic article directory', () => {
  it('preserves full-title navigation and only suggests a unique chapter for a title fragment', () => {
    const first = { title: '一次远航', paragraph: 0, keywords: ['航海钟'] }
    const entry = {
      name: '船上的航海钟',
      description: '航海钟的海试',
      question: '船上的航海钟准吗',
      searchSections: [first],
    }
    expect(findTopicMatch(entry, entry.name)).toEqual({ rank: 0 })
    expect(findTopicMatch(entry, entry.question)).toEqual({ rank: 0 })
    expect(findTopicMatch(entry, '航海钟')).toMatchObject({ rank: 1, section: first })
    expect(
      findTopicMatch(
        { ...entry, searchSections: [first, { ...first, title: '再次海试', paragraph: 3 }] },
        '航海钟',
      )?.section,
    ).toBeUndefined()
  })
  it('finds a topic using terms from its title, category and section headings together', () => {
    expect(topicMatchesQuery(topic, '  纸  经济  兑现  ')).toBe(true)
    expect(topicMatchesQuery(topic, '纸 航海')).toBe(false)
    expect(topicMatchesQuery(topic, '  ')).toBe(true)
    expect(
      topicMatchesQuery(
        { ...topic, name: '赋税与货币', searchTerms: ['一张纸为什么能当钱用？'] },
        '一张纸',
      ),
    ).toBe(true)
  })

  it('estimates the article itself without counting separately linked event chapters', () => {
    const reading = topicReadingStats(topic)
    expect(reading.characters).toBeGreaterThan(30)
    expect(reading.characters).toBeLessThan(60)
    expect(reading.minutes).toBe(1)
    expect(topicReadingStats({ ...topic, chapters: [] })).toEqual(reading)
    expect(
      topicReadingStats({
        ...topic,
        introduction: [],
        article: { paragraphs: ['字'.repeat(701)], eventIds: [] },
        conclusion: undefined,
      }),
    ).toEqual({ characters: 701, minutes: 3 })
  })

  it('restores all directory choices independently from saved reading records', () => {
    const values = new Map([['time-atlas:reading:v2', 'unchanged']])
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
    })
    const chosen = { layout: 'directory' as const, subject: '生产与经济', query: '纸币' }
    writeTopicDirectoryPreferences(chosen)
    expect(readTopicDirectoryPreferences()).toEqual(chosen)
    expect(values.get('time-atlas:reading:v2')).toBe('unchanged')
    values.set(topicDirectoryStorageKey, '{"layout":"unknown","subject":8,"query":null}')
    expect(readTopicDirectoryPreferences()).toEqual({ layout: 'cards', subject: '全部', query: '' })
  })

  it('clears only the same plan even when the reader changed controls in reverse order', () => {
    const values = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
      removeItem: (key: string) => values.delete(key),
    })
    const id = 'tax-money-markets'
    const plan = 'market=50&loan=500&scene=5'
    rememberStory(id, plan)
    expect(lastStory()?.hash).toBe('loan=500&market=50&scene=5')
    rememberStory(id, 'scene=1', 'loan=1000&market=50&scene=5')
    expect(lastStory()?.id).toBe(id)
    rememberStory(id, 'scene=1', plan)
    expect(lastStory()).toBeNull()
  })

  it('keeps the directory usable when browser storage is denied', () => {
    vi.stubGlobal('localStorage', {
      getItem() {
        throw new DOMException('Storage denied', 'SecurityError')
      },
      setItem() {
        throw new DOMException('Storage denied', 'SecurityError')
      },
    })
    expect(readTopicDirectoryPreferences()).toEqual({ layout: 'cards', subject: '全部', query: '' })
    expect(() =>
      writeTopicDirectoryPreferences({ layout: 'list', subject: '全部', query: '河西' }),
    ).not.toThrow()
  })
})

it('migrates the old bookmark, isolates resets and validates imported story controls', async () => {
  const { savedStories, storyPositionKey, forgetStory, mergeStories } =
    await import('./story-position')
  const { exportReading, importReading } = await import('./reading-backup')
  const values = new Map([
    [storyPositionKey, JSON.stringify({ id: 'silk-road', hash: 'loads=16&scene=4' })],
  ])
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => values.get(k) ?? null,
    setItem: (k: string, v: string) => values.set(k, v),
    removeItem: (k: string) => values.delete(k),
  })
  rememberStory('marching-army', 'troops=8&march=5&scene=3')
  rememberStory('silk-road', 'scene=1')
  rememberStory('grand-canal', 'scene=5&month=2')
  const before = savedStories()
  expect(before.map((p) => p.id)).toEqual(['grand-canal', 'marching-army', 'silk-road'])
  const text = exportReading([], { recent: [], topics: {} }, [], before)
  const data = JSON.parse(text)
  data.stories.push(
    { id: '__proto__', hash: 'scene=2' },
    { id: 'sichuan', hash: 'scene=9' },
    { id: 'xiangyang', hash: 'scene=4&campaign=2&troops=7&place=//other' },
  )
  const imported = importReading(JSON.stringify(data), [])
  expect(imported.stories).toEqual([
    ...before,
    { id: 'xiangyang', scene: 4, hash: 'campaign=2&scene=4' },
  ])
  rememberStory('marching-army', 'troops=6&scene=2')
  forgetStory('marching-army', before[1].hash)
  expect(lastStory()?.hash).toBe('troops=6&scene=2')
  rememberStory('grand-canal', 'scene=1', 'scene=5&month=2')
  expect(savedStories().map((p) => p.id)).toEqual(['marching-army', 'silk-road'])
  expect(mergeStories(imported.stories)).toBe(true)
  expect(savedStories().map((p) => p.id)).toEqual([
    'marching-army',
    'silk-road',
    'grand-canal',
    'xiangyang',
  ])
  expect(lastStory()?.hash).toBe('troops=6&scene=2')
})

it('keeps a covered march off shared links and only restores whitelisted controls', async () => {
  const { coveredMarch, decodeStories, savedStories, mergeStories, forgetStory } =
    await import('./story-position')
  const { exportReading, importReading } = await import('./reading-backup')
  const values = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
    removeItem: (key: string) => values.delete(key),
  })
  const id = 'marching-army'
  const freeHash = 'troops=8&teams=15&march=7&scene=3'
  const question = 'challenge=return&scene=5'
  const answer = 'challenge=rain&crew=9&replay=2&scene=5'
  rememberStory(id, freeHash)
  rememberStory(id, question)
  rememberStory(id, answer, question)
  expect(lastStory()).toEqual({ id, scene: 5, hash: answer, freeHash })
  const backup = exportReading([], { recent: [], topics: {} }, [], savedStories())
  values.clear()
  mergeStories(importReading(backup, []).stories)
  expect(coveredMarch()).toEqual({ scene: 3, values: { troops: '8', teams: '15', march: '7' } })
  const incoming = [
    {
      id,
      hash: answer,
      freeHash: freeHash + '&challenge=rain&replay=2&url=https://example.org&market=8',
    },
    { id: 'sichuan', hash: 'scene=3', freeHash },
  ]
  expect(decodeStories(incoming)).toEqual([
    { id, scene: 5, hash: answer, freeHash },
    { id: 'sichuan', scene: 3, hash: 'scene=3' },
  ])
  // Another tab preserved a different plan underneath the same challenge.
  forgetStory(id, answer, 'troops=9&scene=3')
  expect(lastStory()?.freeHash).toBe(freeHash)
  forgetStory(id, answer, freeHash)
  expect(lastStory()).toBeNull()
  rememberStory(id, freeHash)
  rememberStory(id, 'troops=9&teams=12&challenge=return&scene=5')
  expect(coveredMarch()).toBeUndefined()
  rememberStory(id, 'troops=10&scene=3')
  expect(coveredMarch()).toBeUndefined()
})

it('remembers the monthly canal view independently from the half-year ledger', () => {
  const values = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
  })
  const hash = 'closure=2&transfer=12&span=1&months=1&month=6&reserve=15&relief=3&scene=5'
  rememberStory('grand-canal', hash)
  expect(lastStory()?.hash).toBe(hash)
})
