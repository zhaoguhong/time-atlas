/** Teaching assumptions, independent of evidence about the 234 expedition.
 * Stocks and rates are integer kilograms. Distances are kilometres from the selected departure. */
export const origins = [
  { name: '汉中', feeder: 15 },
  { name: '勉县', feeder: 32 },
  { name: '城固', feeder: 41 },
] as const
export const seasons = [
  { name: '春', percent: 100 },
  { name: '夏', percent: 85 },
  { name: '秋', percent: 105 },
  { name: '冬', percent: 75 },
]
export const carriers = [
  { name: '人背', load: 30, people: 1, feed: 0, km: 18, crew: '一名运夫' },
  { name: '驮畜', load: 80, people: 0.5, feed: 2.4, km: 21, crew: '每两头配一名运夫' },
  { name: '手推车', load: 60, people: 2, feed: 0, km: 15, crew: '每车两名运夫' },
]
export const supplyNames = ['随军携带', '沿途设仓', '设仓并接运']
export const stages = [
  { end: 0, pace: 1.25 },
  { end: 172, pace: 1 },
  { end: 203, pace: 0.7 },
  { end: 235, pace: 0.9 },
  { end: 250, pace: 1.25 },
]
export const planRanges = {
  origin: [0, 2, 1],
  troops: [1, 15, 1],
  season: [0, 3, 1],
  carrier: [0, 2, 1],
  teams: [0, 40, 1],
  supply: [0, 2, 1],
  ration: [600, 1200, 100],
  grain: [2, 20, 1],
  delay: [0, 14, 1],
} as const
export type Plan = Record<keyof typeof planRanges, number>
export const initialPlan: Plan = {
  origin: 0,
  troops: 10,
  season: 0,
  carrier: 0,
  teams: 20,
  supply: 0,
  ration: 800,
  grain: 12,
  delay: 0,
}
export function planFromParams(params: URLSearchParams): Plan {
  const plan = { ...initialPlan }
  for (const key of Object.keys(planRanges) as (keyof Plan)[]) {
    const [min, max, step] = planRanges[key]
    const raw = params.get(key)?.trim()
    const value = Number(raw)
    if (
      raw &&
      Number.isInteger(value) &&
      value >= min &&
      value <= max &&
      (value - min) % step === 0
    )
      plan[key] = value
  }
  return plan
}

export function planHash(plan: Plan, scene = 3) {
  return new URLSearchParams([
    ...Object.entries(plan).map(([k, v]) => [k, String(v)]),
    ['scene', String(scene)],
  ]).toString()
}

// A shared comparison keeps only its inputs. Keep this order stable for older links.
const comparisonKeys = [
  'origin',
  'season',
  'troops',
  'carrier',
  'teams',
  'supply',
  'ration',
  'grain',
  'delay',
] as const satisfies readonly (keyof Plan)[]

export function encodeComparison(plan: Plan) {
  return ['v1', ...comparisonKeys.map((key) => plan[key])].join('.')
}

export function readComparison(value: string | null) {
  if (!value) return null
  const fields = value.split('.')
  if (fields.length !== comparisonKeys.length + 1) return null
  const params = new URLSearchParams(comparisonKeys.map((key, i) => [key, fields[i + 1]]))
  const plan = planFromParams(params)
  // Reject an invalid snapshot as a whole, without quietly filling in defaults.
  return encodeComparison(plan) === value ? plan : null
}

export function tons(kg: number) {
  return Number((kg / 1000).toFixed(2)).toLocaleString('zh-CN')
}

export interface LogEntry {
  day: number
  km: number
  state: '出发' | '行军' | '受阻' | '驻扎'
  draw: number
  at?: '江口' | '斜峪关' | '营地'
  stock: number
}

/** Advance through more than one section in a day without carrying yesterday's unused hours. */
function nextPosition(distance: number, pace: number, feeder: number, remaining = 1) {
  for (const { end, pace: factor } of stages) {
    const boundary = feeder + end
    if (distance >= boundary) continue
    const speed = pace * factor
    const time = (boundary - distance) / speed
    if (remaining + 1e-8 < time) {
      const km = distance + speed * remaining
      // Snap only floating point noise, keeping partial kilometres for tomorrow.
      return Math.abs(km - Math.round(km)) < 1e-8 ? Math.round(km) : km
    }
    distance = boundary
    remaining = Math.max(0, remaining - time)
  }
  return distance
}

export function simulate(plan: Plan) {
  const { feeder, name } = origins[plan.origin]
  const { people, load, feed, km } = carriers[plan.teams ? plan.carrier : 0]
  const troops = plan.troops * 10000
  const teams = plan.teams * 1000
  const crew = teams * people
  const soldiers = (troops * plan.ration) / 1000
  const transport = (crew * plan.ration) / 1000 + teams * feed
  const daily = soldiers + transport
  const convoy = teams * load
  const capacity = troops * 8 + convoy
  const budget = plan.grain * 1000000
  const length = feeder + 250
  const middle = feeder + 96
  const north = feeder + 235
  const pace = (km * seasons[plan.season].percent) / 100
  const cycle = 2 * Math.ceil((length - north) / (pace * 1.25)) + 1
  const loaded = Math.min(budget, capacity)
  const middleStore = plan.supply ? Math.min(budget - loaded, capacity) : 0
  const northStore = plan.supply ? budget - loaded - middleStore : 0
  const atHome = budget - loaded - middleStore - northStore
  let stock = loaded
  let leftMiddle = middleStore
  let leftNorth = northStore
  let delay = plan.delay
  let distance = 0
  let stopped = 0
  const march: LogEntry[] = [{ day: 0, km: 0, state: '出发', draw: loaded, stock }]
  // Each complete day is paid for at dawn. A cache reached that day can supply the following day.
  while (distance < length && stock >= daily) {
    const previous = distance
    const waiting = distance >= middle && delay > 0
    stock -= daily
    if (waiting) {
      delay--
      stopped++
    } else distance = nextPosition(distance, pace, feeder)
    let draw = 0
    let at: LogEntry['at']
    if (plan.supply && previous < middle && distance >= middle) {
      at = '江口'
      draw = Math.min(leftMiddle, capacity - stock)
      leftMiddle -= draw
    }
    if (plan.supply && previous < north && distance >= north) {
      at = '斜峪关'
      draw = Math.min(leftNorth, capacity - stock)
      leftNorth -= draw
    }
    stock += draw
    march.push({
      day: march.length,
      km: distance,
      state: waiting ? '受阻' : '行军',
      stock,
      draw,
      at,
    })
  }
  const days = march.length - 1
  const reached = distance >= length
  const remaining = stock
  const afterMarch = leftNorth
  // The same crews rotate between the camp and northern store, drawing rations from camp.
  // Only completed round trips deliver food. Crew and fodder are already included in daily.
  const camp: LogEntry[] = []
  if (reached) {
    while (stock >= daily) {
      const day = camp.length + 1
      stock -= daily
      const draw = plan.supply === 2 && day % cycle === 0 ? Math.min(convoy, leftNorth) : 0
      leftNorth -= draw
      stock += draw
      camp.push({
        day: day + days,
        km: length,
        state: '驻扎',
        stock,
        draw,
        at: draw ? '营地' : undefined,
      })
    }
  }
  const consumed = daily * days
  return {
    plan,
    origin: name,
    feeder,
    length,
    middle,
    north,
    troops,
    teams,
    crew,
    soldiers,
    transport,
    daily,
    convoy,
    capacity,
    budget,
    loaded,
    middleStore,
    northStore,
    atHome,
    pace,
    cycle,
    march,
    days,
    stopped,
    reached,
    distance,
    consumed,
    remaining,
    afterMarch,
    camp,
    hold: camp.length,
    leftMiddle,
    leftNorth,
    leftCamp: stock,
    total: consumed + daily * camp.length,
  }
}
export type Outcome = ReturnType<typeof simulate>

/** Day zero is arrival. Food in transit is charged to the store until handover. */
export function campSnapshot(m: Outcome, day: number) {
  const entry = m.camp[day - 1]
  const stock = entry?.stock ?? m.remaining
  const draw = entry?.draw ?? 0
  const delivered = stock + day * m.daily - m.remaining
  const unreceived = m.afterMarch - delivered
  const moving = m.plan.supply === 2 && m.teams > 0 && (unreceived > 0 || draw > 0)
  const single = (m.cycle - 1) / 2
  const elapsed = day % m.cycle
  const fraction = Math.min(elapsed, m.cycle - elapsed) / single
  // Split a leg evenly between its days for the schematic animation.
  const convoyKm = moving ? m.length - fraction * (m.length - m.north) : undefined
  const status = !day
    ? '入营'
    : draw
      ? '送到 ' + tons(draw) + ' 吨'
      : !moving
        ? '驻营'
        : elapsed < single
          ? '前往北口'
          : elapsed === single
            ? '到北口'
            : elapsed === single + 1
              ? '装粮'
              : '返回营地'
  return { day, status, stock, draw, delivered, unreceived, convoyKm }
}

export function campMilestones(m: Outcome) {
  const deliveries = m.camp.filter((d) => d.draw > 0)
  const last = deliveries.length ? deliveries[deliveries.length - 1].day - m.days : 0
  const firstTrip = last ? Array.from({ length: m.cycle }, (_, i) => i + 1) : []
  return [...new Set([0, ...firstTrip, last, m.hold])]
}

// Elapsed walking time at a point, excluding delays. Keep fractions across
// sections and round only at the end of each day's march.
function walkingTime(m: Outcome, km: number) {
  let start = 0
  let elapsed = 0
  for (const stage of stages) {
    const end = Math.min(m.feeder + stage.end, km)
    elapsed += (end - start) / (m.pace * stage.pace)
    if (end >= km) break
    start = end
  }
  return elapsed
}

const fullDays = (t: number) => Math.max(0, Math.ceil(t - 1e-8))

/** Food needed after the final funded day. A depot with an empty store
 * cannot be the next supply point. A delay begins the morning after Jiangkou. */
export function marchGap(m: Outcome) {
  if (m.reached) return null
  const goal =
    m.distance < m.middle && m.leftMiddle
      ? { to: '江口', km: m.middle }
      : m.distance < m.north && m.afterMarch
        ? { to: '斜峪关', km: m.north }
        : { to: '五丈原', km: m.length }
  const wait = goal.km > m.middle ? m.plan.delay - m.stopped : 0
  const days = fullDays(walkingTime(m, goal.km) - walkingTime(m, m.distance)) + wait
  const last = m.march.filter((d) => d.at).at(-1) ?? m.march[0]
  return {
    ...goal,
    days,
    wait,
    shortfall: days * m.daily - m.remaining,
    from: last.at ?? m.origin,
    spare: m.capacity - last.stock,
  }
}

export type Departure = 'march' | 'camp'

/** Independent what-if at the end of a day. A moving convoy cannot also carry
 * the army's baggage. Unused stores are accessible only on the return path.
 * Days describe the route as planned. Funded days and stocks reflect where
 * the party actually stops, even if it never reaches the next depot. */
export function wayHome(m: Outcome, from: Departure, day: number) {
  // A target date can fall after the last funded day of a plan.
  if (!Number.isInteger(day) || day < 0 || day > (from === 'camp' ? m.hold : m.days)) return null
  if (from === 'camp' && !m.reached) return null
  const camp = from === 'camp' ? campSnapshot(m, day) : undefined
  if (camp?.convoyKm !== undefined && camp.convoyKm !== m.length) return null
  const km = camp ? m.length : m.march[day].km
  const available = camp ? camp.stock : m.march[day].stock
  const loaded = Math.min(available, m.capacity)
  const time = walkingTime(m, km)
  const days = fullDays(time)
  let stock = loaded
  let fundedDays = 0
  let shortfall = 0
  const legs: { to: string; days: number; draw: number; stock: number }[] = []
  for (const stop of [
    { to: '斜峪关', km: m.north, store: camp ? camp.unreceived : m.afterMarch },
    { to: '江口', km: m.middle, store: m.leftMiddle },
    { to: m.origin, km: 0, store: 0 },
  ]) {
    if (stop.km > km || (stop.km && !stop.store)) continue
    const arrival = fullDays(time - walkingTime(m, stop.km))
    const duration = arrival - fundedDays
    // Food collected on arrival cannot cover an earlier morning.
    const walked = Math.min(duration, Math.floor(stock / m.daily))
    if (walked < duration) shortfall = duration * m.daily - stock
    stock -= walked * m.daily
    fundedDays += walked
    const draw = shortfall ? 0 : Math.min(stop.store, m.capacity - stock)
    stock += draw
    legs.push({ to: stop.to, days: duration, draw, stock })
    if (shortfall) break
  }
  return { km, available, loaded, days, fundedDays, legs, shortfall, stock }
}

/** A later delivery can make the return possible again, so check full days
 * backwards rather than assuming that the first shortage is permanent. */
export function lastDeparture(m: Outcome, from: Departure) {
  for (let day = from === 'camp' ? m.hold : m.days; day >= 0; day--) {
    const trip = wayHome(m, from, day)
    if (trip && !trip.shortfall) return day
  }
  return null
}

/** Replay only the days that can be paid for. Walking time is measured from
 * the original departure so reversing direction uses exactly the same slopes. */
export function homeLog(m: Outcome, trip: NonNullable<ReturnType<typeof wayHome>>) {
  const time = walkingTime(m, trip.km)
  const log = [{ km: trip.km, stock: trip.loaded, at: '', draw: 0 }]
  for (const leg of trip.legs) {
    for (let step = 0; step < leg.days; step++) {
      const stock = log[log.length - 1].stock - m.daily
      if (stock < 0) return log
      const left = time - log.length
      const km = left < 1e-8 ? 0 : nextPosition(0, m.pace, m.feeder, left)
      log.push({ km, stock, at: '', draw: 0 })
    }
    const day = log[log.length - 1]
    day.at = leg.to
    day.draw = leg.draw
    day.stock += leg.draw
  }
  return log
}
