import { describe, expect, test } from 'vitest'
import { campSnapshot, simulate, wayHome } from './expedition'
import {
  challengeHash,
  challengeStores,
  challenges,
  readChallenge,
  targetDay,
} from './expedition-challenge'
import { storyParams } from './story-position'

const read = (hash: string) => readChallenge(storyParams('marching-army', hash.replace(/^#/, '')))

describe('the hundred-day challenge', () => {
  test('each problem has one achievable choice and uses exactly the free ledger rules', () => {
    for (const { delay, attempts } of challenges) {
      expect(attempts.filter(({ reason }) => reason === 'success')).toHaveLength(1)
      for (const { teams, m, reason, log, trip } of attempts) {
        const expected = simulate({
          origin: 0,
          troops: 10,
          season: 0,
          carrier: 0,
          teams,
          supply: 2,
          ration: 800,
          grain: 12,
          delay,
        })
        expect(m).toEqual(expected)
        expect(trip).toEqual(wayHome(expected, 'camp', targetDay))
        if (reason === 'success') {
          expect(log).toHaveLength(17)
          expect(log.at(-1)).toMatchObject({ km: 0, stock: trip!.stock })
          expect(trip!.shortfall).toBe(0)
          expect(trip!.loaded + m.leftMiddle - trip!.days * m.daily).toBe(trip!.stock)
        }
      }
    }
  })

  test('packing enough for camp does not guarantee a funded first morning back', () => {
    const [small, medium, large] = read('challenge=return')!.task.attempts
    expect(small).toMatchObject({
      teams: 7,
      reason: 'camp',
      days: 47,
      latest: 45,
      trip: null,
      m: { convoy: 210000, daily: 85600, cycle: 3, leftCamp: 51200 },
    })
    expect(medium).toMatchObject({
      teams: 10,
      reason: 'success',
      days: 16,
      latest: 103,
      m: { hold: 113, daily: 88000, leftMiddle: 572000 },
      trip: { loaded: 1100000, available: 1220000, stock: 264000 },
    })
    expect(medium.log[10]).toMatchObject({ at: '江口', draw: 572000, stock: 792000 })
    expect(large).toMatchObject({
      teams: 20,
      reason: 'shortage',
      days: 100,
      latest: 90,
      m: { hold: 100, daily: 96000, leftMiddle: 824000 },
      trip: { loaded: 40000, shortfall: 920000, legs: [{ to: '江口', days: 10, draw: 0 }] },
    })
    expect(large.log).toHaveLength(1)
  })

  test('three days of delay can strand an army before the pass or leave its crew away', () => {
    const [small, medium, large] = read('challenge=rain')!.task.attempts
    expect(small).toMatchObject({
      teams: 7,
      reason: 'march',
      m: { stopped: 3, remaining: 68400 },
      gap: { to: '斜峪关', shortfall: 17200, days: 1 },
      days: 17,
      trip: null,
    })
    expect(medium).toMatchObject({
      teams: 8,
      reason: 'convoy',
      days: 100,
      trip: null,
      latest: 102,
    })
    expect(campSnapshot(medium.m, targetDay)).toMatchObject({
      convoyKm: medium.m.north,
      stock: 233600,
    })
    expect(wayHome(medium.m, 'camp', 102)).toMatchObject({ shortfall: 0, stock: 163200 })
    expect(large).toMatchObject({
      teams: 9,
      reason: 'success',
      days: 16,
      trip: { stock: 221600 },
    })
  })

  test('only the mandatory next run takes the 8,000 carriers out of camp on day 100', () => {
    const { m } = read('challenge=rain&crew=8')!.selected!
    const previous = campSnapshot(m, targetDay - 1)
    expect(previous).toMatchObject({ draw: 240000, stock: 320000, unreceived: 963200 })
    expect(wayHome(m, 'camp', targetDay)).toBeNull()
    // Counterfactual only. Keep all deliveries through day 99, but switch to
    // depot-only transport before sending anyone out on day 100.
    const stopped = { ...m, plan: { ...m.plan, supply: 1 } }
    expect(campSnapshot(stopped, targetDay)).toMatchObject({
      convoyKm: undefined,
      stock: previous.stock - m.daily,
      draw: 0,
      unreceived: previous.unreceived,
    })
    expect(wayHome(stopped, 'camp', targetDay)).toMatchObject({
      loaded: 233600,
      stock: 265600,
      shortfall: 0,
      legs: [
        { to: '斜峪关', draw: 892800 },
        { to: '江口', draw: 521600 },
        { to: '汉中', draw: 0 },
      ],
    })
  })

  test('an absent ledger entry can never stand in for day zero', () => {
    const [small] = read('challenge=return')!.task.attempts
    for (const from of ['march', 'camp'] as const) {
      const m = small.m
      for (const n of [NaN, -1, 3.2, (from === 'camp' ? m.hold : m.days) + 1])
        expect(wayHome(m, from, n)).toBeNull()
      expect(wayHome(m, from, 0)).not.toBeNull()
    }
  })

  test('each map frame accounts for both stores, meals and grain left at camp', () => {
    for (const { attempts } of challenges) {
      for (const attempt of attempts) {
        const { m, days, log, gap, trip } = attempt
        for (let day = 0; day <= days; day++) {
          const { middle, north } = challengeStores(attempt, day)
          expect(middle).toBeGreaterThanOrEqual(0)
          expect(north).toBeGreaterThanOrEqual(0)
          const meals = gap ? day : m.days + (log.length > 1 ? targetDay : 0) + day
          const stock = gap
            ? m.march[day].stock
            : log.length > 1
              ? log[day].stock + trip!.available - trip!.loaded
              : campSnapshot(m, day).stock
          expect(stock + meals * m.daily + middle + north).toBe(m.budget)
        }
      }
    }
    const chosen = read('challenge=return&crew=10')!.selected!
    expect(challengeStores(chosen, 9).middle).toBe(572000)
    expect(challengeStores(chosen, 10).middle).toBe(0)
  })

  test('a problem has no answer or leaked free plan and a solution reopens on the same day', () => {
    for (const { id, attempts } of challenges) {
      for (const { teams, days } of attempts) {
        for (let n = 0; n <= days; n++) {
          const trial = read(
            'challenge=' + id + '&crew=' + teams + '&teams=32&troops=2&replay=' + n,
          )!
          expect(trial.selected?.teams).toBe(teams)
          expect(trial.day).toBe(n)
          const question = challengeHash(trial, false)
          expect(question).toBe('#challenge=' + id + '&scene=5')
          expect(read(question)?.selected).toBeUndefined()
          const result = challengeHash(trial, true)
          expect(result).not.toMatch(/teams=|troops=/)
          expect(read(result)?.selected).toBe(trial.selected)
          expect(read(result)?.day).toBe(n)
        }
      }
    }
    for (const malformed of ['crew=10', 'challenge=oops&crew=10', 'challenge=constructor'])
      expect(read(malformed)).toBeUndefined()
    for (const malformed of ['teams=10', 'crew=9', 'crew=010', 'crew=10.0', 'crew=10e0'])
      expect(read('challenge=return&' + malformed)?.selected).toBeUndefined()
    for (const invalid of ['-1', '0.5', '2e0', 'undefined', '17'])
      expect(read('challenge=return&crew=10&replay=' + invalid)?.day).toBe(16)
  })
})
