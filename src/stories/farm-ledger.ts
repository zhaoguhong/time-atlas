export const springCost = 1000
export interface Family {
  cash: number
  loan: number
  harvest: number
  food: number
  market: number
}

export function ledger(
  { cash, loan, harvest, food, market }: Family,
  opening = { stored: 0, debt: 0 },
  defer = false,
) {
  const gap = Math.max(0, springCost - cash)
  const shortage = Math.max(0, springCost - cash - loan)
  const left = Math.max(0, cash + loan - springCost)
  const interest = loan / 5
  // This experiment charges interest only on new principal. A deferral changes the due date.
  const owing = opening.debt + loan + interest
  const deferred = defer ? owing : 0
  const due = owing - deferred
  const available = opening.stored + harvest
  const reserved = Math.min(available, food)
  const hunger = food - reserved
  const surplus = available - reserved
  const fromCash = Math.min(left, due)
  const needs = due - fromCash
  const sell = Math.min(surplus, Math.ceil(needs / market))
  const revenue = sell * market
  const debt = deferred + Math.max(0, needs - revenue)
  const saved = left - fromCash + Math.max(0, revenue - needs)
  const breakEven = needs === 0 ? 0 : surplus > 0 ? Math.ceil(needs / surplus) : null
  return {
    gap,
    shortage,
    left,
    interest,
    deferred,
    due,
    available,
    reserved,
    hunger,
    surplus,
    fromCash,
    needs,
    sell,
    stored: surplus - sell,
    revenue,
    debt,
    saved,
    breakEven,
  }
}

type Crop = Pick<Family, 'harvest' | 'market'>

/** The same spring loan and protected food allowance each year, with one optional extension. */
export function threeHarvests(family: Family, second: Crop, third: Crop, defer: boolean) {
  let cash = family.cash
  let opening = { stored: 0, debt: 0 }
  return [family, second, third].map(({ harvest, market }, i) => {
    const input = { ...family, cash, harvest, market }
    const balance = ledger(input, opening, i === 0 && defer)
    const row = { year: i + 1, input, opening, balance }
    cash = balance.saved
    opening = { stored: balance.stored, debt: balance.debt }
    return row
  })
}
