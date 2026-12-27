import rivers from '../data/generated/story-rivers.json'
import type { Bounds, MapLine, MapStop, Position } from './StoryMap'

const towns = {
  xiang: ['襄阳、樊城', 112.14, 32.035],
  wan: ['南阳', 112.53, 33.0],
  ying: ['郢州', 112.59, 31.17],
  e: ['鄂州', 114.31, 30.55],
  jiang: ['江陵', 112.19, 30.35],
  deng: ['邓州', 112.09, 32.69],
  halted: ['粮船受阻', 111.69, 32.22],
  upstream: ['上游方向', 111.58, 32.45],
  river: ['下游方向', 112.34, 31.71],
  mouth: ['长江', 114.54, 30.63],
} as const
type Town = keyof typeof towns
const at = (key: Town): Position => [towns[key][1], towns[key][2]]
const ochre = '#b45828',
  pine = '#155e57'
const han = rivers.find((r) => r.river === 'han' && r.points.some(([x]) => x > 113))!.points
function nearest(key: Town) {
  const [x, y] = at(key)
  const distance = ([u, v]: number[]) => Math.hypot(x - u, y - v)
  return han.reduce((best, p, i) => (distance(p) < distance(han[best]) ? i : best), 0)
}
function byWater(start: Town, end: Town, blocked = false): MapLine {
  const a = nearest(start),
    b = nearest(end)
  const points = han.slice(Math.min(a, b), Math.max(a, b) + 1).map(([x, y]) => [x, y] as const)
  if (a > b) points.reverse()
  return { id: start + end, points, color: ochre, blocked, width: 4 }
}
function line(from: Town, to: Town, color = ochre): MapLine {
  return { id: from + to, points: [at(from), at(to)], dashed: true, width: 3, color }
}

export function xiangyangMap(scene: number, step: number) {
  let bounds: Bounds = [111.1, 30.06, 114.83, 33.5]
  let keys: Town[] = ['xiang', 'wan', 'ying', 'mouth']
  let lines: MapLine[] = []
  let active: Town = 'xiang'
  if (scene === 0) {
    bounds = [110.18, 30.1, 114.89, 33.53]
    active = keys[step]
    if (step === 1) lines = [line('wan', 'xiang')]
    if (step === 2) lines = [byWater('xiang', 'ying')]
    if (step === 3) lines = [byWater('xiang', 'e')]
  }
  if (scene === 1) {
    // The boat comes from upstream in the twin-city drawing. This is a
    // schematic obstruction, not the location of a particular siege work.
    const blocked = step % 2 === 1
    bounds = [111.08, 30.16, 114.95, 32.89]
    active = blocked ? 'halted' : 'xiang'
    keys = blocked ? ['halted', 'xiang', 'ying', 'mouth'] : ['upstream', 'xiang', 'ying', 'mouth']
    lines = blocked
      ? [byWater('upstream', 'halted'), byWater('halted', 'xiang', true)]
      : [byWater('upstream', 'xiang')]
    lines.push({ ...byWater('xiang', 'e'), color: pine, width: 2, dashed: true })
  }
  if (scene === 2) {
    if (step === 0) {
      bounds = [111.65, 30, 113.3, 33.45]
      keys = ['xiang', 'wan', 'jiang']
      lines = [line('wan', 'xiang', pine), line('jiang', 'xiang')]
      active = 'jiang'
    } else {
      keys = ['xiang', 'deng', 'ying', 'e']
      lines = [line('e', 'ying'), line('ying', 'xiang'), line('xiang', 'deng')]
      active = 'deng'
    }
  }
  if (scene === 3) {
    bounds = [111.58, 30.93, 113.25, 32.44]
    keys = ['xiang', 'river', 'ying']
    active = step === 0 ? 'ying' : 'river'
    lines =
      step === 0
        ? [byWater('ying', 'xiang')]
        : [byWater('ying', 'river'), byWater('river', 'xiang', true)]
  }
  if (scene === 4) {
    bounds = [111.28, 30.93, 112.99, 32.7]
    keys = step === 0 ? ['upstream', 'xiang', 'ying'] : ['xiang', 'river', 'ying']
    active = step === 0 ? 'upstream' : step === 1 ? 'ying' : 'river'
    lines =
      step === 0
        ? [byWater('upstream', 'xiang')]
        : step === 1
          ? [{ ...byWater('xiang', 'ying'), dashed: true, color: pine }]
          : [byWater('xiang', 'river'), byWater('river', 'ying', true)]
  }
  if (scene === 6) {
    bounds = [111.6, 30.05, 114.88, 32.45]
    keys = ['xiang', 'ying', 'e', 'mouth']
    active = keys[step]
    // Stop at Ying. The army diverted its boats into other waterways twice.
    lines = [byWater('xiang', 'ying')]
  }
  const stops: MapStop[] = keys.map((key) => ({
    key,
    name: scene === 1 && key === 'xiang' ? (active === key ? '粮船到襄阳' : '襄阳') : towns[key][0],
    point: at(key),
    selected: key === active,
    focus: key === 'xiang',
    color: key === active ? ochre : pine,
  }))
  return { bounds, lines, stops }
}
