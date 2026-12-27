import { expect, test } from 'vitest'
import {
  civilizationSeries,
  seriesEpisode,
  storyLinks,
  storyPath,
  type StoryId,
} from '../data/topic-stories'
import { stories } from './chapters'
import { shipGrain, yuanShipments } from './grain'
import { digest, milestones, notices, sceneAt, stamp } from './revolution'
import { describeHold, holdName, holds, sternNames, sternSide } from './cargo'

test('each illustration has a reading fallback, credits and stable parent route', () => {
  const ids = Object.keys(storyLinks) as StoryId[]
  expect(Object.keys(stories).sort()).toEqual([...ids].sort())
  for (const id of ids) {
    expect(storyPath(id)).toMatch(/^topics\/[a-z0-9-]+\/explore\/$/)
    expect(stories[id].scenes.length).toBeGreaterThanOrEqual(5)
    expect(stories[id].scenes.length).toBe(storyLinks[id].sceneCount)
    expect(stories[id].sources.length).toBeGreaterThan(1)
    for (const scene of stories[id].scenes)
      expect(scene.paragraphs.join('').length).toBeGreaterThan(40)
    for (const s of stories[id].sources) expect(new URL(s.href).protocol).toBe('https:')
  }
})

test('the geography series reaches every episode once and leaves unrelated stories alone', () => {
  const seen: StoryId[] = []
  let id: StoryId | undefined = 'southward'
  while (id) {
    expect(seen).not.toContain(id)
    expect(stories[id]).toBeDefined()
    seen.push(id)
    const episode = seriesEpisode(id)
    expect(episode?.position).toBe(`第 ${seen.length} / ${civilizationSeries.topics.length} 篇`)
    id = episode?.next
  }
  expect(seen).toEqual(civilizationSeries.topics)
  expect(seriesEpisode('nanhai-shipwreck')).toBeUndefined()
})

test('transport balances a fixed monthly cargo without confusing losses and bottlenecks', () => {
  expect(yuanShipments.map((s) => s.sent - s.received)).toEqual([3878, 14890, 9229, 144615, 2454])
  let scenarios = 0
  for (let d = 4; d <= 14; d++)
    for (let sea = 0; sea <= 12; sea++)
      for (let c = 0; c <= 3; c++)
        for (let transfer = 2; transfer <= 12; transfer++) {
          const m = shipGrain(d, sea, c, transfer)
          if (
            m.held + m.delivered + m.port !== 12 ||
            m.delivered > transfer ||
            m.short - m.extra !== d - m.delivered ||
            m.port + m.delivered !== m.sea + m.river ||
            Object.values(m).some((x) => x < 0) ||
            (c === 2 && m.river) ||
            (c === 3 && m.sea) ||
            (c === 1 && m.river > 4)
          )
            throw new Error([d, sea, c, transfer].join('/'))
          scenarios++
        }
  expect(scenarios).toBe(6292)
  expect(shipGrain(10, 12, 2, 9)).toMatchObject({ port: 3, delivered: 9, short: 1 })
  expect(shipGrain(10, 12, 2, 12)).toMatchObject({ port: 0, extra: 2, short: 0 })
})

test('dates across the year boundary, same-day reports, reversals and unrecorded days', () => {
  expect(stamp(0)).toBe('1911年10月10日')
  expect(stamp(83)).toBe('1912年1月1日')
  expect(stamp(125)).toBe('1912年2月12日')
  expect(notices.map((n) => n.day)).toEqual(notices.map((n) => n.day).sort((a, b) => a - b))
  expect(milestones.slice(1).map(sceneAt)).toEqual([1, 2, 3, 4, 5])
  expect(digest(12, 0).featured.map((n) => n.city)).toEqual(['长沙', '西安'])
  expect(digest(80, 0).featured.map((n) => n.city)).toEqual(['南京', '上海'])
  expect(digest(44, 1, '济南').latest?.text).not.toContain('取消')
  expect(digest(45, 1, '济南').latest?.text).toContain('取消')
  expect(digest(0, 4).latest).toBeUndefined()
  expect(digest(1, 0, '济南').selection).toBeNull()
  expect(digest(124, 0).after).toBe(125)
  expect(digest(124, 0).latest?.day).toBeLessThan(124)
  expect(digest(125, 3).after).toBeUndefined()
})

test('illustrated holds are limited to recorded placements', () => {
  expect(Object.keys(holds).map(Number)).toEqual([2, 3, 4, 5, 6, 7, 8, 11, 12])
  expect(describeHold(11)[1]).toContain('银铤')
  expect(describeHold(10)[1]).toContain('留白')
  expect([13, 14, 15].map(holdName)).toEqual(['第13舱', '第14舱', '第15舱'])
  expect(describeHold(15)[1]).toContain('留白')
  expect(sternSide('14')).toBeNull()
  expect(sternSide('15')).toBeNull()
  expect(sternNames.port).toBe('左艉尖舱')
  expect(sternNames.starboard).toBe('右艉尖舱')
})
