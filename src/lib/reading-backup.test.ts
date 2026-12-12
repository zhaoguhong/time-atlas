import { expect, it } from 'vitest'
import { exportReading, importReading, mergeReading } from './reading-backup'

it('round-trips stable event IDs across a reordered guide and merges without moving the current bookmark', () => {
  const recent = { key: 'event:a', title: '甲', hash: '/events/a/' }
  const current = { topics: { guide: { lastStep: 1, read: [1] } }, recent: [recent] }
  const saved = exportReading(['event:a'], current, [{ id: 'guide', steps: ['a', 'b'] }])
  const backup = importReading(saved, [{ id: 'guide', steps: ['b', 'a'] }])
  expect(backup.bookmarks).toEqual(['event:a'])
  expect(backup.progress.topics.guide).toEqual({ lastStep: 0, read: [0] })
  const merged = mergeReading(current, backup.progress)
  expect(merged).toEqual({ topics: { guide: { lastStep: 1, read: [1, 0] } }, recent: [recent] })
  expect(mergeReading(merged, backup.progress)).toEqual(merged)
  const damaged = JSON.parse(saved)
  damaged.progress.topics.guide.readEventIds = 'a'
  expect(() => importReading(JSON.stringify(damaged), [])).toThrow()
})

it('uses the same address rules for imported and locally stored reading history', () => {
  for (const hash of ['//invalid', '/\\', '/\t/invalid', 'invalid']) {
    const saved = exportReading([], { topics: {}, recent: [{ key: 'x', title: 'x', hash }] }, [])
    expect(() => importReading(saved, [])).toThrow('Invalid reading backup')
  }
})
