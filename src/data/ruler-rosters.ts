import { qingRulerNote, qingRulers, qingRulerSource } from './qing-rulers'
import type { Source } from '../types'

interface RulerRoster {
  name: string
  aliases: string[]
  note: string
  sources: Source[]
  entries: { label: string; id?: string }[]
}

const songSource = {
  title: '《宋史》卷一至四十七 · 本纪',
  url: 'https://zh.wikisource.org/wiki/宋史_(四庫全書本)',
}

// Each row represents an accession. A restored ruler may occur more than once.
// Link only to an existing person record, independently of the succession list.
export const rulerRosters: Record<string, RulerRoster> = {
  tang: {
    name: '唐朝',
    aliases: ['唐朝', '唐代', '大唐', '唐'],
    note: '按即位先后排列，复位另列。武则天在690年改国号为周，705年中宗复位后恢复唐朝国号。李重茂、李裕都曾短暂即位。',
    sources: [
      { title: '《新唐书》卷一至十 · 本纪', url: 'https://zh.wikisource.org/zh-hant/新唐書' },
      {
        title: '《资治通鉴》卷二百九 · 710年',
        url: 'https://zh.wikisource.org/zh-hant/資治通鑑/卷209',
      },
      {
        title: '《新唐书》卷十 · 昭宗、哀帝',
        url: 'https://zh.wikisource.org/zh-hant/新唐書/卷010',
      },
    ],
    entries: [
      { label: '高祖 李渊', id: 'liyuan' },
      { label: '太宗 李世民', id: 'lishimin' },
      { label: '高宗 李治', id: 'q9703' },
      { label: '中宗 李显', id: 'q9717' },
      { label: '睿宗 李旦' },
      { label: '武周 武则天', id: 'wuzetian' },
      { label: '中宗复位', id: 'q9717' },
      { label: '少帝 李重茂' },
      { label: '睿宗复位' },
      { label: '玄宗 李隆基', id: 'lilongji' },
      { label: '肃宗 李亨' },
      { label: '代宗 李豫' },
      { label: '德宗 李适' },
      { label: '顺宗 李诵', id: 'reviewed-唐顺宗' },
      { label: '宪宗 李纯', id: 'reviewed-唐宪宗' },
      { label: '穆宗 李恒' },
      { label: '敬宗 李湛' },
      { label: '文宗 李昂' },
      { label: '武宗 李炎' },
      { label: '宣宗 李忱' },
      { label: '懿宗 李漼' },
      { label: '僖宗 李儇' },
      { label: '昭宗 李晔' },
      { label: '太子 李裕' },
      { label: '昭宗复位' },
      { label: '哀帝 李柷' },
    ],
  },
  'northern-song': {
    name: '北宋',
    aliases: ['北宋', '宋朝', '宋代', '两宋', '大宋', '宋'],
    note: '北宋九帝。靖康二年，徽宗、钦宗被金军俘虏，钦宗的弟弟赵构在应天府即位，史称南宋。',
    sources: [songSource],
    entries: [
      { label: '太祖 赵匡胤', id: 'zhaokuangyin' },
      { label: '太宗 赵炅', id: 'q7473' },
      { label: '真宗 赵恒', id: 'q7475' },
      { label: '仁宗 赵祯', id: 'q7477' },
      { label: '英宗 赵曙', id: 'reviewed-宋英宗' },
      { label: '神宗 赵顼', id: 'q7483' },
      { label: '哲宗 赵煦', id: 'song-zhezong' },
      { label: '徽宗 赵佶', id: 'q7486' },
      { label: '钦宗 赵桓', id: 'q7488' },
    ],
  },
  'southern-song': {
    name: '南宋',
    aliases: ['南宋', '宋朝', '宋代', '两宋', '大宋', '宋'],
    note: '南宋九帝。临安失守后，宋廷先后拥立赵昰、赵昺，最后退到广东沿海。',
    sources: [
      songSource,
      {
        title: '《宋史》卷四十七 · 瀛国公、二王',
        url: 'https://zh.wikisource.org/wiki/宋史_(四庫全書本)/卷047',
      },
    ],
    entries: [
      { label: '高宗 赵构', id: 'q7489' },
      { label: '孝宗 赵昚', id: 'q7492' },
      { label: '光宗 赵惇' },
      { label: '宁宗 赵扩', id: 'reviewed-宋宁宗' },
      { label: '理宗 赵昀', id: 'q7497' },
      { label: '度宗 赵禥', id: 'q7498' },
      { label: '恭帝 赵㬎' },
      { label: '端宗 赵昰' },
      { label: '末帝 赵昺' },
    ],
  },
  ming: {
    name: '明朝',
    aliases: ['明朝', '明代', '大明', '明'],
    note: '从洪武到崇祯共十六位皇帝。正统和天顺是明英宗前后两次在位的年号，两次之间由景泰帝在位。南明另有政权档案。',
    sources: [
      { title: '《明史》卷一至二十四 · 本纪', url: 'https://zh.wikisource.org/zh-hant/明史' },
      {
        title: '中国科学院自然科学史研究所《中国历代年号索引表》',
        url: 'https://agri-history.ihns.ac.cn/history/historic%20table.htm',
      },
    ],
    entries: [
      { label: '太祖 洪武', id: 'zhuyuanzhang' },
      { label: '惠帝 建文', id: 'q9961' },
      { label: '成祖 永乐', id: 'zhudi' },
      { label: '仁宗 洪熙' },
      { label: '宣宗 宣德', id: 'q9977' },
      { label: '英宗 正统', id: 'q9983' },
      { label: '景帝 景泰' },
      { label: '英宗 天顺', id: 'q9983' },
      { label: '宪宗 成化' },
      { label: '孝宗 弘治', id: 'q9994' },
      { label: '武宗 正德', id: 'q10007' },
      { label: '世宗 嘉靖', id: 'q10011' },
      { label: '穆宗 隆庆' },
      { label: '神宗 万历', id: 'q10061' },
      { label: '光宗 泰昌' },
      { label: '熹宗 天启' },
      { label: '思宗 崇祯', id: 'q10069' },
    ],
  },
  qing: {
    name: '清朝',
    aliases: ['清朝', '大清', '清代', '清'],
    note: qingRulerNote,
    sources: [qingRulerSource],
    entries: qingRulers,
  },
}
