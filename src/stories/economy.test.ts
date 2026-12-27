import { expect, test } from 'vitest'
import { dispatchLedger, monthlyCargo, shipGrain } from './grain'
import { ledger, springCost, threeHarvests } from './farm-ledger'

const interrupted = {
  demand: 10,
  quota: 3,
  transfer: 12,
  closure: 2,
  span: 6 as const,
  months: 3,
  reserve: 15,
  relief: 0,
}

test('a shortage in the third month remains on record after the granary refills', () => {
  const result = dispatchLedger(interrupted)
  expect(result).toMatchObject({ required: 21, firstShort: 3, deficit: 6 })
  expect(result.entries.map(({ reserve }) => reserve)).toEqual([8, 1, 0, 2, 4, 6])
  expect(result.entries[2]).toMatchObject({ held: 27, draw: 1, short: 6, delivered: 3, river: 0 })
  expect(result.entries[3]).toMatchObject({ held: 27, draw: 0, short: 0, delivered: 12, river: 9 })
  expect(dispatchLedger({ ...interrupted, reserve: 21 }).deficit).toBe(0)
  expect(dispatchLedger({ ...interrupted, reserve: 20 }).deficit).toBe(1)
})

test('a single-month estimate ignores the stored disruption length and reserves', () => {
  const plan = { ...interrupted, months: 1, relief: 3 }
  const single = dispatchLedger({ ...plan, span: 1 })
  expect(single.entries).toMatchObject([shipGrain(10, 3, 2, 12)])
  expect(single.deficit).toBe(7)
  const extended = dispatchLedger(plan)
  expect(extended.entries).toHaveLength(6)
  expect(extended.entries[1]).toMatchObject({ reopened: true, delivered: 16 })
  expect(extended.entries[5]).toMatchObject({ held: 0, port: 0, reserve: 27, deficit: 0 })
})

test('the two recovery measures move different queues without adding grain', () => {
  const end = (relief: number) => dispatchLedger({ ...interrupted, relief }).entries[5]
  expect(end(0)).toMatchObject({ held: 27, port: 0, reserve: 6, deficit: 6 })
  expect(end(1)).toMatchObject({ held: 15, port: 12, reserve: 6, deficit: 6 })
  expect(end(2)).toMatchObject({ held: 27, port: 0, reserve: 6, deficit: 6 })
  expect(end(3)).toMatchObject({ held: 15, port: 0, reserve: 18, deficit: 6 })

  // The transfer can also draw down grain that arrived at Tongzhou in an earlier month.
  const queue = dispatchLedger({ ...interrupted, transfer: 11, quota: 12, relief: 2 })
  expect(queue.entries[2].port).toBe(3)
  expect(queue.entries[3]).toMatchObject({ delivered: 15, port: 0, held: 0 })
  expect(queue.entries[4].delivered).toBe(12)
})

test('every monthly balance closes, including in drought, at sea and after reopening', () => {
  for (const demand of [4, 10, 14])
    for (let quota = 0; quota <= monthlyCargo; quota++)
      for (const transfer of [2, 9, 12])
        for (const closure of [0, 1, 2, 3])
          for (const months of [1, 2, 3])
            for (const relief of [0, 1, 2, 3])
              for (const reserve of [0, 15, 84]) {
                const plan = {
                  demand,
                  quota,
                  transfer,
                  closure,
                  span: 6 as const,
                  months,
                  relief,
                  reserve,
                }
                const result = dispatchLedger(plan)
                let held = 0,
                  port = 0,
                  stock = reserve,
                  deficit = 0
                for (const m of result.entries) {
                  deficit += m.short
                  if (
                    m.held + m.river + m.sea !== held + monthlyCargo ||
                    m.port + m.delivered !== port + m.river + m.sea ||
                    m.reserve + demand - m.short !== m.delivered + stock ||
                    m.opening !== stock ||
                    m.draw > stock ||
                    m.deficit !== deficit ||
                    Math.min(m.held, m.port, m.reserve, m.short, m.draw, m.extra) < 0 ||
                    (m.short > 0 && m.reserve > 0) ||
                    (m.month <= months && (m.condition !== closure || m.delivered > transfer)) ||
                    (m.month > months && m.condition !== 0) ||
                    (m.condition === 2 && m.river !== 0) ||
                    (m.condition === 3 && m.sea !== 0) ||
                    (m.condition === 1 && m.river > 4)
                  )
                    throw new Error(JSON.stringify({ plan, m }))
                  held = m.held
                  port = m.port
                  stock = m.reserve
                }
                if (result.deficit !== Math.max(0, result.required - reserve))
                  throw new Error(JSON.stringify(plan))
              }
})

const farmer = { cash: 0, loan: 1000, harvest: 75, food: 60, market: 20 }
const later = { harvest: 100, market: 40 }

test('only the on-time sale leaves the household short of food in the second year', () => {
  const second = { harvest: 45, market: 40 }
  const needs = (defer: boolean) =>
    threeHarvests(farmer, second, later, defer).map(({ balance: b }) => [b.shortage, b.hunger])
  expect(needs(false)).toEqual([
    [0, 0],
    [0, 15],
    [0, 0],
  ])
  expect(needs(true)).toEqual([
    [0, 0],
    [0, 0],
    [0, 0],
  ])
})

test('deferral keeps grain in the first autumn, not a remission of the original debt', () => {
  const now = threeHarvests(farmer, later, later, false)
  const next = threeHarvests(farmer, later, later, true)
  expect(now[0].balance).toEqual(ledger(farmer))
  expect(now[0].balance).toMatchObject({ sell: 15, stored: 0, debt: 900, deferred: 0 })
  expect(next[0].balance).toMatchObject({ sell: 0, stored: 15, debt: 1200, deferred: 1200, due: 0 })
  expect(next[1].balance).toMatchObject({ available: 115, due: 2400, sell: 55, debt: 200 })
  expect(now[2].balance).toMatchObject({ stored: 0, debt: 100 })
  expect(next[2].balance).toMatchObject({ stored: 5, debt: 0 })
  // If grain prices fall instead, the same deferral can leave a larger debt.
  const cheaper = { ...later, market: 10 }
  expect(threeHarvests(farmer, cheaper, cheaper, true)[2].balance.debt).toBeGreaterThan(
    threeHarvests(farmer, cheaper, cheaper, false)[2].balance.debt,
  )
})

test('grain, cash and debt roll over independently, while missing food and spring costs stay visible', () => {
  for (const cash of [0, 500, 1500])
    for (const loan of [0, 700, 1000, 2000])
      for (const harvest of [0, 75, 200])
        for (const food of [0, 60, 120])
          for (const market of [1, 11, 31, 100])
            for (const defer of [false, true]) {
              const family = { cash, loan, harvest, food, market }
              const rows = threeHarvests(family, { harvest, market: 37 }, later, defer)
              for (const { year, input, opening, balance: r } of rows) {
                const previous = rows[year - 2]?.balance
                if (
                  opening.stored !== (previous?.stored ?? 0) ||
                  opening.debt !== (previous?.debt ?? 0) ||
                  input.cash !== (previous?.saved ?? cash) ||
                  r.shortage + input.cash + loan !== springCost + r.left ||
                  r.reserved + r.hunger !== food ||
                  r.reserved + r.sell + r.stored !== input.harvest + opening.stored ||
                  r.saved + r.due + r.deferred !== r.left + r.revenue + r.debt ||
                  r.due + r.deferred !== opening.debt + loan + loan / 5 ||
                  r.deferred !== (defer && year === 1 ? loan + loan / 5 : 0) ||
                  r.revenue !== r.sell * input.market ||
                  Object.values(r).some((n) => n !== null && n < 0)
                )
                  throw new Error(JSON.stringify({ family, rows }))
              }
            }
})
