import { afterEach, describe, it, expect, vi } from 'vitest'
import { trackCollections } from './track-atlas'
import { canReadInOrder, legPosition, compareView } from './track-playback'
import { rememberTrackStop, lastTrackStop } from './track-progress'
import type { RouteCoordinate } from '../data/topic-routes'

describe('travelling along a documented route', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })
  it('holds at the first station, follows guides and crosses the date line without wrapping', () => {
    const path: RouteCoordinate[] = [
      [170, 0],
      [180, 0],
      [190, 0],
    ]
    expect(legPosition(path, 0.75)).toEqual([170, 0])
    expect(legPosition(path, 0.875)[0]).toBeCloseTo(180)
    expect(legPosition(path, 1)[0]).toBeCloseTo(190)
    expect(
      legPosition(
        [
          [1, 2],
          [1, 2],
        ],
        0.9,
      ),
    ).toEqual([1, 2])
    const bend = legPosition(
      [
        [0, 0],
        [0, 10],
        [10, 10],
      ],
      0.875,
    )
    expect(bend[0]).toBe(0)
    expect(bend[1]).toBeGreaterThan(9)
  })
  it('never plays unordered ports or connects a gap', () => {
    const voyages = trackCollections.find((item) => item.id === 'zheng-he-voyages')!.routes
    expect(voyages.filter((item) => item.portsOnly).every((route) => !canReadInOrder(route))).toBe(
      true,
    )
    expect(canReadInOrder(voyages[0])).toBe(true)
    expect(
      canReadInOrder({
        ...voyages[0],
        stops: voyages[0].stops.map((stop) => ({ ...stop, breakBefore: true })),
      }),
    ).toBe(false)
    expect(compareView('unknown')).toBe('all')
  })
  it('resolves only existing records and survives broken or disabled storage', () => {
    let raw = ''
    vi.stubGlobal('localStorage', {
      setItem: (_: string, value: string) => {
        raw = value
      },
      getItem: () => raw,
    })
    rememberTrackStop('person-sushi', 'life-sushi', 'sushi-red-cliff')
    expect(lastTrackStop(trackCollections)?.index).toBe(17)
    rememberTrackStop('person-sushi', 'life-sushi', 'unknown')
    expect(lastTrackStop(trackCollections)).toBeUndefined()
    raw = '{'
    expect(lastTrackStop(trackCollections)).toBeUndefined()
    vi.stubGlobal('localStorage', undefined)
    expect(() => rememberTrackStop('a', 'b', 'c')).not.toThrow()
    expect(lastTrackStop(trackCollections)).toBeUndefined()
  })
})
