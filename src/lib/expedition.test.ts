import { describe, expect, test } from 'vitest'
import {
  campMilestones,
  campSnapshot,
  carriers,
  encodeComparison,
  homeLog,
  initialPlan,
  lastDeparture,
  marchGap,
  origins,
  planFromParams,
  planHash,
  planRanges,
  readComparison,
  seasons,
  stages,
  simulate,
  supplyNames,
  wayHome,
  type Plan,
} from './expedition'
import { makeRoute, locationName, frameRoute } from '../stories/expedition-path'
import { projectGround } from '../stories/relief'

const run = (changes: Partial<Plan> = {}) => simulate({ ...initialPlan, ...changes })

describe('marching ledger', () => {
  test('a summer convoy from Chenggu completes the 151st kilometre on day eight', () => {
    // 8 × 17.85 km plus the hours saved on 41 km of level road (41 × 0.2).
    const m = run({ origin: 2, season: 1, carrier: 1, troops: 2, teams: 1, ration: 1200 })
    expect(m.march[8].km).toBe(151)
    expect(m.distance).toBe(151)
    expect(m.length - m.distance).toBe(140)
    expect(wayHome(m, 'march', 8)?.days).toBe(8)
  })
  test('soldiers and transport workers both eat every day, even when the road closes', () => {
    const m = run()
    expect(m).toMatchObject({
      troops: 100000,
      crew: 20000,
      daily: 96000,
      soldiers: 80000,
      transport: 16000,
      capacity: 1400000,
      remaining: 56000,
      length: 265,
      days: 14,
      reached: false,
      hold: 0,
      consumed: 1344000,
    })
    expect(Math.floor(m.distance)).toBe(239)
    expect(m.march[6]).toMatchObject({ km: 111, day: 6, stock: 824000 })
    const stalled = run({ delay: 4 })
    expect(stalled.march.slice(7, 11).map((d) => [d.km, d.state, d.stock])).toEqual([
      [111, '受阻', 728000],
      [111, '受阻', 632000],
      [111, '受阻', 536000],
      [111, '受阻', 440000],
    ])
    expect(stalled.days).toBe(m.days)
    expect(stalled.distance).toBe(m.march[10].km)
  })
  test('the next ration gap ends at a stocked depot, accounting for only the delay still ahead', () => {
    expect(marchGap(run())).toMatchObject({ to: '五丈原', days: 2, shortfall: 136000, spare: 0 })
    expect(marchGap(run({ supply: 1 }))).toBeNull()
    expect(marchGap(run({ supply: 2, delay: 6 }))).toEqual({
      from: '江口',
      to: '斜峪关',
      km: 250,
      days: 1,
      wait: 0,
      shortfall: 40000,
      spare: 0,
    })
    expect(marchGap(run({ supply: 1, teams: 0, delay: 14 }))).toMatchObject({
      from: '江口',
      to: '斜峪关',
      days: 13,
      wait: 4,
      shortfall: 1040000,
    })
    const winter = { teams: 0, season: 3, origin: 2, ration: 1200, supply: 1, delay: 12 }
    expect(marchGap(run({ ...winter, troops: 10 }))?.shortfall).toBe(400000)
    expect(marchGap(run({ ...winter, troops: 15 }))).toEqual({
      from: '城固',
      to: '江口',
      km: 137,
      days: 4,
      wait: 0,
      shortfall: 600000,
      spare: 0,
    })
    const empty = run({ supply: 1, carrier: 1, teams: 40, troops: 15, grain: 2 })
    expect(empty.middleStore + empty.northStore).toBe(0)
    expect(marchGap(empty)).toMatchObject({
      from: '江口',
      to: '五丈原',
      shortfall: 1248000,
      spare: 3792000,
    })
  })
  test('arrival-day loads are finite, the first dispatch takes a complete round trip', () => {
    const stores = run({ supply: 1 })
    const convoy = run({ supply: 2 })
    expect(stores.march).toEqual(convoy.march)
    expect(stores).toMatchObject({
      reached: true,
      remaining: 1304000,
      days: 16,
      hold: 13,
      leftMiddle: 824000,
      leftNorth: 8336000,
    })
    expect(stores.march.filter((d) => d.at).map((d) => [d.at, d.day, d.draw])).toEqual([
      ['江口', 6, 576000],
      ['斜峪关', 15, 864000],
    ])
    expect(convoy).toMatchObject({ hold: 100, cycle: 3, leftCamp: 40000, leftNorth: 0 })
    expect(convoy.camp.slice(0, 4).map((d) => d.draw)).toEqual([0, 0, 600000, 0])
    expect(convoy.camp.filter((d) => d.draw).at(-1)?.draw).toBe(536000)
    expect(run({ supply: 2, delay: 4 })).toMatchObject({ days: 20, hold: 96, stopped: 4 })
    expect(run({ supply: 2, delay: 6 })).toMatchObject({ days: 20, reached: false, stopped: 6 })
    expect(run({ supply: 2, teams: 1 })).toMatchObject({ hold: 10, leftNorth: 9522800 })
  })
  test('crew size, fodder, loading limits and feet on the ground are independent', () => {
    expect(run({ carrier: 1 })).toMatchObject({
      crew: 10000,
      transport: 56000,
      daily: 136000,
      days: 14,
      hold: 3,
      remaining: 496000,
    })
    expect(run({ carrier: 2 })).toMatchObject({
      crew: 40000,
      daily: 112000,
      days: 17,
      remaining: 96000,
      reached: false,
    })
    expect(run({ carrier: 2, supply: 2, season: 3, origin: 2 })).toMatchObject({
      cycle: 5,
      days: 27,
      length: 291,
      hold: 74,
    })
    expect(run({ carrier: 1, supply: 2, teams: 0 })).toMatchObject({
      crew: 0,
      daily: 80000,
      convoy: 0,
      pace: 18,
      hold: 9,
      leftNorth: 9680000,
    })
    expect(run({ carrier: 1, teams: 40, supply: 2, grain: 2 })).toMatchObject({
      capacity: 4000000,
      loaded: 2000000,
      middleStore: 0,
      northStore: 0,
    })
  })
  test('the camp clock accounts for outward travel, loading, partial delivery and exhaustion', () => {
    const m = run({ supply: 2 })
    expect(campMilestones(m)).toEqual([0, 1, 2, 3, 42, 100])
    expect(campSnapshot(m, 0)).toMatchObject({ stock: 1304000, status: '入营', convoyKm: m.length })
    expect(campSnapshot(m, 1)).toMatchObject({
      stock: 1208000,
      status: '到北口',
      convoyKm: m.north,
    })
    expect(campSnapshot(m, 2)).toMatchObject({
      stock: 1112000,
      status: '装粮',
      unreceived: 8336000,
    })
    expect(campSnapshot(m, 3)).toMatchObject({ stock: 1616000, draw: 600000, delivered: 600000 })
    expect(campSnapshot(m, 42)).toMatchObject({ draw: 536000, stock: 5608000, unreceived: 0 })
    expect(campSnapshot(m, 43)).toMatchObject({ stock: 5512000, convoyKm: undefined })
    expect(campSnapshot(m, 100)).toMatchObject({ stock: 40000, delivered: 8336000 })
    const winter = run({ supply: 2, carrier: 2, season: 3, origin: 2 })
    expect([0, 1, 2, 3, 4, 5].map((i) => campSnapshot(winter, i).convoyKm)).toEqual([
      291, 283.5, 276, 276, 283.5, 291,
    ])
    expect(campSnapshot(winter, 5).draw).toBe(1200000)
    for (const r of [
      run({ supply: 1 }),
      run({ supply: 2, teams: 0 }),
      run({ supply: 2, grain: 2 }),
    ]) {
      expect(campMilestones(r)).toEqual([0, r.hold])
      expect(campSnapshot(r, r.hold)).toMatchObject({
        stock: r.leftCamp,
        convoyKm: undefined,
        delivered: 0,
      })
    }
  })
  test('a return reserves every walking day, without charging for the same delay twice', () => {
    const m = run()
    expect(lastDeparture(m, 'camp')).toBeNull()
    expect(lastDeparture(m, 'march')).toBe(7)
    expect(wayHome(m, 'march', 7)).toMatchObject({
      km: 129,
      days: 7,
      loaded: 728000,
      shortfall: 0,
      stock: 56000,
    })
    const late = wayHome(m, 'march', 8)!
    expect(late).toMatchObject({
      days: 8,
      fundedDays: 6,
      loaded: 632000,
      stock: 56000,
      shortfall: 136000,
      legs: [{ to: '汉中', days: 8, draw: 0, stock: 56000 }],
    })
    expect(homeLog(m, late).at(-1)).toMatchObject({ km: 39, stock: late.stock })
    const stalled = run({ supply: 1, delay: 4 })
    expect(wayHome(stalled, 'march', 10)).toMatchObject({
      days: 6,
      shortfall: 0,
      legs: [
        { to: '江口', days: 0, draw: 384000 },
        { to: '汉中', days: 6, stock: 824000 },
      ],
    })
    expect(wayHome(stalled, 'march', 20)?.days).toBe(16)
    expect(wayHome(stalled, 'march', 5)?.legs.map((leg) => leg.to)).toEqual(['汉中'])
  })
  test('returning crews and leftover grain at the right warehouse determine the last camp day', () => {
    const stores = run({ supply: 1 })
    const m = run({ supply: 2 })
    expect(lastDeparture(stores, 'camp')).toBe(12)
    expect(wayHome(stores, 'camp', 13)).toMatchObject({
      shortfall: 40000,
      legs: [{ to: '斜峪关', draw: 0 }],
    })
    expect(wayHome(stores, 'camp', 12)?.legs).toEqual([
      { to: '斜峪关', days: 1, draw: 1344000, stock: 1400000 },
      { to: '江口', days: 9, draw: 824000, stock: 1360000 },
      { to: '汉中', days: 6, draw: 0, stock: 784000 },
    ])
    expect(wayHome(m, 'camp', 1)).toBeNull()
    expect(wayHome(m, 'camp', 2)).toBeNull()
    expect(wayHome(m, 'camp', 3)).toMatchObject({ loaded: 1400000, available: 1616000 })
    expect(lastDeparture(m, 'camp')).toBe(90)
    expect(wayHome(m, 'camp', 90)).toMatchObject({
      stock: 288000,
      shortfall: 0,
      days: 16,
      legs: [
        { to: '江口', days: 10, draw: 824000 },
        { to: '汉中', days: 6, draw: 0 },
      ],
    })
    expect(wayHome(m, 'camp', 91)).toMatchObject({
      shortfall: 56000,
      legs: [{ to: '江口', draw: 0 }],
    })
    expect(lastDeparture(run({ supply: 2, delay: 4 }), 'camp')).toBe(86)
    const noCrew = run({ supply: 2, teams: 0 })
    expect(lastDeparture(noCrew, 'camp')).toBeNull()
    expect(lastDeparture(noCrew, 'march')).toBe(15)
  })
  test('the returning flag stops before the first unfunded day, including in sight of a depot', () => {
    const m = run({ supply: 2 })
    const returning = homeLog(m, wayHome(m, 'camp', 90)!)
    expect(returning[10]).toMatchObject({ stock: 864000, at: '江口', draw: 824000 })
    expect(returning[16]).toMatchObject({ km: 0, stock: 288000, at: '汉中' })
    const trip = wayHome(m, 'camp', 91)!
    const late = homeLog(m, trip)
    expect(late).toHaveLength(10)
    expect(late[9].stock).toBe(40000)
    expect(trip.fundedDays).toBe(9)
    expect(trip.stock).toBe(late[9].stock)
    expect(trip.legs.at(-1)?.stock).toBe(trip.stock)
    expect(late[9].km).toBeGreaterThan(m.middle)
    expect(late.some((d) => d.draw)).toBe(false)
    const delayed = run({ supply: 1, delay: 4 })
    expect(homeLog(delayed, wayHome(delayed, 'march', 10)!)[0]).toMatchObject({
      stock: 1400000,
      draw: 384000,
      at: '江口',
    })
  })
  test('the final stop can still leave too little grain for the next morning', () => {
    for (const { m, from, day, fundedDays, at, draw, stock, shortfall } of [
      {
        m: run({ supply: 1, grain: 2 }),
        from: 'march',
        day: 13,
        fundedDays: 7,
        at: '江口',
        draw: 24000,
        stock: 80000,
        shortfall: 496000,
      },
      {
        m: run({ troops: 7, supply: 1, grain: 3 }),
        from: 'camp',
        day: 14,
        fundedDays: 1,
        at: '斜峪关',
        draw: 32000,
        stock: 40000,
        shortfall: 608000,
      },
    ] as const) {
      const trip = wayHome(m, from, day)!
      const back = homeLog(m, trip)
      expect(trip).toMatchObject({ fundedDays, stock, shortfall })
      expect(back).toHaveLength(fundedDays + 1)
      expect(back.at(-1)).toMatchObject({ at, draw, stock })
      expect(stock).toBeLessThan(m.daily)
      expect(trip.legs.at(-1)).toMatchObject({ stock, draw: 0 })
      expect(shortfall + stock).toBe(trip.legs.at(-1)!.days * m.daily)
    }
  })
  test('each ledger balances across origins, seasons, modes, routes, smallest and largest plans', () => {
    let cases = 0
    for (let origin = 0; origin < origins.length; origin++)
      for (let season = 0; season < seasons.length; season++)
        for (let carrier = 0; carrier < carriers.length; carrier++)
          for (let supply = 0; supply < supplyNames.length; supply++)
            for (const troops of [1, 10, 15])
              for (const teams of [0, 1, 19, 40])
                for (const ration of [600, 800, 1200])
                  for (const grain of [2, 12, 20])
                    for (const delay of [0, 4, 14]) {
                      const m = run({
                        origin,
                        season,
                        carrier,
                        supply,
                        troops,
                        teams,
                        ration,
                        grain,
                        delay,
                      })
                      const check = (ok: boolean) => {
                        if (!ok) throw Error(JSON.stringify(m.plan))
                      }
                      check(
                        m.budget === m.total + m.atHome + m.leftMiddle + m.leftNorth + m.leftCamp,
                      )
                      check(m.total === m.daily * (m.hold + m.days))
                      check(m.march.length === m.days + 1 && m.hold === m.camp.length)
                      for (const from of ['march', 'camp'] as const) {
                        const day = lastDeparture(m, from)
                        if (day === null) {
                          check(from === 'camp')
                          continue
                        }
                        const trip = wayHome(m, from, day)!
                        check(!trip.shortfall && trip.stock >= 0 && trip.loaded <= m.capacity)
                        const back = homeLog(m, trip)
                        check(trip.fundedDays === trip.days)
                        check(back.length === trip.days + 1)
                        check(back[trip.days].km === 0 && back[trip.days].stock === trip.stock)
                        for (let i = 1; i < back.length; i++) {
                          const d = back[i],
                            prev = back[i - 1]
                          check(d.km < prev.km && d.km >= 0 && prev.stock >= m.daily)
                          check(d.stock === prev.stock - m.daily + d.draw && d.stock <= m.capacity)
                          if (d.at === '斜峪关')
                            check(prev.km >= m.north - 1e-7 && d.km <= m.north + 1e-7)
                          if (d.at === '江口')
                            check(prev.km >= m.middle - 1e-7 && d.km <= m.middle + 1e-7)
                        }
                        check(
                          trip.days ===
                            (from === 'camp'
                              ? m.days - m.stopped
                              : m.march.slice(1, day + 1).filter((d) => d.state === '行军').length),
                        )
                        check(
                          trip.legs.reduce((s, leg) => s + leg.draw, trip.loaded) ===
                            trip.stock + m.daily * trip.days,
                        )
                        const north =
                          from === 'camp' ? campSnapshot(m, day).unreceived : m.afterMarch
                        for (const leg of trip.legs) {
                          check(leg.stock <= m.capacity && leg.draw >= 0 && leg.days >= 0)
                          if (leg.to === '江口')
                            check(trip.km >= m.middle && leg.draw <= m.leftMiddle)
                          else if (leg.to === '斜峪关')
                            check(trip.km >= m.north && leg.draw <= north)
                          else check(leg.to === m.origin && leg.draw === 0)
                        }
                      }
                      check(m.reached === (m.distance === m.length))
                      check(m.reached || (m.remaining < m.daily && !m.hold))
                      const gap = marchGap(m)
                      check(m.reached === (gap === null))
                      if (gap) {
                        check(
                          gap.km > m.distance &&
                            gap.days >= 1 &&
                            gap.wait >= 0 &&
                            gap.shortfall > 0,
                        )
                        check(gap.spare >= 0 && gap.spare <= m.capacity)
                        check(gap.shortfall + m.remaining === gap.days * m.daily)
                        if (gap.km === m.middle) check(!!m.leftMiddle && !gap.wait)
                        if (gap.km === m.north) check(!!m.afterMarch)
                        // Independently time the whole outbound trip to the next
                        // supply point, including the days already paid for.
                        let elapsed = 0
                        let start = 0
                        for (const segment of stages) {
                          const end = Math.min(gap.km, m.feeder + segment.end)
                          elapsed += (end - start) / (segment.pace * m.pace)
                          start = end
                        }
                        const days = Math.ceil(elapsed - 1e-8) + (gap.km > m.middle ? delay : 0)
                        check(m.days + gap.days === days)
                      }
                      check(m.leftCamp >= 0 && m.leftCamp < m.daily && m.stopped <= delay)
                      check(
                        m.afterMarch >= m.leftNorth &&
                          m.leftNorth >= 0 &&
                          m.leftMiddle >= 0 &&
                          m.atHome >= 0,
                      )
                      let prev = m.march[0]
                      for (const day of [...m.march.slice(1), ...m.camp]) {
                        check(
                          day.day === prev.day + 1 &&
                            day.stock === prev.stock - m.daily + day.draw &&
                            day.stock >= 0 &&
                            Number.isInteger(day.stock),
                        )
                        check(
                          day.km <= m.length &&
                            day.km >= prev.km &&
                            day.km > prev.km === (day.state === '行军'),
                        )
                        if (day.state === '驻扎') {
                          const snap = campSnapshot(m, day.day - m.days)
                          check(
                            snap.unreceived >= 0 &&
                              snap.unreceived + snap.delivered === m.afterMarch,
                          )
                          check(
                            snap.unreceived +
                              snap.stock +
                              day.day * m.daily +
                              m.leftMiddle +
                              m.atHome ===
                              m.budget,
                          )
                          check(
                            !day.draw ||
                              (supply === 2 &&
                                (day.day - m.days) % m.cycle === 0 &&
                                day.draw <= m.convoy),
                          )
                        } else {
                          check(day.stock <= m.capacity)
                          check(
                            !day.draw ||
                              (!!supply &&
                                ((prev.km < m.middle && day.km >= m.middle) ||
                                  (prev.km < m.north && day.km >= m.north))),
                          )
                        }
                        prev = day
                      }
                      cases++
                    }
    expect(cases).toBe(34992)
  })
})

test('a comparison round trips every input and never mixes defaults into a broken plan', () => {
  expect(encodeComparison(initialPlan)).toBe('v1.0.0.10.0.20.0.800.12.0')
  for (const key of Object.keys(planRanges) as (keyof Plan)[]) {
    const [min, max, step] = planRanges[key]
    for (let n = min; n <= max; n += step) {
      const plan = { ...initialPlan, [key]: n }
      expect(readComparison(encodeComparison(plan))).toEqual(plan)
    }
    for (const n of [min - 1, max + 1, min + 0.5, NaN])
      expect(readComparison(encodeComparison({ ...initialPlan, [key]: n }))).toBeNull()
  }
  for (const bad of [
    null,
    '',
    'v2.0.0.10.0.20.0.800.12.0',
    'v1.0.0.10.0.20.0.800.12',
    'v1.0.0.10.0.20.0.850.12.0',
    'v1.0.0..0.20.0.800.12.0',
  ])
    expect(readComparison(bad)).toBeNull()
})

test('shared plans keep the exact inputs and discard inconsistent values', () => {
  const plan: Plan = {
    origin: 2,
    season: 3,
    troops: 13,
    carrier: 2,
    teams: 0,
    supply: 2,
    ration: 1100,
    delay: 14,
    grain: 6,
  }
  const params = new URLSearchParams(planHash(plan))
  expect(planFromParams(params)).toEqual(plan)
  expect(params.get('scene')).toBe('3')
  for (const key of Object.keys(planRanges) as (keyof Plan)[]) {
    const [min, max] = planRanges[key]
    for (const bad of [
      '',
      ' ',
      String(min - 1),
      String(max + 1),
      'NaN',
      'Infinity',
      '1.5',
      '<script>',
    ]) {
      expect(planFromParams(new URLSearchParams([[key, bad]]))).toEqual(initialPlan)
    }
  }
  expect(planFromParams(new URLSearchParams('ration=850&troops=3&teams=-6'))).toEqual({
    ...initialPlan,
    troops: 3,
  })
})

test('the relief, sectional view and ledger use the same road and depot distances', () => {
  for (const [i, origin] of origins.entries()) {
    const route = makeRoute(origin.name)
    const m = run({ origin: i })
    expect(route.length).toBe(m.length)
    expect(route.stops.map((s) => s.km)).toEqual([
      0,
      ...[0, 40, 63, 96, 122, 172, 188, 203, 223, 235, 250].map((n) => n + origin.feeder),
    ])
    expect(locationName(route, m.middle)).toBe('江口')
    expect(locationName(route, m.north)).toBe('斜峪关')
    expect(locationName(route, m.length)).toBe('五丈原')
    expect(route.at(origin.feeder + 188)[2]).toBeGreaterThan(1600)
    expect(route.at(-3)).toEqual(route.points[0])
    expect(route.at(999)).toEqual(route.points.at(-1))
    for (const [width, height] of [
      [280, 128],
      [744, 552],
      [418, 152],
    ]) {
      for (const [bearing, tilt] of [
        [0, 0],
        [20, 51],
        [40, 51],
        [90, 66],
      ]) {
        const box = { width, height, cx: width / 2, cy: height / 2 }
        const view = frameRoute(route.points, width, height, bearing, tilt)
        const coordinates = route.points.map((p) => projectGround(p, view, box))
        expect(
          coordinates.every(
            (p) => p.x >= -1e-6 && p.x <= width + 1e-6 && p.y >= -1e-6 && p.y <= height + 1e-6,
          ),
        ).toBe(true)
      }
    }
  }
})
