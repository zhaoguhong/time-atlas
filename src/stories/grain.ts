export const yuanShipments = [
  { year: 1283, sent: 46050, received: 42172 },
  { year: 1284, sent: 290500, received: 275610 },
  { year: 1285, sent: 100000, received: 90771 },
  { year: 1286, sent: 578520, received: 433905 },
  { year: 1287, sent: 300000, received: 297546 },
]

export const monthlyCargo = 12
export const extraCapacity = 4
const emptyStocks = { held: 0, port: 0, reserve: 0 }

/** One month, in 10,000 shi. Only stocks in Beijing are available for consumption. */
export function shipGrain(
  demand: number,
  seaQuota: number,
  closure: number,
  transfer: number,
  opening = emptyStocks,
  extraBoats = false,
) {
  const riverQuota = monthlyCargo - seaQuota
  const catchUp = extraBoats && !closure ? Math.min(extraCapacity, opening.held) : 0
  const river = (closure === 1 ? Math.min(4, riverQuota) : closure === 2 ? 0 : riverQuota) + catchUp
  const sea = closure === 3 ? 0 : seaQuota
  const landed = opening.port + river + sea
  const delivered = Math.min(transfer, landed)
  const draw = Math.min(opening.reserve, Math.max(0, demand - delivered))
  const extra = Math.max(0, delivered - demand)
  return {
    river,
    sea,
    delivered,
    port: landed - delivered,
    held: opening.held + monthlyCargo - river - sea,
    draw,
    short: Math.max(0, demand - delivered - draw),
    extra,
    reserve: opening.reserve + extra - draw,
  }
}

export interface DispatchPlan {
  demand: number
  quota: number
  transfer: number
  closure: number
  /** A single-month estimate ignores the reserves and recovery plan. */
  span: 1 | 6
  /** Initial disruption length in the six-month plan. */
  months: number
  reserve: number
  relief: number
}

/** A later delivery cannot undo an earlier shortage. Keep both the month and the running loss. */
export function dispatchLedger({
  demand,
  quota,
  transfer,
  closure,
  span,
  months,
  reserve,
  relief,
}: DispatchPlan) {
  let stocks = { ...emptyStocks, reserve: span === 6 ? reserve : 0 }
  let required = 0
  let delivered = 0
  let deficit = 0
  const entries = Array.from({ length: span }, (_, i) => {
    const month = i + 1
    const reopened = !!closure && span === 6 && month > months
    const condition = reopened ? 0 : closure
    const capacity = transfer + (reopened && (relief === 2 || relief === 3) ? extraCapacity : 0)
    const opening = stocks.reserve
    const openingPort = stocks.port
    const shipment = shipGrain(
      demand,
      quota,
      condition,
      capacity,
      stocks,
      reopened && (relief === 1 || relief === 3),
    )
    stocks = shipment
    deficit += shipment.short
    delivered += shipment.delivered
    // The smallest initial stock must cover the greatest shortfall at any point, not just at month six.
    required = Math.max(required, demand * month - delivered)
    return { ...shipment, month, condition, reopened, opening, openingPort, capacity, deficit }
  })
  return { entries, required, deficit, firstShort: entries.find((m) => m.short)?.month }
}
