import { expect, test } from 'vitest'
import { caravan, bundleSize, packCapacity, oases, seasons } from './caravan-model'
import { ledger, springCost } from './farm-ledger'
import { heightAt, regionProjector, terrainSource } from './regions'
import { radians } from './relief'
import { storyParams } from '../lib/story-position'

const basePlan = { origin: 0, season: 0, loads: 12, cargo: 84, water: 0, station: 3, halt: 0 }

test('each oasis is checked before departure, including after a delay or a missed refill', () => {
  const normal = caravan(basePlan)
  expect(normal).toMatchObject({
    crew: 6,
    daily: 126,
    fullDays: 25,
    freight: 420,
    capacity: 1440,
    room: 1020,
    maxCargo: 86,
    fullKm: 760,
    carriedKm: 760,
  })
  expect(normal.firstStop).toBeUndefined()
  const dry = caravan({ ...basePlan, water: 1 })
  expect(dry.firstStop).toMatchObject({ start: 2, end: 4, days: 12, need: 1512 })
  expect(dry.carriedKm).toBe(410)
  expect(dry.maxCargo).toBeLessThan(0)
  const wait = caravan({ ...basePlan, halt: 2 })
  expect(wait.firstStop).toMatchObject({ start: 2, end: 3, days: 10, need: 1260 })
  expect(wait.maxCargo).toBe(36)
  expect(caravan({ ...basePlan, halt: 2, cargo: 36 }).firstStop).toBeUndefined()
  expect(caravan({ ...basePlan, halt: 2, cargo: 37 }).firstStop).toEqual(wait.firstStop)
})

test('a lost stop only changes what has to be carried together, not route distance or daily consumption', () => {
  let checked = 0
  for (const origin of [0, 1, 2])
    for (const season of seasons.keys())
      for (let loads = 4; loads <= 24; loads += 2)
        for (const halt of [0, 2, 6])
          for (const water of [0, 1, 2])
            for (let station = origin + 1; station < oases.length - 1; station++) {
              const common = { ...basePlan, origin, season, loads, halt, water, station }
              const normal = caravan({ ...common, water: 0 })
              for (const cargo of [0, 7 * loads, (packCapacity * loads) / bundleSize]) {
                const r = caravan({ ...common, cargo })
                if (
                  r.fullKm !== normal.fullKm ||
                  r.fullDays !== normal.fullDays ||
                  r.daily !== normal.daily ||
                  r.legs.reduce((n, l) => n + l.delay, 0) !== halt ||
                  r.legs.reduce((n, l) => n + l.need, 0) !== r.daily * r.fullDays ||
                  r.legs.some((l, i) => l.start !== (i ? r.legs[i - 1].end : origin)) ||
                  r.legs.at(-1)?.end !== oases.length - 1 ||
                  cargo <= r.maxCargo !== !r.firstStop ||
                  r.freight + r.room !== r.capacity ||
                  r.carriedKm > r.fullKm ||
                  r.room < 0 ||
                  r.hardest.need < normal.hardest.need
                )
                  throw new Error(JSON.stringify({ ...common, cargo }))
                checked++
              }
            }
  expect(checked).toBe(5346)
})

const household = { cash: 0, loan: 1000, harvest: 100, food: 60, market: 40 }
test('selling in whole units preserves change, grain for the family and any unpaid spring cost', () => {
  expect(ledger(household)).toMatchObject({
    due: 1200,
    surplus: 40,
    sell: 30,
    debt: 0,
    breakEven: 30,
  })
  expect(ledger({ ...household, market: 20 })).toMatchObject({ sell: 40, debt: 400 })
  expect(ledger({ ...household, market: 31 })).toMatchObject({ sell: 39, saved: 9 })
  expect(ledger({ ...household, harvest: 0 })).toMatchObject({
    debt: 1200,
    hunger: 60,
    breakEven: null,
  })
  expect(ledger({ ...household, cash: 1500, loan: 0 })).toMatchObject({
    saved: 500,
    sell: 0,
    breakEven: 0,
  })
  expect(ledger({ ...household, cash: 300, loan: 0 })).toMatchObject({
    shortage: 700,
    debt: 0,
    saved: 0,
  })
  expect(ledger({ ...household, cash: 0, loan: 1500 })).toMatchObject({
    fromCash: 500,
    due: 1800,
    sell: 33,
    saved: 20,
  })
})

test('the cash and grain balances hold separately when the harvest or cash runs out', () => {
  let checked = 0
  for (const cash of [0, 500, 1000, 1500])
    for (let loan = 0; loan <= 2000; loan += 100)
      for (const harvest of [0, 20, 61, 100, 200])
        for (const food of [0, 60, 120])
          for (const market of [1, 20, 37, 40, 100]) {
            const input = { cash, loan, harvest, food, market },
              r = ledger(input)
            if (
              r.shortage + cash + loan !== springCost + r.left ||
              r.debt + r.revenue + r.left !== r.due + r.saved ||
              r.reserved + r.surplus !== harvest ||
              r.sell > r.surplus ||
              r.reserved + r.hunger !== food ||
              (r.debt > 0 && r.sell !== r.surplus) ||
              (r.breakEven !== null && market >= r.breakEven) !== (r.debt === 0) ||
              r.revenue !== market * r.sell ||
              Object.values(r).some((n) => n !== null && n < 0)
            )
              throw new Error(JSON.stringify(input))
            checked++
          }
  expect(checked).toBe(6300)
})

test('terrain labels use the same NE–SW triangles and tilt as the rendered mesh', () => {
  const view = new DataView(new ArrayBuffer(8))
  ;[0, 400, 800, 2400].forEach((m, i) => view.setUint16(i * 2, m, true))
  expect(heightAt(view, 2, 0.25, 0.25)).toBe(300)
  expect(heightAt(view, 2, 0.75, 0.75)).toBe(1500)
  expect(heightAt(view, 2, 0.5, 0.5)).toBe(600)
  expect(heightAt(view, 2, 2, 5)).toBe(2400)
  const { grid } = terrainSource('hexi')
  const heights = new DataView(new ArrayBuffer(grid.size * grid.size * 2))
  const [x, y] = grid.center
  const origin = regionProjector('hexi', heights, 38)([x, y])
  expect(origin.y).toBeCloseTo(grid.factor * Math.sin(38 * radians))
  expect(regionProjector('hexi', heights, 0)([x, y])).toEqual({ x: 0, y: 0 })
})

test('an unrelated control does not leak into shared story links', () => {
  const hash = 'scene=4&cargo=75&bridge=2&market=29&voice=1&station=2&foo=x'
  expect(Object.fromEntries(storyParams('silk-road', hash))).toEqual({
    scene: '4',
    cargo: '75',
    station: '2',
  })
  expect(Object.fromEntries(storyParams('tax-money-markets', hash))).toEqual({
    scene: '4',
    market: '29',
  })
  expect(Object.fromEntries(storyParams('tang-turning-point', hash))).toEqual({
    scene: '6',
    siege: '3',
  })
})

test('old Shihao map controls lead to the corresponding stop and new links round-trip', () => {
  const id = 'tang-turning-point'
  for (const [hash, index] of [
    ['scene=1&focus=1', 2],
    ['scene=2&battle=1', 1],
    ['scene=3&bridge=2', 3],
    ['scene=5&proof=1', 2],
    ['scene=6&ending=0', 3],
  ] as const) {
    const updated = storyParams(id, hash).toString()
    expect(updated).toBe('siege=' + index + '&scene=6')
    expect(storyParams(id, updated).toString()).toBe(updated)
  }
  expect(storyParams(id, 'pass=1&flat=1&profile=1&position=18&scene=3&voice=1').toString()).toBe(
    'pass=1&flat=1&profile=1&position=18&scene=3',
  )
  expect(storyParams(id, 'scene=8&freight=3').toString()).toBe('freight=3&scene=8')
})
