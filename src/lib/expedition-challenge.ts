import {
  campSnapshot,
  homeLog,
  initialPlan,
  lastDeparture,
  marchGap,
  simulate,
  wayHome,
} from './expedition'

/** The army must leave together at the end of this camp day, not just at
 * some point before its latest viable departure. Use the free ledger's rules. */
export const targetDay = 100
function attempt(teams: number, delay: number) {
  const m = simulate({ ...initialPlan, teams, delay, supply: 2 })
  const gap = marchGap(m)
  const trip = wayHome(m, 'camp', targetDay)
  const latest = lastDeparture(m, 'camp')
  const reason = gap
    ? 'march'
    : m.hold < targetDay
      ? 'camp'
      : !trip
        ? 'convoy'
        : trip.shortfall
          ? 'shortage'
          : 'success'
  // Replay the part of the trip which determines the result. A shortfall on
  // the very first morning leaves only the camp ledger to replay.
  const log = trip ? homeLog(m, trip) : []
  const days = gap ? m.days : log.length > 1 ? log.length - 1 : Math.min(m.hold, targetDay)
  return { teams, m, gap, trip, latest, reason, log, days } as const
}
export type Attempt = ReturnType<typeof attempt>

/** Food booked to the warehouses at the end of the replayed day. North
 * still owns a shipment until the carriers have brought it back to camp. */
export function challengeStores({ m, gap, log }: Attempt, day: number) {
  if (gap) {
    const km = m.march[day].km
    return {
      middle: km < m.middle ? m.middleStore : m.leftMiddle,
      north: km < m.north ? m.northStore : m.afterMarch,
    }
  }
  const returning = log.length > 1
  const stock = {
    middle: m.leftMiddle,
    north: campSnapshot(m, returning ? targetDay : day).unreceived,
  }
  if (returning) {
    for (const { at, draw } of log.slice(0, day + 1)) {
      if (at === '江口') stock.middle -= draw
      if (at === '斜峪关') stock.north -= draw
    }
  }
  return stock
}

export const challenges = [
  { id: 'return', delay: 0, choices: [7, 10, 20] },
  { id: 'rain', delay: 3, choices: [7, 8, 9] },
].map(({ id, delay, choices }) => ({
  id,
  delay,
  attempts: choices.map((teams) => attempt(teams, delay)),
}))

// Challenge answers have their own field. Opening a question over an existing
// free plan must neither reveal that plan as an answer nor change its inputs.
export function readChallenge(params: URLSearchParams) {
  const task = challenges.find(({ id }) => id === params.get('challenge'))
  if (!task) return
  const selected = task.attempts.find(({ teams }) => String(teams) === params.get('crew'))
  const raw = params.get('replay')
  const day =
    raw && /^\d+$/.test(raw) && selected && Number(raw) <= selected.days
      ? Number(raw)
      : (selected?.days ?? 0)
  return { task, selected, day }
}
export type Challenge = NonNullable<ReturnType<typeof readChallenge>>

export function challengeHash({ task, selected, day }: Challenge, withAnswer: boolean) {
  const params = new URLSearchParams({ challenge: task.id })
  if (withAnswer && selected) {
    params.set('crew', String(selected.teams))
    if (day !== selected.days) params.set('replay', String(day))
  }
  params.set('scene', '5')
  return '#' + params
}
