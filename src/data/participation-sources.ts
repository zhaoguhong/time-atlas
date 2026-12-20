import type { HistoryEvent, Person, Source } from '../types'
import { bookUrl } from './sources'
import {
  berenguerRamon,
  daiViet,
  durhamBishops,
  gateshead,
  odoBiography,
  ramonBerenguer,
  viLongAnnal,
} from './historical-additions-world'

// Use each edition's actual section IDs. Some chapters (notably 武帝纪)
// have no anchors, so give the date in the label instead.
function sanguozhi(volume: number, passage: string, anchor?: string): Source {
  return {
    title: `《三国志》卷${volume} · ${passage}`,
    url: bookUrl('三國志', String(volume)) + (anchor ? '#' + anchor : ''),
  }
}
const whiteHorse = sanguozhi(1, '武帝纪建安五年四月')
const wuchao = sanguozhi(1, '武帝纪建安五年十月')
const xunYou = sanguozhi(10, '荀攸传', '荀攸')
const zhangHe = sanguozhi(17, '张郃传', '張郃')
const xuHuang = sanguozhi(17, '徐晃传', '徐晃')
const zhangLiao = sanguozhi(17, '张辽传', '張遼')
const liuBei = sanguozhi(32, '先主传', '先主_劉備')
const guanYu = sanguozhi(36, '关羽传', '關羽')
const maSu = sanguozhi(39, '马良传附马谡', '馬良')
const sunQuan = sanguozhi(47, '吴主传', '孫權')
const north = { title: '英国《国家传记辞典》奥多条 · 1080年北征', url: odoBiography.url }
const marriage = [
  { title: '《越史略》卷中 · 仁宗壬戌年', url: viLongAnnal.url + '#仁宗' },
  { title: '《大越史记全书》越译本 · PDF 第266页', url: daiViet.url + '#page=266' },
]

function sharedPassage(ids: string[], title: string, url: string): Record<string, Source[]> {
  return Object.fromEntries(ids.map((id) => [id, [{ title, url }]]))
}

// Explicit passage choices only. A general event citation does not establish
// every participant's role, much less that person's physical presence.
const citations: Record<string, Record<string, Source[]>> = {
  'yue-defeats-wu': sharedPassage(
    ['early-plus-person-fanli', 'early-plus-person-wenzhong'],
    '《史记》卷41 · 越王勾践世家',
    bookUrl('史記', '41') + '#越王句踐',
  ),
  'jia-yi-owl': sharedPassage(
    ['q301650', 'q7221'],
    '《史记》卷84 · 贾谊',
    bookUrl('史記', '84') + '#賈誼',
  ),
  'early-plus-wen-remove-punishment': sharedPassage(
    ['early-plus-person-tiying', 'early-plus-person-chunyu-yi'],
    '《史记》卷105 · 仓公',
    bookUrl('史記', '105') + '#倉公',
  ),
  'han-palace-crisis': {
    q450370: [{ title: '《后汉书》卷69 · 何进传', url: bookUrl('後漢書', '69') + '#何進' }],
  },
  'sunce-jiangdong': sharedPassage(
    ['q450370', 'early-plus-person-zhangzhao', 'early-plus-person-zhanghong'],
    '《三国志》卷46 · 孙策传',
    bookUrl('三國志', '46') + '#孫策',
  ),
  dongzhuo: { 'cao-hong': [sanguozhi(9, '曹洪传', '曹洪')] },
  xuchang: { q1275315: [sanguozhi(10, '荀彧传 · 建安元年', '荀彧')] },
  guandu: {
    caocao: [wuchao, xunYou],
    yuanshao: [wuchao, zhangHe],
    q1275315: [sanguozhi(10, '荀彧传 · 建安五年书信', '荀彧')],
    q1325053: [xunYou],
    q559700: [sanguozhi(10, '贾诩传', '賈詡'), xunYou],
    'xu-you': [wuchao],
    'chunyu-qiong': [sanguozhi(1, '武帝纪及裴注引《曹瞒传》')],
    'cao-hong': [xunYou, wuchao],
    'xu-huang': [xuHuang, xunYou],
    'zhang-he': [sanguozhi(17, '张郃传及裴松之按语', '張郃')],
    'zhang-liao': [whiteHorse],
    q222797: [guanYu, whiteHorse],
  },
  'hefei-xiaoyao': {
    'zhang-liao': [zhangLiao],
    sunquan: [sunQuan],
    'ling-tong': [sanguozhi(55, '凌统传', '凌統')],
    'gan-ning': [sanguozhi(55, '甘宁传', '甘寧')],
    caocao: [zhangLiao],
  },
  hanzhong: { liubei: [liuBei], caocao: [liuBei], 'zhang-he': [zhangHe], q378547: [liuBei] },
  'yanzhou-guan': {
    q222797: [guanYu, sunQuan],
    q470080: [sanguozhi(54, '吕蒙传', '呂蒙')],
    sunquan: [sunQuan],
    caocao: [guanYu, xuHuang],
    'ma-zhong-wu': [sanguozhi(55, '潘璋传', '潘璋')],
    'xu-huang': [xuHuang],
  },
  'early-plus-zhuge-south': {
    zhugeliang: [
      sanguozhi(43, '李恢传', '李恢'),
      sanguozhi(35, '诸葛亮传裴注引《汉晋春秋》', '諸葛亮'),
    ],
    'li-hui-shu': [sanguozhi(43, '李恢传', '李恢')],
    'ma-zhong-shu': [sanguozhi(43, '马忠传', '馬忠')],
    'ma-su': [sanguozhi(39, '马良传裴注引《襄阳记》', '馬良')],
  },
  'northern-expedition': {
    zhugeliang: [sanguozhi(35, '诸葛亮传 · 建兴六年', '諸葛亮')],
    'ma-su': [maSu, zhangHe],
    'zhang-he': [zhangHe],
    q197481: [sanguozhi(35, '诸葛亮传 · 箕谷疑兵', '諸葛亮')],
  },
  chushibiao: { q740867: [sanguozhi(35, '诸葛亮传 · 出师表', '諸葛亮')] },
  'early-plus-qieyun': {
    'early-plus-person-lu-fayan': [
      { title: '《全隋文》卷二十七 · 切韵序', url: bookUrl('全隋文', '二十七') + '#切韻序' },
    ],
  },
  xuanwu: sharedPassage(
    ['q1192341', 'q1272192', 'q736647', 'q701445', 'q1038892', 'q840375', 'q1285831'],
    '《旧唐书》卷2 · 武德九年六月四日',
    bookUrl('舊唐書', '2') + '#武德九年',
  ),
  'dayan-calendar': {
    q701545: [
      { title: '《旧唐书》卷8 · 开元十六年八月', url: bookUrl('舊唐書', '8') + '#開元十六年' },
    ],
  },
  jingkang: {
    q7486: [{ title: '《宋史》卷23 · 靖康二年三月丁巳', url: bookUrl('宋史', '23') + '#靖康二年' }],
    q7488: [{ title: '《宋史》卷23 · 靖康二年四月庚申', url: bookUrl('宋史', '23') + '#靖康二年' }],
  },
  'mongols-enter-dali': {
    kublai: [{ title: '《元史》卷4 · 世祖本纪壬子、癸丑年', url: bookUrl('元史', '4') }],
  },
  'hai-rui-memorial': sharedPassage(
    ['q934891', 'q10011'],
    '《明史》卷226 · 海瑞传',
    bookUrl('明史', '226') + '#海瑞',
  ),
  'ningyuan-1626': sharedPassage(
    ['q715553', 'nurhaci'],
    '《清史稿》卷1 · 天命十一年正月',
    bookUrl('清史稿', '1') + '#天命十一年',
  ),
  'jiaqing-heshen': {
    q700179: [
      { title: '《清史稿》卷16 · 嘉庆四年正月', url: bookUrl('清史稿', '16') + '#嘉慶四年' },
    ],
  },
  humen: { q334351: [{ title: '《清史稿》卷18 · 道光十八年', url: bookUrl('清史稿', '18') }] },
  'modern-luxun-diary': {
    'luxun-writer': [
      { title: '《狂人日记》1918年本', url: bookUrl('狂人日記_(1918年本)') },
      {
        title: '北京大学档案馆 · 《新青年》第四卷第五号',
        url: 'https://news.pku.edu.cn/wsbnztwz/tsws/9.htm',
      },
    ],
  },
  'completeness-southwest-university': {
    'exp-em-mei-yiqi': [
      {
        title: '清华大学 · 辗转西南，离乱弦歌不辍',
        url: 'https://www.tsinghua.edu.cn/info/1771/71988.htm',
      },
    ],
  },
  'category-algebra': {
    'region-person-khwarizmi': [
      {
        title: '圣安德鲁斯大学 · 花剌子米与六类方程',
        url: 'https://mathshistory.st-andrews.ac.uk/Biographies/Al-Khwarizmi/',
      },
    ],
  },
  'category-zhaozhou': {
    q11096818: [
      {
        title: '美国土木工程师学会 · 赵州桥',
        url: 'https://www.asce.org/about-civil-engineering/history-and-heritage/historic-landmarks/zhaozhou-bridge',
      },
    ],
  },
  'lahore-shalamar-gardens': {
    'region-person-shahjahan': [
      {
        title: '世界遗产名录 · 拉合尔堡与夏利玛尔花园',
        url: 'https://whc.unesco.org/en/list/171/',
      },
    ],
  },
  'world-hunminjeongeum': {
    'region-person-sejong': [
      {
        title: '世界记忆名录 · 《训民正音》',
        url: 'https://www.unesco.org/en/memory-world/hunminjeongum-manuscript?hub=1081',
      },
    ],
  },
  'world-ashoka': {
    'region-person-ashoka': [
      {
        title: '《阿育王诏令》英译 · 第十三号摩崖诏令',
        url: 'https://www.columbia.edu/itc/religion/f2001/docs/edicts_asoka.pdf#page=3',
      },
    ],
  },
  'world-hastings': {
    'william-conqueror': [
      {
        title: '英格兰遗产委员会 · 黑斯廷斯战役',
        url: 'https://www.english-heritage.org.uk/visit/places/1066-battle-of-hastings-abbey-and-battlefield/history-and-stories/history/',
      },
    ],
    'odo-bayeux': [{ title: '英国《国家传记辞典》奥多条 · 巴约挂毯', url: odoBiography.url }],
  },
  'durham-walcher': {
    'walcher-durham': [
      { title: '达勒姆世界遗产地 · 沃尔彻主教', url: durhamBishops.url },
      { title: '盖茨黑德城镇调查 · PDF 第13页', url: gateshead.url + '#page=13' },
    ],
    'william-conqueror': [north],
    'odo-bayeux': [north],
  },
  'vi-long-marriage': { 'kham-thanh': marriage, 'ha-di-khanh': marriage },
  'odo-imprisoned': {
    'william-conqueror': [
      {
        title: '《盎格鲁－撒克逊编年史》1082、1087年条',
        url: 'https://avalon.law.yale.edu/medieval/ang11.asp',
      },
    ],
    'odo-bayeux': [{ title: '英国《国家传记辞典》奥多条 · 怀特岛与鲁昂', url: odoBiography.url }],
  },
  'gualba-count': {
    'ramon-berenguer-ii': [{ title: '《加泰罗尼亚大百科全书》拉蒙条', url: ramonBerenguer.url }],
    'berenguer-ramon-ii': [
      { title: '《加泰罗尼亚大百科全书》贝伦格尔条', url: berenguerRamon.url },
    ],
  },
  'exp-em-royal-society': {
    'exp-em-boyle': [
      {
        title: '英国皇家学会 · 1660年集会名单',
        url: 'https://royalsociety.org/blog/2021/11/on-this-day/',
      },
    ],
  },
  'depth-boyle-chymist': {
    'exp-em-boyle': [
      {
        title: '科学史研究所 · 波义耳与《怀疑的化学家》',
        url: 'https://www.sciencehistory.org/education/scientific-biographies/robert-boyle/',
      },
    ],
  },
}

export function linkParticipationSources(
  events: ReadonlyMap<string, HistoryEvent>,
  people: ReadonlyMap<string, Person>,
) {
  for (const [eventId, roles] of Object.entries(citations)) {
    const event = events.get(eventId)
    if (!event) throw new Error(`Unknown cited event ${eventId}`)
    const urls = new Set(event.sources.map((source) => source.url))
    for (const [personId, sources] of Object.entries(roles)) {
      const person = people.get(personId)
      if (!person || !event.people.includes(personId) || !event.peopleNotes?.[personId]?.trim())
        throw new Error(`Missing cited role ${eventId}/${personId}`)
      if (
        !sources.length ||
        new Set(sources.map((source) => source.url)).size !== sources.length ||
        sources.some((source) => !source.title.trim() || !urls.has(source.url.split('#')[0]))
      )
        throw new Error(`Invalid participation source for ${eventId}/${personId}`)
      person.roleSources ??= {}
      person.roleSources[eventId] = sources
    }
    event.roleSources = roles
  }
}
