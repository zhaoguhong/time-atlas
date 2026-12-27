import { expect, test } from 'vitest'
import { latitudeChoices, seaPosition, shipNoon } from './sea-clock'

test('a fast watch can put the boat on the wrong meridian even at noon', () => {
  expect(seaPosition(840, false, 0)).toMatchObject({ longitude: -30, estimate: -30, errorKm: 0 })
  expect(seaPosition(480, true, 60)).toMatchObject({ longitude: 60, estimate: 59 })
  expect(seaPosition(716, true, 30)).toMatchObject({ watch: 720, longitude: 1, estimate: 0 })
  expect(seaPosition(shipNoon, true, 0)).toMatchObject({ longitude: 0, estimate: -1 })
})

test('an error of four minutes is always westward, but the distance contracts with latitude', () => {
  expect(
    latitudeChoices.map((latitude) => Math.round(seaPosition(840, true, latitude).errorKm)),
  ).toEqual([111, 96, 71, 56])
  for (let minutes = 480; minutes <= 960; minutes += 4) {
    const atEquator = seaPosition(minutes, true, 0)
    for (const lat of latitudeChoices) {
      const correct = seaPosition(minutes, false, lat)
      const fast = seaPosition(minutes, true, lat)
      expect(correct.estimate).toBe(correct.longitude)
      expect(fast.estimate).toBe(correct.longitude - 1)
      expect(fast.errorKm).toBeCloseTo(atEquator.errorKm * Math.cos((lat * Math.PI) / 180), 8)
    }
  }
})
