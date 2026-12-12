import { describe, expect, it } from 'vitest'
import { events } from '../data/content'
import {
  groupMapEvents,
  groupTimelineEvents,
  intersects,
  timelineLabels,
  timelineNeighbors,
} from './markers'

const point = (id: string, year: number, x: number, y = 0) => ({
  ...events[0],
  id,
  year,
  coordinates: [x, y] as [number, number],
})
const project = ([x, y]: [number, number]) => ({ x, y })

describe('event markers', () => {
  it('keeps coincident and connected nearby events accessible in a single chronological group', () => {
    const groups = groupMapEvents(
      [
        point('late', 30, 37),
        point('same-place', 20, 37),
        point('early', 10, 60),
        point('connected', 40, 85),
        point('distant', 50, 140),
      ],
      project,
    )
    expect(groups).toHaveLength(2)
    expect(groups[0].events.map((event) => event.id)).toEqual([
      'early',
      'same-place',
      'late',
      'connected',
    ])
    expect(groups.flatMap((group) => group.events)).toHaveLength(5)
  })
  it('splits nearby geographic points as the map is zoomed in without moving their coordinates', () => {
    const data = [point('a', 10, 1), point('b', 20, 2)]
    expect(groupMapEvents(data, ([x, y]) => ({ x: x * 10, y }))).toHaveLength(1)
    const zoomed = groupMapEvents(data, ([x, y]) => ({ x: x * 100, y }))
    expect(zoomed).toHaveLength(2)
    expect(zoomed.map((group) => group.coordinates)).toEqual([
      [1, 0],
      [2, 0],
    ])
  })
  it('preserves catalog ties, transitive groups and strict pixel boundaries in a shuffled sweep', () => {
    const data = [
      point('right', 20, 4),
      point('separate', 15, -9),
      point('left', 20, -4),
      point('bridge', 30, 0),
      point('repeat', 10, 0),
      point('diagonal', 20, 7, 4),
      point('vertical', 20, 4, -5),
    ]
    const groups = groupMapEvents(data, project, 5)
    expect(groups.map((group) => group.events.map((event) => event.id))).toEqual([
      ['repeat', 'right', 'left', 'bridge'],
      ['separate'],
      ['diagonal'],
      ['vertical'],
    ])
    expect(groups[0].coordinates).toEqual([0, 0])
    expect(groupMapEvents(data, project, 0)).toHaveLength(data.length)
  })
  it('weights every visit in the original longitude branch even at identical screen points', () => {
    const data = [point('west', 20, -179), point('east', 10, 179), point('repeat', 30, 179)]
    const groups = groupMapEvents(data, ([x, y]) => ({ x: x < 0 ? x + 360 : x, y }), 3)
    expect(groups).toHaveLength(1)
    expect(groups[0].coordinates).toEqual([(-179 - 181 - 181) / 3, 0])
    expect(groups[0].events.map((event) => event.id)).toEqual(['east', 'west', 'repeat'])
  })
  it('groups crowded timeline nodes and leaves sparse endpoints separate', () => {
    const data = [
      point('end', 10, 1),
      point('same', 1, 1),
      point('start', 1, 1),
      point('out', 11, 1),
    ]
    const groups = groupTimelineEvents(data, 1, 10, 400)
    expect(groups).toHaveLength(2)
    expect(groups[0].events.map((event) => event.id)).toEqual(['same', 'start'])
    expect(groups.map((group) => group.position)).toEqual([0, 1])
  })
  it('uses one elapsed year between BCE and CE on the timeline', () => {
    const groups = groupTimelineEvents([point('bce', -1, 1), point('ce', 1, 1)], -1, 1, 400)
    expect(groups.map((group) => group.position)).toEqual([0, 1])
  })
  it('prefers a selected timeline record, otherwise the first with the highest importance', () => {
    const records = [2, 4, 4, 1].map((importance, index) => ({
      ...point(String(index), 10, index),
      importance,
    }))
    const groups = [{ events: records, position: 0.5 }]
    expect(timelineLabels(groups, 300).get(0)?.event).toBe(records[1])
    expect(timelineLabels(groups, 300, '3').get(0)?.event).toBe(records[3])
    expect(groups[0].events.map((event) => event.id)).toEqual(['0', '1', '2', '3'])
  })
  it('reserves spacing between labels and overlays', () => {
    const label = { left: 0, top: 0, right: 10, bottom: 10 }
    const nearby = { left: 12, top: 0, right: 22, bottom: 10 }
    expect(intersects(label, nearby, 0)).toBe(false)
    expect(intersects(label, nearby, 3)).toBe(true)
    expect(intersects(label, { left: 50, top: 50, right: 70, bottom: 70 })).toBe(false)
  })
})

it('selects adjacent timeline years without counting a year zero or losing same-year order', () => {
  const earlier = point('bce', -1, 1)
  const later = point('ce', 2, 1)
  const same = point('second', 2, 1)
  expect(timelineNeighbors([earlier, later, same], 1)).toEqual({
    previousEvent: earlier,
    nextEvent: later,
    nearest: earlier,
  })
  expect(timelineNeighbors([later, earlier, same], 2).nearest).toBe(later)
  expect(timelineNeighbors([], 1).nearest).toBeUndefined()
  const grouped = groupTimelineEvents([earlier, later, same], -1, 2, 20)
  expect(grouped[0].position).toBeCloseTo(2 / 3)
})
