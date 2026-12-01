// Year-level concordance from the Chinese Academy of Sciences' 中国历代年号索引表.
// https://agri-history.ihns.ac.cn/history/historic%20table.htm
import { fromOrdinal, MIN_YEAR, PILLAR_MAX_YEAR, toOrdinal } from './history'

const reigns = [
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

export function searchYear(input: string): { year: number; reign?: string } | undefined {
  const text = input.normalize('NFKC').replace(/\s/g, '').replace('嘉佑', '嘉祐')
  const date = /^(公元前|前|公元|-)?(\d+)年?$/.exec(text)
  if (date) {
    const year = Number(date[2]) * (['公元前', '前', '-'].includes(date[1]) ? -1 : 1)
    if (year && year >= MIN_YEAR && year <= PILLAR_MAX_YEAR) return { year }
    return
  }
  const match = /^(.+?)(元|[一二三四五六七八九十\d]+)年$/.exec(text)
  if (!match) return
  const reign = reigns.find(([dynasty, name]) => match[1] === name || match[1] === dynasty + name)
  if (!reign) return
  const n = reignNumber(match[2])
  const year = fromOrdinal(toOrdinal(reign[2]) + n - 1)
  if (n > 0 && year <= reign[3]) return { year, reign: reign[0] + reign[1] + match[2] + '年' }
}
