import rivers from '../data/generated/story-rivers.json'
import type { Bounds, MapLine, MapStop, Position } from './StoryMap'

export const plainsWater = [
  'yellow-upper',
  'yellow',
  'wei',
  'huai',
  'han',
  'yangtze',
  'jinsha',
  'jialing',
]

// One point per prefecture for comparison, never a proxy for area or density.
export const districts = [
  {
    name: '河南郡',
    point: [112.62, 34.73],
    households: 114400,
    counties: 12,
    detail: '洛阳所在的河南郡。与丹阳郡只差一个县，户数却是它的两倍多。',
  },
  {
    name: '丹阳郡',
    point: [118.78, 32.06],
    households: 51500,
    counties: 11,
    detail: '建业所在的丹阳郡。向东看吴郡，两个郡所辖的县一样多。',
  },
  {
    name: '广陵郡',
    point: [119.43, 32.4],
    households: 8800,
    counties: 8,
    detail: '在江北，所辖县数跟魏郡、襄阳郡相同，登记户数在这六郡中最少。',
  },
  {
    name: '吴郡',
    point: [120.61, 31.31],
    households: 25000,
    counties: 11,
    detail: '在江南，有二万五千户。往西北看，约是江北广陵郡的三倍。',
  },
  {
    name: '魏郡',
    point: [114.6, 36.3],
    households: 40700,
    counties: 8,
    detail: '邺城一带。所辖的县与广陵郡一样多，户数却相差三万多。',
  },
  {
    name: '襄阳郡',
    point: [112.14, 32.04],
    households: 22700,
    counties: 8,
    detail: '在汉水边上，辖八县。再往东看吴郡，户数相近，县数却多了三个。',
  },
] as const

export const campaigns = [
  [
    '208年 · 赤壁',
    '曹军退到北岸，周瑜等在南岸。黄盖用诈降的书信让对面放松了戒备。',
    '火船从南岸驶近，北岸的船和营寨起火。曹军退走。',
  ],
  [
    '280年 · 灭吴',
    '西晋已经占有巴蜀。吴军在上游放暗锥、拦铁链。别处的晋兵同时攻向沿江各城。',
    '晋军以筏带走暗锥，烧断铁链。王濬的楼船经过夏口、武昌，直达建业。',
  ],
  [
    '589年 · 灭陈',
    '隋军准备渡江。沿江换防时总是大张旗鼓，陈军渐渐不以为意。',
    '韩擒虎夜渡采石，贺若弼从广陵出兵夺京口。建康东西两边，都有隋军上岸。',
  ],
] as const

const sites = {
  plateau: ['青藏高原', 91.6, 32.0],
  plain: ['华北平原', 115.54, 36.52],
  basin: ['四川盆地', 105.5, 30.62],
  middle: ['江汉平原', 113.08, 30.38],
  chengdu: ['成都', 104.07, 30.66],
  gorge: ['三峡', 109.96, 31.04],
  han: ['汉中', 107.04, 33.07],
  qin: ['秦岭', 108.87, 33.83],
  changan: ['长安', 108.94, 34.26],
  luo: ['洛阳', 112.62, 34.73],
  xu: ['许县', 113.85, 34.03],
  xiangyang: ['襄阳', 112.14, 32.04],
  jiangling: ['江陵', 112.2, 30.35],
  ye: ['建业', 118.78, 32.06],
  kang: ['建康', 118.78, 32.06],
  xia: ['夏口', 114.3, 30.59],
  wu: ['武昌', 114.88, 30.39],
  chibi: ['赤壁一带', 113.62, 29.88],
  caishi: ['采石', 118.45, 31.67],
  jingkou: ['京口', 119.45, 32.2],
  guangling: ['广陵', 119.43, 32.4],
  hengjiang: ['横江', 118.35, 31.77],
  heyang: ['河阳', 112.78, 34.91],
  bing: ['并州一带', 112.48, 37.75],
  gate: ['潼关', 110.3, 34.61],
  qingni: ['青泥一带', 109.33, 34.16],
  yingtian: ['应天', 118.78, 32.06],
  pingjiang: ['平江', 120.61, 31.31],
  lake: ['鄱阳湖', 116.23, 29.11],
  jin: ['济宁', 116.59, 35.41],
  bian: ['汴梁', 114.35, 34.8],
  lin: ['临清', 115.71, 36.84],
  zhi: ['直沽', 117.24, 39.09],
  tong: ['通州', 116.66, 39.91],
  dadu: ['大都', 116.4, 39.94],
} as const
type Site = keyof typeof sites
const at = (key: Site): Position => [sites[key][1], sites[key][2]]
const red = '#ae421e',
  green = '#075a4f'
function land(id: string, keys: Site[], color = red): MapLine {
  return { id, points: keys.map(at), color, dashed: true, arrow: true, width: 3 }
}

const point = ([x, y]: number[]): Position => [x, y]
function nearest(points: Position[], key: Site) {
  const [x, y] = at(key)
  const distance = ([a, b]: Position) => (a - x) ** 2 + (b - y) ** 2
  return points.reduce((best, p, i) => (distance(p) < distance(points[best]) ? i : best), 0)
}
// Natural Earth splits the river near lake mouths. Preserve the gaps, ordering
// the three main reaches from west to east for the animated direction.
const reaches = rivers
  .filter((r) => r.river === 'yangtze' && r.points.length > 2)
  .map((r) => r.points.map(point))
  .map((points) => (points[0][0] > points.at(-1)![0] ? points.reverse() : points))
  .sort((a, b) => a[0][0] - b[0][0])
function east(): MapLine[] {
  return reaches.map((p, i) => ({
    id: 'east' + i,
    color: red,
    width: 3,
    points: p.slice(
      i === 0 ? nearest(p, 'gorge') : 0,
      i === reaches.length - 1 ? nearest(p, 'ye') + 1 : undefined,
    ),
  }))
}
const wei = rivers.find((r) => r.river === 'wei')!.points.map(point)
const upperWei: MapLine = {
  id: 'wei',
  points: wei.slice(nearest(wei, 'changan')).reverse(),
  color: red,
  width: 3,
}

function districtStops(selected: number, measure: number): MapStop[] {
  const unit = measure ? 'counties' : 'households'
  const max = Math.max(...districts.map((d) => d[unit]))
  return districts.map((d, i) => ({
    key: d.name,
    name: d.name,
    point: d.point,
    color: measure ? green : red,
    shareOfMax: d[unit] / max,
    selected: i === selected,
    focus: true,
  }))
}

export function southwardMap(scene: number, step: number, measure = 0, profile = false) {
  let bounds: Bounds = [84, 22, 126, 45.5]
  let keys: Site[] = ['plateau', 'plain', 'basin', 'middle']
  let active: Site | undefined
  let lines: MapLine[] = []
  if (scene === 0) {
    if (profile || step === 2) {
      bounds = profile ? [107.46, 32.25, 110.42, 35.2] : [103.37, 29.8, 111.24, 35.55]
      keys = profile ? ['changan', 'qin'] : ['changan', 'han', 'chengdu', 'qin']
      active = 'qin'
    } else if (step === 1) {
      bounds = [109.6, 31.2, 121, 40.3]
      keys = ['plain', 'luo', 'xu', 'ye']
      active = 'plain'
    } else if (step === 3) {
      bounds = [103.25, 28.17, 120.04, 34.15]
      keys = ['chengdu', 'gorge', 'middle', 'ye']
      lines = east()
      active = 'ye'
    }
  } else if (scene === 1) {
    return {
      bounds: [110.35, 30.07, 122.25, 37.47] as Bounds,
      stops: districtStops(step, measure),
      lines,
    }
  } else if (scene === 2) {
    if (step === 0) {
      bounds = [109.23, 29.1, 116.52, 35.78]
      keys = ['luo', 'xu', 'xiangyang', 'jiangling', 'xia']
      active = 'xu'
    } else if (step === 1) {
      bounds = [109.95, 29.76, 115.12, 34.69]
      keys = ['xu', 'xiangyang', 'jiangling', 'xia']
      active = 'xiangyang'
    } else {
      bounds = [103.13, 28.05, 119.96, 34.42]
      keys = ['chengdu', 'gorge', 'xiangyang', 'jiangling', 'ye']
      active = 'gorge'
      if (step === 3) lines = east()
    }
  } else if (scene === 3) {
    if (step === 0) {
      bounds = [108.81, 33.84, 116.51, 38.65]
      keys = ['bing', 'heyang', 'luo']
      active = 'bing'
    } else if (step === 1) {
      bounds = [111.85, 34.2, 113.65, 35.3]
      keys = ['heyang', 'luo']
      active = 'heyang'
    } else {
      bounds = [110.7, 28.85, 115.57, 32.84]
      keys = ['xiangyang', 'jiangling', 'chibi']
      active = 'chibi'
    }
  } else if (scene === 4) {
    if (step === 0) {
      bounds = [112.53, 29.16, 114.71, 30.88]
      keys = ['chibi', 'xia']
      lines = [
        {
          id: 'fire',
          points: [
            [113.97, 29.38],
            [113.29, 30.39],
          ],
          color: red,
          arrow: true,
          width: 3,
          dashed: true,
        },
      ]
    } else if (step === 1) {
      bounds = [108.99, 28.38, 119.94, 33.28]
      keys = ['gorge', 'jiangling', 'xia', 'wu', 'ye']
      active = 'ye'
      lines = east()
    } else {
      bounds = [117.96, 31.34, 119.92, 32.69]
      keys = ['hengjiang', 'caishi', 'kang', 'guangling', 'jingkou']
      active = 'kang'
      lines = [land('west', ['hengjiang', 'caishi'], green), land('east', ['guangling', 'jingkou'])]
    }
  } else if (step < 2) {
    bounds = [108.32, 33.7, 111.02, 35.13]
    keys = step ? ['changan', 'gate', 'qingni'] : ['changan', 'gate']
    active = step ? 'gate' : 'changan'
    if (!step) lines = [upperWei]
  } else if (step === 2) {
    bounds = [115.45, 28.49, 121.56, 32.94]
    keys = ['lake', 'yingtian', 'pingjiang']
    active = 'yingtian'
    lines = [land('return', ['lake', 'yingtian'])]
  } else if (step === 3) {
    bounds = [109.22, 32.97, 118.39, 40.64]
    keys = ['jin', 'bian', 'luo', 'gate', 'dadu']
    active = 'gate'
    lines = [land('west', ['jin', 'bian', 'luo', 'gate'])]
  } else {
    bounds = [113.99, 36.16, 118.37, 40.73]
    keys = ['lin', 'zhi', 'tong', 'dadu']
    active = 'dadu'
    lines = [land('north', ['lin', 'zhi', 'tong', 'dadu'])]
  }
  const stops: MapStop[] = keys.map((key) => ({
    key,
    name: sites[key][0],
    point: at(key),
    crossingFrom: key === 'caishi' ? 'hengjiang' : key === 'jingkou' ? 'guangling' : undefined,
    color: active === key || key === 'jingkou' || key === 'guangling' ? red : green,
    selected: active === key,
  }))
  return { bounds, stops, lines }
}

// Reuse the detail routes, but keep a single extent and one point for the
// two historical names of the capital. Draw the chosen route last.
export function campaignOverlay(selected: number) {
  const layers = campaigns.map((_, i) => southwardMap(4, i))
  const muted = '#586a68'
  const lines: MapLine[] = layers.flatMap((layer, i) =>
    i === selected
      ? []
      : layer.lines.map((line) => ({
          ...line,
          color: muted,
          width: 2,
          dashed: true,
        })),
  )
  lines.push(...layers[selected].lines.map((line) => ({ ...line, color: red, width: 4 })))
  const labels: Site[][] = [
    ['chibi'],
    ['gorge', 'ye'],
    ['hengjiang', 'caishi', 'guangling', 'jingkou'],
  ]
  const stops = layers.flatMap((layer, i) =>
    layer.stops
      .filter((stop) => labels[i].some((key) => key === stop.key))
      .map((stop) => ({
        ...stop,
        focus: true,
        name: stop.key === 'ye' && selected === 2 ? '建康' : stop.name,
        selected: i === selected && !['hengjiang', 'guangling'].includes(stop.key),
        color: i === selected ? red : muted,
      })),
  )
  return { bounds: [108.99, 28.38, 120.16, 33.28] as Bounds, lines, stops }
}
