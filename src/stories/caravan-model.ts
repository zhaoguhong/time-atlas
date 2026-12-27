import type { Position } from './StoryMap'

// Modern centres, for comparing supply intervals. The distances are not historical stages.
export const oases = [
  { name: '武威', point: [102.64, 37.93] },
  { name: '张掖', point: [100.45, 38.93] },
  { name: '酒泉', point: [98.49, 39.73] },
  { name: '瓜州', point: [95.78, 40.52] },
  { name: '敦煌', point: [94.66, 40.14] },
] as const
export const seasons = [
  { name: '春秋', pace: 32, person: 5, pack: 8 },
  { name: '盛夏', pace: 28, person: 7, pack: 10 },
  { name: '寒冬', pace: 23, person: 5, pack: 9 },
]
export const packCapacity = 120
export const bundleSize = 5

function distance([x, y]: Position, [x1, y1]: Position) {
  const r = Math.PI / 180
  const a =
    Math.sin(((y1 - y) * r) / 2) ** 2 +
    Math.cos(y * r) * Math.cos(y1 * r) * Math.sin(((x1 - x) * r) / 2) ** 2
  return 5 * Math.round((12742 * Math.asin(Math.sqrt(a))) / 5)
}
const gaps = oases.slice(1).map((stop, i) => distance(oases[i].point, stop.point))

export interface CaravanPlan {
  origin: number
  season: number
  loads: number
  cargo: number
  water: number
  station: number
  halt: number
}
interface JourneyLeg {
  start: number
  end: number
  km: number
  days: number
  delay: number
  need: number
}
export function caravan(plan: CaravanPlan) {
  const { origin, season, loads, cargo, water, station, halt } = plan
  const { pace, person, pack } = seasons[season]
  const crew = Math.ceil(loads / 3) + 2
  const daily = person * crew + pack * loads
  const capacity = packCapacity * loads,
    freight = cargo * bundleSize
  const room = capacity - freight
  const legs: JourneyLeg[] = []
  let start = origin,
    km = 0,
    days = 0
  for (let i = origin; i < gaps.length; i++) {
    km += gaps[i]
    days += Math.ceil(gaps[i] / pace)
    if (i + 1 < gaps.length && (water === 2 || (water === 1 && i + 1 === station))) continue
    legs.push({ start, end: i + 1, km, days, delay: 0, need: daily * days })
    start = i + 1
    km = days = 0
  }
  // If two legs normally take the same time, add the wait to the earlier one only.
  const hardest = legs.reduce((a, b) => (a.days >= b.days ? a : b))
  hardest.delay = halt
  hardest.days += halt
  hardest.need += halt * daily
  const firstStop = legs.find((leg) => leg.need > room)
  const maxCargo = Math.floor((capacity - hardest.need) / bundleSize)
  const fullDays = legs.reduce((n, leg) => n + leg.days, 0)
  const fullKm = legs.reduce((n, leg) => n + leg.km, 0)
  const reached = firstStop?.start ?? gaps.length
  const carriedKm = gaps.slice(origin, reached).reduce((total, gap) => total + gap, 0)
  return {
    crew,
    daily,
    capacity,
    room,
    freight,
    legs,
    hardest,
    firstStop,
    maxCargo,
    fullDays,
    fullKm,
    reached,
    carriedKm,
  }
}
