// Year-level concordance from the Chinese Academy of Sciences' 中国历代年号索引表.
// https://agri-history.ihns.ac.cn/history/historic%20table.htm
import { compactYear, fromOrdinal, MIN_YEAR, PILLAR_MAX_YEAR, toOrdinal } from './history'
import { normalizeSearchText, type SearchQuery } from './search-text'

const reigns = [
  ['西汉', '建元', -140, -135],
  ['西汉', '元狩', -122, -117],
  ['东汉', '建武', 25, 56],
  ['东汉', '初平', 190, 193],
  ['东汉', '兴平', 194, 195],
  ['东汉', '建安', 196, 220],
  ['东汉', '延康', 220, 220],
  ['曹魏', '黄初', 220, 226],
  ['蜀汉', '章武', 221, 223],
  ['蜀汉', '建兴', 223, 237],
  ['蜀汉', '延熙', 238, 257],
  ['蜀汉', '景耀', 258, 263],
  ['蜀汉', '炎兴', 263, 263],
  ['孙吴', '黄武', 222, 229],
  ['孙吴', '建兴', 252, 253],
  ['西晋', '建兴', 313, 316],
  ['西晋', '建武', 304, 304],
  ['东晋', '建武', 317, 317],
  ['南齐', '建武', 494, 498],
  ['隋', '开皇', 581, 600],
  ['隋', '大业', 605, 617],
  ['唐', '武德', 618, 626],
  ['唐', '贞观', 627, 649],
  ['西夏', '贞观', 1102, 1114],
  ['唐', '开元', 713, 741],
  ['唐', '天宝', 742, 756],
  ['唐', '元和', 806, 820],
  ['东汉', '元和', 84, 87],
  ['南宋', '绍兴', 1131, 1162],
  ['南宋', '淳熙', 1174, 1189],
  ['元', '至元', 1264, 1294],
  ['元', '至元', 1335, 1340],
  ['元', '至正', 1341, 1367],
  ['明', '洪武', 1368, 1398],
  ['明', '建文', 1399, 1402],
  ['明', '永乐', 1403, 1424],
  ['明', '洪熙', 1425, 1425],
  ['明', '宣德', 1426, 1435],
  ['明', '正统', 1436, 1449],
  ['明', '景泰', 1450, 1457],
  ['明', '天顺', 1457, 1464],
  ['明', '成化', 1465, 1487],
  ['明', '弘治', 1488, 1505],
  ['明', '正德', 1506, 1521],
  ['明', '嘉靖', 1522, 1566],
  ['明', '隆庆', 1567, 1572],
  ['明', '万历', 1573, 1620],
  ['明', '泰昌', 1620, 1620],
  ['明', '天启', 1621, 1627],
  ['明', '崇祯', 1628, 1644],
  ['清', '顺治', 1644, 1661],
  ['清', '雍正', 1723, 1735],
  ['清', '嘉庆', 1796, 1820],
  ['清', '道光', 1821, 1850],
  ['清', '咸丰', 1851, 1861],
  ['清', '同治', 1862, 1874],
  ['清', '光绪', 1875, 1908],
  ['清', '宣统', 1909, 1911],
  ['北宋', '嘉祐', 1056, 1063],
  ['北宋', '熙宁', 1068, 1077],
  ['北宋', '元丰', 1078, 1085],
  ['北宋', '靖康', 1126, 1127],
  ['清', '康熙', 1662, 1722],
  ['清', '乾隆', 1736, 1795],
] as const

// Use one index for standalone and compound dates. A bare title can refer
// to several reigns, including repeated uses within a single dynasty.
type Reign = (typeof reigns)[number]
const dynastyAliases: Record<string, string[]> = {
  蜀汉: ['蜀'],
  曹魏: ['魏'],
  孙吴: ['吴', '东吴'],
}
const reignIndex = new Map<string, Reign[]>()
const datePatterns = new Set<string>()
for (const reign of reigns) {
  const [dynasty, name] = reign
  for (const prefix of ['', dynasty, dynasty + '朝', ...(dynastyAliases[dynasty] ?? [])]) {
    const label = normalizeSearchText(prefix + name)
    const entries = reignIndex.get(label) ?? []
    entries.push(reign)
    reignIndex.set(label, entries)
    datePatterns.add(prefix ? prefix + '\\s*' + name : name)
  }
}

const digits = '〇一二三四五六七八九'
function reignNumber(text: string) {
  if (text === '元') return 1
  if (/^\d+$/.test(text)) return Number(text)
  if (/^[一二三四五六七八九]$/.test(text)) return digits.indexOf(text)
  const tens = /^([一二三四五六七八九]?)十([一二三四五六七八九]?)$/.exec(text)
  if (tens)
    return (tens[1] ? digits.indexOf(tens[1]) : 1) * 10 + (tens[2] ? digits.indexOf(tens[2]) : 0)
  return 0
}

// A numeric but invalid year is still a year query. Keep it distinct from text.
export function civilYear(input: string) {
  const text = normalizeSearchText(input)
  const date = /^(公元前|前|公元|-)?(\d+)年?$/.exec(text)
  if (!date) return undefined
  return Number(date[2]) * (['公元前', '前', '-'].includes(date[1]) ? -1 : 1)
}

function reignQuery(input: string) {
  const text = normalizeSearchText(input).replace('嘉佑', '嘉祐')
  const match = /^(.+?)(元|[一二三四五六七八九十\d]+)年$/.exec(text)
  if (!match) return
  const entries = reignIndex.get(match[1])
  if (!entries) return
  return { entries, number: reignNumber(match[2]), label: match[2] }
}

export function invalidReignHint(input: string) {
  const query = reignQuery(input)
  if (!query || searchYears(input).length) return
  const ranges = query.entries.map(
    ([dynasty, name, from, to]) =>
      dynasty +
      name +
      '（' +
      compactYear(from) +
      (from === to ? '' : '—' + compactYear(to)) +
      '年）',
  )
  const bare = query.entries[0][1] + query.label + '年'
  const alternative = searchYears(bare).length ? bare : query.entries[0][1] + '元年'
  return { message: `年号和年份对不上。本站收录了${ranges.join('、')}。`, alternative }
}

export function searchYears(input: string): { year: number; reign?: string }[] {
  const year = civilYear(input)
  if (year !== undefined) {
    if (year && year >= MIN_YEAR && year <= PILLAR_MAX_YEAR) return [{ year }]
    return []
  }
  const query = reignQuery(input)
  if (!query || query.number < 1) return []
  return query.entries.flatMap(([dynasty, name, from, to]) => {
    const year = fromOrdinal(toOrdinal(from) + query.number - 1)
    return year <= to ? [{ year, reign: dynasty + name + query.label + '年' }] : []
  })
}

// Only a recognized reign or an explicit 年 can be joined to another word.
// Keep bare numbers in event names (e.g. 南海Ⅰ号) out of the date parser.
const reignLabels = [...datePatterns].sort((a, b) => b.length - a.length)
const dateInQuery = new RegExp(
  '(?:' +
    reignLabels.join('|') +
    ')\\s*(?:元|[一二三四五六七八九十\\d]+)\\s*年' +
    '|(?:公元前|前|公元|-)?\\d+\\s*年',
)

/** Strip the question only if what remains is just a date. */
export function dateQuestion(text: string) {
  const question =
    /^(?:请问|我想知道)?(.+?)(?:发生了?什么(?:事|大事)?|有(?:哪些|什么)(?:重要)?(?:大事|事件|史事))[？?。！!]*$/.exec(
      text,
    )
  return question && (civilYear(question[1]) !== undefined || searchYears(question[1]).length)
    ? question[1]
    : text
}

export function qualifiedYear({ terms }: SearchQuery) {
  const query = terms
    .join(' ')
    .replace(/公元\s+前/g, '公元前')
    .replace(/(公元前|公元|前|-)\s+(?=\d)/g, '$1')
    .replace(/嘉佑/g, '嘉祐')
  const match = dateInQuery.exec(query) ?? /(?:^|\s)(?:公元前|前|公元|-)?\d+(?=\s|$)/.exec(query)
  if (!match) return
  const context = (
    query.slice(0, match.index) +
    ' ' +
    query.slice(match.index + match[0].length)
  ).trim()
  if (!context) return
  const date = match[0].replace(/\s+/g, '')
  return { date, context, candidates: searchYears(date) }
}
