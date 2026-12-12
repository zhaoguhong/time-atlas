import { expect, test } from 'vitest'
import { readingEntries } from './reading-destination'

test('valid direct and legacy reading entries survive a retired destination', () => {
  const hashes = [
    '#tour=gone&step=-1',
    '#event=gone',
    '/people/gone/',
    '/people/su-shi/',
    '/topics/silk-road/',
    '#person=sushi',
    '#article=hexi-and-oases',
    '/#tour=guide&step=0&event=second',
    '#tour=guide&step=-1',
  ]
  const recent = hashes.map((hash) => ({ key: hash, title: hash, hash }))
  const entries = readingEntries(recent, [{ id: 'guide', steps: ['first', 'second'] }])
  expect(entries.filter((item) => item.standalone).map((item) => item.hash)).toEqual([
    '/people/su-shi/',
    '/topics/silk-road/',
  ])
  expect(entries.map((item) => item.target)).toEqual([
    { type: 'person', id: 'sushi' },
    { type: 'article', id: 'silk-road' },
    { type: 'person', id: 'sushi' },
    { type: 'article', id: 'silk-road' },
    { type: 'guide', id: 'guide', step: 1 },
    { type: 'guide', id: 'guide', step: -1 },
  ])
})

test('a guided chapter keeps its event URL and reopens the matching guide from the shelf', () => {
  const article = { key: 'topic:guide', title: '赤壁', hash: '/events/battle-of-chibi/' }
  const catalog = [{ id: 'guide', steps: ['guandu', 'chibi'] }]
  const [entry] = readingEntries([article], catalog)
  expect(entry).toEqual({
    ...article,
    target: { type: 'guide', id: 'guide', step: 1 },
    standalone: true,
  })
  expect(readingEntries([article], [])[0].target).toEqual({ type: 'event', id: 'chibi' })
})
