import rivers from '../data/generated/story-rivers.json'
import type { Bounds, MapLine, MapStop, Position } from './StoryMap'

export const sichuanWater = ['yangtze', 'jialing', 'jinsha', 'han']
const sites = {
  chengdu: ['成都', 104.07, 30.66],
  dujiang: ['都江堰', 103.62, 31],
  han: ['汉中', 107.04, 33.07],
  pass: ['剑门', 105.56, 32.21],
  fort: ['剑阁', 105.56, 32.21],
  jian: ['剑州', 105.47, 32.03],
  li: ['利州', 105.84, 32.43],
  river: ['重庆', 106.58, 29.56],
  port: ['江州', 106.58, 29.56],
  gorge: ['三峡', 109.96, 31.04],
  kui: ['夔州一带', 109.46, 31.02],
  gui: ['归州一带', 110.72, 31.01],
  sui: ['遂州', 105.57, 30.52],
  fu: ['涪县', 104.74, 31.47],
  jia: ['葭萌', 105.7, 32.32],
  yin: ['阴平一带', 104.68, 32.95],
  you: ['江由', 104.83, 32.2],
} as const

type Site = keyof typeof sites
const at = (key: Site): Position => [sites[key][1], sites[key][2]]
const red = '#a94226',
  green = '#075a4f'
function land(id: string, keys: Site[], color = red, blocked = false): MapLine {
  return { id, points: keys.map(at), dashed: true, width: 3, color, blocked, arrow: !blocked }
}
const trunk = rivers.find((r) => r.river === 'yangtze' && r.points.some(([x]) => x < 108))!.points
function upstream(a: Site, b: Site): MapLine {
  const find = (key: Site) => {
    const [x, y] = at(key)
    const distance = ([u, v]: number[]) => Math.hypot(u - x, v - y)
    return trunk.reduce((best, p, i) => (distance(p) < distance(trunk[best]) ? i : best), 0)
  }
  const from = find(a),
    to = find(b)
  const points = trunk
    .slice(Math.min(from, to), Math.max(from, to) + 1)
    .map(([x, y]) => [x, y] as const)
  if (from > to) points.reverse()
  return { id: a + '-' + b, points, width: 3, color: red }
}

export const outcomes = [
  [
    '263年',
    '剑阁守住了。邓艾从阴平进山，到了江由，又在绵竹击败诸葛瞻。成都请降，姜维这才奉命放下兵器。',
  ],
  [
    '930年',
    '剑门丢了。后唐前锋一度打进剑州，主力却没跟上。赵廷隐从遂州赶回剑州，挡住了北来的援军。次年，后唐撤兵。934年，孟知祥在成都称帝。',
  ],
  [
    '965年',
    '剑门丢了。宋军从利州取得粮食，又分兵绕到关南。这一次，王全斌的主力接着打到了成都，孟知祥的儿子孟昶请降。',
  ],
] as const

export const passQuestions = [
  {
    prompt: '钟会堵在剑阁前。邓艾想从西边绕到涪县，打算从哪里进山？',
    ask: '邓艾从哪里进山？',
    result: '剑阁未破，成都请降',
    places: ['fu', 'yin', 'chengdu'],
    answer: 'yin',
    hint: '沿着剑阁往西北找。涪县是邓艾想去的地方，山路还在它北面。',
  },
  {
    prompt: '后唐前锋过了剑门，主力还没到。赵廷隐能从哪座正在围攻的城下抽兵，赶回剑州？',
    ask: '哪座城下能抽出援兵？',
    result: '剑门已破，后唐撤兵',
    places: ['sui', 'jian', 'chengdu'],
    answer: 'sui',
    hint: '剑州等着这支援兵。沿剑门向南看，哪座城在成都东面？',
  },
  {
    prompt: '宋军主力还在剑门以北。哪座刚夺来的城里有大批军粮，能供他们继续往南打？',
    ask: '宋军在哪里取得军粮？',
    result: '宋军破关，进抵成都',
    places: ['jian', 'chengdu', 'li'],
    answer: 'li',
    hint: '沿着剑门大道往回找，王全斌还没过关。',
  },
] as const
export const passPlaces = passQuestions.map(({ places }) =>
  places.map((key) => ({ key, name: sites[key][0] })),
)

export function sichuanMap(scene: number, step: number, guess?: string) {
  let bounds: Bounds = [103.38, 29.21, 110.12, 33.4]
  let keys: Site[] = ['chengdu', 'dujiang', 'han', 'gorge', 'river']
  let active: Site = keys[step]
  let lines: MapLine[] = []
  if (scene === 0) {
    if (step === 2) lines = [land('gold-ox', ['han', 'pass', 'chengdu'], green)]
    if (step === 3) lines = [upstream('gorge', 'river')]
  }
  if (scene === 1) {
    const last = step === 3
    bounds = last ? [103.52, 29.14, 110.23, 32.78] : [103.55, 30.38, 107.41, 33.51]
    keys = last ? ['chengdu', 'jia', 'port', 'gorge'] : ['chengdu', 'fu', 'jia', 'han']
    active = keys[last ? 0 : step === 0 ? 3 : step]
    if (step === 0) lines = [land('threat', ['han', 'jia'])]
    if (step === 1) lines = [land('greet', ['chengdu', 'fu'], green)]
    if (step === 2) lines = [land('garrison', ['fu', 'jia'])]
    if (last) lines = [land('turn', ['jia', 'fu', 'chengdu']), upstream('gorge', 'port')]
  }
  if (scene === 2) {
    bounds = [103.86, 30.31, 107.47, 33.45]
    keys = ['fort', 'han', 'chengdu']
    active = 'fort'
    lines = [land('zhong', ['han', 'fort'], green)]
    if (step >= 1) {
      keys.push('yin', 'you')
      lines.push(land('detour', ['yin', 'you']))
      active = 'you'
    }
    if (step >= 2) {
      keys.push('fu')
      lines.push(land('aim', ['you', 'fu']))
      active = 'fu'
    }
    if (step === 3) {
      active = 'chengdu'
      lines.push(land('surrender', ['chengdu', 'fort'], green, true))
    }
  }
  if (scene === 3) {
    bounds = [103.52, 30.2, 106.41, 32.87]
    keys = ['chengdu', 'pass', 'sui']
    active = 'sui'
    if (step === 0) lines = [land('siege', ['chengdu', 'sui'], green)]
    else {
      keys.push('jian')
      active = step === 1 ? 'pass' : 'jian'
      lines = [land('vanguard', ['pass', 'jian'])]
      if (step >= 2) lines.push(land('relief', ['sui', 'jian'], green))
      if (step === 3) {
        active = 'sui'
        lines = [land('withdraw', ['jian', 'pass']), land('relief', ['sui', 'jian'], green)]
      }
    }
  }

  if (scene === 4) {
    if (step === 0 || step === 3) {
      bounds = [103.49, 29.1, 111.18, 32.89]
      keys = ['chengdu', 'li', 'port', 'kui', 'gui']
      active = step === 0 ? 'gui' : 'chengdu'
      lines = [land('north', ['li', 'pass', 'chengdu']), upstream('gui', 'kui')]
      if (step === 3) lines.push(upstream('kui', 'port'))
    } else {
      bounds = [104.95, 31.73, 106.27, 32.82]
      keys = ['li', 'pass', 'jian']
      active = step === 1 ? 'li' : 'pass'
      lines = [land('advance', ['li', 'pass'])]
    }
  }
  if (scene === 5) {
    bounds = [103.62, 30.07, 106.15, 33.35]
    const question = passQuestions[step]
    if (guess !== undefined && guess !== question.answer) {
      keys = [step === 0 ? 'fort' : 'pass', ...question.places]
      active = keys[0]
      if (step === 1) lines = [land('vanguard', ['pass', 'jian'])]
    } else if (step === 0) {
      keys = ['fort', 'chengdu', 'yin', 'you', 'fu']
      active = 'you'
      lines = [land('detour', ['yin', 'you', 'fu'])]
    } else if (step === 1) {
      keys = ['pass', 'chengdu', 'sui', 'jian']
      active = 'jian'
      lines = [land('return', ['sui', 'jian'], green)]
    } else {
      keys = guess ? ['pass', 'chengdu', 'li', 'jian'] : ['pass', 'chengdu', 'li']
      active = 'chengdu'
      lines = [land('advance', ['li', 'pass', 'chengdu'])]
    }
  }
  if (scene === 5 && guess) active = keys.find((key) => key === guess) ?? active
  const stops: MapStop[] = keys.map((key) => ({
    key,
    name: scene === 4 && key === 'port' ? '渝州' : sites[key][0],
    point: at(key),
    fixed: scene === 5 && !passPlaces[step].some((p) => p.key === key),
    selected: key === active,
    focus: key === 'pass' || key === 'fort',
    color: key === active ? red : green,
  }))
  return { bounds, stops, lines }
}
