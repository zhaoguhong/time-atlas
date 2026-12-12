// Year-level concordance from the Chinese Academy of Sciences' 中国历代年号索引表.
// https://agri-history.ihns.ac.cn/history/historic%20table.htm
import { fromOrdinal, MIN_YEAR, PILLAR_MAX_YEAR, toOrdinal } from './history'

import { normalizeSearchText } from './search-text'

const reigns = [
  ['西汉', '建元', -140, -135],
  ['西汉', '元狩', -122, -117],
  ['东汉', '建武', 25, 56],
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
  ['明', '宣德', 1426, 1435],
  ['明', '嘉靖', 1522, 1566],
  ['明', '万历', 1573, 1620],
  ['明', '崇祯', 1628, 1644],
  ['清', '顺治', 1644, 1661],
  ['清', '雍正', 1723, 1735],
  ['清', '嘉庆', 1796, 1820],
  ['清', '道光', 1821, 1850],
  ['清', '咸丰', 1851, 1861],
  ['清', '同治', 1862, 1874],
  ['清', '光绪', 1875, 1908],
  ['清', '宣统', 1909, 1911],
  ['东汉', '建安', 196, 220],
  ['北宋', '嘉祐', 1056, 1063],
  ['北宋', '熙宁', 1068, 1077],
  ['北宋', '元丰', 1078, 1085],
  ['北宋', '靖康', 1126, 1127],
  ['清', '康熙', 1662, 1722],
  ['清', '乾隆', 1736, 1795],
] as const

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

export function searchYears(input: string): { year: number; reign?: string }[] {
  const year = civilYear(input)
  if (year !== undefined) {
    if (year && year >= MIN_YEAR && year <= PILLAR_MAX_YEAR) return [{ year }]
    return []
  }
  const text = normalizeSearchText(input).replace('嘉佑', '嘉祐')
  const match = /^(.+?)(元|[一二三四五六七八九十\d]+)年$/.exec(text)
  if (!match) return []
  const n = reignNumber(match[2])
  if (n < 1) return []
  return reigns.flatMap(([dynasty, name, from, to]) => {
    if (
      ![name, dynasty + name, dynasty + '朝' + name].some(
        (label) => normalizeSearchText(label) === match[1],
      )
    )
      return []
    const year = fromOrdinal(toOrdinal(from) + n - 1)
    return year <= to ? [{ year, reign: dynasty + name + match[2] + '年' }] : []
  })
}
