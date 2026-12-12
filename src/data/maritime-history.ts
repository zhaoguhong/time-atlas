import type { HistoryEvent } from '../types'
import { makeEvents, webSource } from './expansion-kit'
import { modernMapSources } from './modern-map-sources'

export const maritimeHistory: HistoryEvent[] = makeEvents('china', [
  {
    id: 'chen-kan-ryukyu-voyage',
    year: 1534,
    dateLabel: '嘉靖十三年（1534年）五月初十',
    dateNote: '日期沿用陈侃《使琉球录》中的明代历日。五月初十是使船经过钓鱼屿的日子。',
    title: '陈侃出使琉球，记下船过钓鱼屿',
    category: '交流',
    themes: ['交流', '航海'],
    place: ['钓鱼屿（今钓鱼岛）附近海面', [123.47, 25.74]],
    placeIds: ['diaoyu', 'fuzhou'],
    locationNote: '地图以钓鱼岛为海上地标。陈侃记的是船从附近经过，未记登岛，也没有留下船位坐标。',
    people: ['q10011'],
    peopleNotes: {
      q10011: '明世宗派陈侃、高澄前往琉球，册封尚清为中山王。',
    },
    summary: '明朝册封使陈侃从福建出海，沿途记下风向、船速和所过岛屿。他写的“钓鱼屿”即今钓鱼岛。',
    text: [
      '嘉靖十三年，陈侃和高澄奉命出使琉球，册封尚清为中山王。使船在福州建造时，陈侃担心当地船员不熟悉去琉球的海路。尚清派人来迎接使团，还派了一名懂得看罗盘的通事和三十名水手，帮助驾船。',
      '起初连日逆风，直到五月初八，使船才驶出海口。初十南风劲吹，船走得快，坐在船上却不觉颠簸。陈侃在《使琉球录》里接连写下平嘉山、钓鱼屿、黄毛屿、赤屿四个地名。按他的估计，这一昼夜就走了平常三天的路。',
      '十一日傍晚，船上人望见了古米山。入夜后风向一变，船又离山越来越远。后来船身进水，有人主张掉头顺风走，掌舵的人却担心一旦看不见山，就再也找不回方向。陈侃记下他的一句话，“海以山为路”。',
    ],
    impact: '《使琉球录》留下了明代册封使船所经岛屿的次序，也记录了水手怎样凭海上山影辨认航路。',
    sources: [
      webSource(
        '陈侃《使琉球录》',
        'https://zh.wikisource.org/wiki/使琉球錄_(1534年)',
        '见《谕祭文》所列正副使、《使事纪略》癸巳年十一月琉球遣人迎接及甲午年“五月朔”“十三日”两段，记所过诸岛和掌舵者辨路之语。',
      ),
      {
        ...modernMapSources.diaoyu,
        note: '第一节第一小节列钓鱼岛旧称，并引述陈侃1534年《使琉球录》中的航行记载。',
      },
    ],
  },
])
