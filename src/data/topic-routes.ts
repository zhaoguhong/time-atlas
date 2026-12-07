import type { Source } from '../types'
import { expandedJourneys } from './journey-expansion'
import { voyageJourneys } from './journey-voyages'

export type RouteCoordinate = [number, number]
export interface TopicRouteStop {
  id: string
  name: string
  coordinates: RouteCoordinate
  dateLabel: string
  text: string
  sources: Source[]
  /** Geographic drawing guides, not attested stopping places. */
  via?: RouteCoordinate[]
}
export interface TopicRoute {
  id: string
  name: string
  period: string
  note: string
  stops: TopicRouteStop[]
  sources: Source[]
}
export const voyageSources = {
  atlantic: {
    title: 'OpenStax · World History, Volume 2, §5.2 Crossing the Atlantic',
    url: 'https://openstax.org/books/world-history-volume-2/pages/5-2-crossing-the-atlantic',
  },
  columbusJournal: {
    title: '哥伦布首次航行日记及书信 · 1492—1493',
    url: 'https://www.gutenberg.org/files/18571/18571-h/18571-h.htm',
    note: 'The Northmen, Columbus and Cabot, 985–1503（1906年编译本）中首次航行日记；原日记以拉斯·卡萨斯节录本传世，路线参照8月3日、10月12日及1493年2—3月条。',
  },
  pigafettaReturn: {
    title: '皮加费塔《首次环球航行记》· 返航部分',
    url: 'https://www.gutenberg.org/files/47927/47927-h/47927-h.htm',
    note: 'The Philippine Islands, vol. XXXIV，续记帝汶、印度洋、好望角与1522年返抵西班牙。',
  },
  tainoLegacy: {
    title: '美国国家公园管理局 · The Taíno Legacy Lives On',
    url: 'https://www.nps.gov/places/the-ta%C3%ADno-legacy-lives.htm',
  },
  columbus: {
    title: '美国国会图书馆 · 1492: Christopher Columbus',
    url: 'https://www.loc.gov/exhibits/1492/columbus.html',
  },
  taino: {
    title: '美国国会图书馆 · Columbus and the Taíno',
    url: 'https://wwws.loc.gov/exhibits/exploring-the-early-americas/columbus-and-the-taino.html',
  },
  gama: {
    title: '《达·伽马首次航行日记，1497—1499》',
    url: 'https://www.gutenberg.org/files/46440/46440-h/46440-h.htm',
    note: '随船者记录；E. G. Ravenstein 1898年英译本。路线据正文各港及日期，区别编者注与航海者记述。',
  },
  globe: {
    title: '西班牙国家地理研究所 · 首次环球航行图',
    url: 'https://www.ign.es/web/resources/expo/madrid2019/VueltaMundo_web.pdf',
    note: '1519—1522年主要航段与日期。地图上的虚线仅概括航向，不复制原图或声称精确复原。',
  },
  pigafetta: {
    title: '皮加费塔《首次环球航行记》· 1519—1521年航段',
    url: 'https://www.gutenberg.org/files/42884/42884-h/42884-h.htm',
    note: 'The Philippine Islands, vol. XXXIII，意大利文及1906年英译；文中的宗教奇迹、异域传闻与殖民者称谓不作独立事实使用。',
  },
  archive: {
    title: '西班牙文化部 · 麦哲伦—埃尔卡诺环球航行档案',
    url: 'https://www.cultura.gob.es/cultura/archivos/difusion/registro-memoria-unesco/2023/vuelta-mundo-magallanes-elcano.html',
  },
  zheng: { title: '《明史》卷304 · 郑和传', url: 'https://zh.wikisource.org/wiki/明史/卷304' },
  itinerary: {
    title: '祝允明《前闻记》· 下西洋、人数、里程',
    url: 'https://zh.wikisource.org/wiki/前聞記',
    note: '里程条记宣德五年闰十二月至八年七月的船队日程。使用原历年序，不将原历月份直接改写成公历月份；不视为每位使臣的个人行程。',
  },
  tablet: {
    title: '郑和等《天妃之神灵应记》',
    url: 'https://zh.wikisource.org/wiki/天妃之神靈應記',
    note: '宣德六年长乐碑，追述历次航行、政治使命及候风；神助记载作为信仰材料阅读。',
  },
  silk: { title: 'UNESCO · 丝绸之路长安—天山廊道', url: 'https://whc.unesco.org/en/list/1442/' },
  han: {
    title: '《汉书》卷96上 · 西域传',
    url: 'https://zh.wikisource.org/wiki/漢書/卷096上',
    note: '西域诸国与南北道关系；节点采用今地理区域参照，示意图不表示各时代同时存在的固定驿路。',
  },
} satisfies Record<string, Source>

type StopInput = [string, RouteCoordinate, string, string, RouteCoordinate[]?]
function route(
  id: string,
  name: string,
  period: string,
  note: string,
  sources: Source[],
  inputs: StopInput[],
): TopicRoute {
  return {
    id,
    name,
    period,
    note,
    sources,
    stops: inputs.map(([name, coordinates, dateLabel, text, via], i) => ({
      id: `${id}-${i}`,
      name,
      coordinates,
      dateLabel,
      text,
      sources,
      via,
    })),
  }
}
const schematic = '虚线示意航段大致方向，中途折点仅供读图，不代表实际停靠地或逐日航迹。'
const routes: TopicRoute[] = [
  route(
    'columbus-first',
    '哥伦布第一次横渡大西洋',
    '1492—1493',
    `${schematic}巴哈马首次登陆岛屿至今仍有争议，图上仅标示群岛区域，略去部分沿岸游弋。`,
    [
      voyageSources.columbusJournal,
      voyageSources.columbus,
      voyageSources.taino,
      voyageSources.tainoLegacy,
      voyageSources.atlantic,
    ],
    [
      [
        '帕洛斯',
        [-6.89, 37.23],
        '1492年8月',
        '三艘帆船自伊比利亚半岛南部起航。哥伦布的打算是向西直抵亚洲，并未预料横亘其间的美洲大陆。',
      ],
      [
        '加那利群岛',
        [-17.11, 28.09],
        '1492年8—9月',
        '在群岛休整补给后驶入大西洋深水，借东北信风一路向西。',
      ],
      [
        '巴哈马群岛 · 登陆区域',
        [-74.5, 24],
        '1492年10月',
        '船队抵达有人定居的岛屿。哥伦布将其命名为圣萨尔瓦多，它对应今日哪座岛屿至今仍有争论。',
      ],
      [
        '古巴东北岸',
        [-75.8, 21.1],
        '1492年10—12月',
        '沿海岸线一路搜寻想象中的亚洲大城与商港。岛上原住民本有自己的村落与水路，并未因外来者的误认而改变。',
      ],
      [
        '伊斯帕尼奥拉岛北岸',
        [-72.2, 19.8],
        '1492年12月—1493年1月',
        '旗舰圣玛丽亚号搁浅后，部分船员留守岛上建起木寨，欧洲人对加勒比的殖民与征服由此开端。',
      ],
      [
        '亚速尔群岛',
        [-25.1, 36.97],
        '1493年2月',
        '返程先向北借西风带横渡大西洋，而非沿去程原路折返，风带规律从此塑造了大西洋航路。',
        [
          [-64, 29],
          [-45, 38],
        ],
      ],
      [
        '里斯本',
        [-9.14, 38.7],
        '1493年3月',
        '归途遭风暴逼近葡萄牙海岸，被迫入里斯本避风停靠，随后再返西班牙。',
      ],
      [
        '帕洛斯 · 返回',
        [-6.89, 37.23],
        '1493年3月',
        '船队返回出发港，消息迅速震动西班牙王廷。此行未能抵达亚洲，却拉开了跨大西洋长期往来的序幕。',
      ],
    ],
  ),
  route(
    'gama-outbound',
    '达·伽马首次赴印度：去程',
    '1497—1498',
    `${schematic}本线仅呈现首次航行去程，1498—1499年返程及后续武装远征另计。`,
    [voyageSources.gama],
    [
      [
        '里斯本',
        [-9.14, 38.7],
        '1497年7月',
        '奉葡萄牙王室之命启航。十年前迪亚士已绕过非洲南端，证实大西洋与印度洋海路相通。',
      ],
      [
        '佛得角群岛',
        [-23.6, 14.9],
        '1497年7—8月',
        '在圣地亚哥岛补给淡水食物后离岸远航，借外海风向避开非洲西岸逆风与逆流。',
      ],
      [
        '好望角外海',
        [18.2, -34.7],
        '1497年11月',
        '在南大西洋划出巨大弧线后抵近非洲南端。逆风数度阻拦绕角，船队反复拉帆出海又贴岸试探，终过好望角。',
        [
          [-30, -5],
          [-23, -28],
          [5, -35],
        ],
      ],
      [
        '莫桑比克岛',
        [40.74, -15.04],
        '1498年3月',
        '驶入早已繁盛的东非印度洋贸易圈。船队急需补给与领航员，但双方初遇便摩擦与猜疑不断。',
        [
          [23, -35],
          [34, -29],
          [39, -20],
        ],
      ],
      [
        '蒙巴萨',
        [39.67, -4.05],
        '1498年4月',
        '在港口未能获得友好接待，气氛紧张，船队随即起锚继续北上。',
      ],
      [
        '马林迪',
        [40.12, -3.22],
        '1498年4月',
        '获当地苏丹礼遇并雇得熟悉季风的印度洋领航员，随后扬帆横渡阿拉伯海。领航员究竟是谁，随船日记未留确证，未必是传说中的伊本·马吉德。',
      ],
      [
        '古里 · 今科泽科德',
        [75.78, 11.26],
        '1498年5月',
        '抵达印度西岸香料大港。这里早有成熟王权与跨海商团，葡萄牙人必须在这个既有市场中周旋谈判。',
        [
          [51, 2],
          [63, 8],
        ],
      ],
    ],
  ),
  route(
    'first-circumnavigation',
    '麦哲伦—埃尔卡诺：首次环球航行',
    '1519—1522',
    `${schematic}麦哲伦于1521年在麦克坦战死，后半程由幸存船员与埃尔卡诺指挥的维多利亚号完成，绝非麦哲伦个人全程。`,
    [
      voyageSources.pigafetta,
      voyageSources.pigafettaReturn,
      voyageSources.globe,
      voyageSources.archive,
    ],
    [
      [
        '圣卢卡尔',
        [-6.35, 36.78],
        '1519年9月',
        '在塞维利亚整备完毕后，五艘船驶出瓜达尔基维尔河口，试图向西打通前往香料群岛的航路。',
      ],
      [
        '特内里费岛',
        [-16.24, 28.49],
        '1519年9—10月',
        '停靠加那利群岛补充淡水物资，随即横跨大西洋奔赴南美。',
      ],
      [
        '瓜纳巴拉湾 · 今里约热内卢',
        [-43.16, -22.9],
        '1519年12月',
        '在巴西海岸补给食物与淡水，随后继续沿南美东岸南下，搜寻通往西方大洋的出口。',
        [
          [-25, 5],
          [-35, -9],
          [-40, -20],
        ],
      ],
      [
        '拉普拉塔河口',
        [-56, -35],
        '1520年初',
        '船队驶入宽阔的河口仔细探查，确认它并非通洋海峡后只得调头南行。',
      ],
      [
        '圣胡利安港',
        [-67.7, -49.3],
        '1520年3—8月',
        '南半球寒冬在此过冬，船队爆发哗变。指挥权之争、酷寒与断粮一度将远航推向崩溃。',
        [
          [-60, -39],
          [-64, -43],
        ],
      ],
      [
        '麦哲伦海峡',
        [-70.8, -53.4],
        '1520年10—11月',
        '历经艰难终于找到穿越南美南端的曲折水道。此前已有船只失事或折返，驶入太平洋的仅余三艘。',
        [[-68, -52.5]],
      ],
      [
        '关岛',
        [144.7, 13.4],
        '1521年3月',
        '横渡太平洋远比预想漫长，断粮与坏血病夺去大批船员性命。靠岸补给时又与岛民爆发流血冲突。',
        [
          [-74, -53],
          [-80, -36],
          [-100, -15],
          [-140, -5],
          [-175, 8],
          [165, 13],
        ],
      ],
      [
        '宿务与麦克坦',
        [123.98, 10.3],
        '1521年4月',
        '麦哲伦介入当地部族纷争，在麦克坦浅滩战死。此后航程由幸存船员接力完成。',
        [[132, 12]],
      ],
      [
        '蒂多雷 · 马鲁古群岛',
        [127.4, 0.68],
        '1521年11—12月',
        '幸存者终抵丁香产地满载而归。剩余两船在此分道：特立尼达号试图东返失败，维多利亚号则孤舟继续西行。',
        [
          [121, 8],
          [118, 7],
          [116, 6],
          [119, 2],
          [125, 2],
        ],
      ],
      [
        '帝汶岛',
        [124, -9.4],
        '1522年1—2月',
        '维多利亚号补给后驶入印度洋，由埃尔卡诺掌舵，一路刻意避开葡萄牙控制的商港。',
        [
          [129, -3],
          [128, -8],
        ],
      ],
      [
        '好望角外海',
        [18, -35],
        '1522年5月',
        '孤船横跨辽阔印度洋并绕过非洲南端重返大西洋，此时船上粮尽水绝、病亡惨重。',
        [
          [110, -15],
          [80, -28],
          [45, -37],
          [25, -36],
        ],
      ],
      [
        '佛得角群岛',
        [-23.6, 14.9],
        '1522年7月',
        '因濒临绝境冒险停靠葡属群岛求粮，身份败露后十余名船员遭扣留，维多利亚号仓促起锚逃离。',
        [
          [6, -33],
          [-10, -12],
          [-22, 5],
        ],
      ],
      [
        '圣卢卡尔 · 返回',
        [-6.35, 36.78],
        '1522年9月',
        '维多利亚号伤痕累累地回到出发河口，随即抵塞维利亚。人类首次环球航行以惨重伤亡与四船尽失的代价画上句号。',
        [
          [-28, 30],
          [-12, 37],
        ],
      ],
    ],
  ),
  route(
    'zheng-seventh',
    '郑和船队第七次远航：主要行程',
    '1431—1433',
    `${schematic}据《前闻记》“里程”条绘出船队主线，不含分遣船队，也非郑和个人年谱；锡兰具体泊地尚存异说。`,
    [voyageSources.itinerary, voyageSources.tablet, voyageSources.zheng],
    [
      [
        '南京龙湾',
        [118.74, 32.09],
        '1431年 · 原历宣德五年闰十二月',
        '奉诏筹备与正式开洋之间隔着漫长的国内集结。船队于原历宣德五年闰十二月解缆，此时已入西历1431年。',
      ],
      [
        '刘家港',
        [121.26, 31.5],
        '1431年',
        '舟师在太仓刘家港集结整编，立碑追记前六次下西洋事迹。',
        [
          [119.5, 32],
          [120.5, 31.9],
        ],
      ],
      [
        '长乐太平港',
        [119.52, 25.96],
        '1431年',
        '船队泊于福建长乐候风，立天妃碑记，静待冬季东北季风起时顺风南下。',
        [
          [122.4, 30],
          [121, 27],
        ],
      ],
      [
        '占城',
        [109.15, 13.9],
        '原历宣德六年十二月',
        '出五虎门横渡海面，首抵占城沿岸停泊休整。',
        [
          [116, 21],
          [111, 16],
        ],
      ],
      [
        '爪哇 · 苏鲁马益',
        [112.74, -7.2],
        '原历宣德七年二月',
        '船队驶抵爪哇苏鲁马益并驻留数月。漫长远航中，候风、贸易与外交往来占去了大半光阴。',
        [
          [109, 6],
          [108, -2],
          [111, -6],
        ],
      ],
      [
        '旧港 · 今巨港',
        [104.76, -2.99],
        '原历宣德七年六月',
        '横渡爪哇海，驶抵苏门答腊东岸的旧港。',
        [
          [110, -5],
          [106.5, -3],
        ],
      ],
      [
        '满剌加 · 今马六甲',
        [102.25, 2.19],
        '原历宣德七年七月',
        '进入扼守南海与印度洋咽喉的马六甲海峡，满剌加是船队会合、补给与换货的枢纽。',
        [
          [105.5, -1],
          [104.3, 1.1],
          [103.5, 1.1],
        ],
      ],
      [
        '苏门答剌 · 今苏门答腊北部',
        [97.2, 5.15],
        '原历宣德七年八月',
        '抵岛北的苏门答剌国——当时仅指这一沿海政权，并非今日整座苏门答腊岛。',
        [[100, 4]],
      ],
      [
        '锡兰山 · 今斯里兰卡',
        [80, 6],
        '原历宣德七年十一月',
        '跨越孟加拉湾抵锡兰西南岸。史料所记泊地“别罗里”今址尚有争议，图上仅作沿岸定位。',
        [
          [88, 5],
          [81, 5.5],
        ],
      ],
      [
        '古里 · 今科泽科德',
        [75.78, 11.26],
        '原历宣德七年十一月',
        '抵达印度西岸商港古里，休整后继续西进波斯湾口；这里也是日后东归会合的重镇。',
        [[77, 7]],
      ],
      [
        '忽鲁谟斯',
        [56.47, 27.06],
        '原历宣德七年十二月',
        '船队主力抵达波斯湾口的贸易重镇忽鲁谟斯。与此同时，另有分遣船只分别前往红海与东非等地。',
        [
          [66, 18],
          [59, 24],
        ],
      ],
      [
        '古里 · 回程',
        [75.78, 11.26],
        '原历宣德八年三月',
        '顺季风东返，在古里重新集结后，大队舟师踏上归途。',
        [
          [59, 24],
          [66, 18],
        ],
      ],
      [
        '苏门答剌 · 回程',
        [97.2, 5.15],
        '原历宣德八年四月',
        '返航再泊苏门答剌，依托印度洋既有港口网络逐段补给。',
        [
          [78, 5],
          [88, 5],
        ],
      ],
      [
        '满剌加 · 回程',
        [102.25, 2.19],
        '原历宣德八年四月',
        '重过马六甲海峡东归，随后沿南海西岸北上占城。',
      ],
      [
        '占城 · 回程',
        [109.15, 13.9],
        '原历宣德八年五月',
        '经占城沿海乘西南季风北返，《前闻记》还细录了外罗山、南澳山等沿途针路地标。',
        [
          [103.5, 1.1],
          [105, 2],
          [109.5, 8],
        ],
      ],
      [
        '太仓',
        [121.26, 31.5],
        '原历宣德八年六月',
        '舟师归抵太仓，次月抵京复命，随船而来的各国使节随即进入朝见礼仪。',
        [
          [111, 16],
          [118, 23],
          [122.4, 30],
        ],
      ],
    ],
  ),
]

function journeyRoute(
  id: string,
  name: string,
  period: string,
  personId: string,
  keys: string[],
  note: string,
  seaVia: Record<string, RouteCoordinate[]> = {},
): TopicRoute {
  const journey = [...expandedJourneys, ...voyageJourneys].find((j) => j.personId === personId)!
  const stops = keys.map((key) => {
    const n = journey.nodes.find((n) => n.id === `${personId}-record-${key}`)!
    if (!n) throw new Error(`Missing documented route stop: ${personId}/${key}`)
    return {
      id: n.id,
      name: n.location,
      coordinates: n.coordinates,
      dateLabel: n.dateNote ?? `${n.year}年`,
      text: n.summary,
      sources: n.sources,
      via: seaVia[key],
    }
  })
  return {
    id,
    name,
    period,
    note,
    stops,
    sources: [...new Map(stops.flatMap((s) => s.sources).map((s) => [s.url, s])).values()],
  }
}
routes.push(
  journeyRoute(
    'xuanzang-west',
    '玄奘西行与归国：有记录的主要地点',
    '约629—645',
    'xuanzang',
    [
      'changan-depart',
      'liangzhou',
      'guazhou',
      'yiwu',
      'gaochang',
      'kucha',
      'suyab',
      'samarkand',
      'balkh',
      'bamiyan',
      'kashmir',
      'bodhgaya',
      'nalanda',
      'kannauj-assembly',
      'prayaga',
      'kapisa-return',
      'kashgar-return',
      'khotan-return',
      'dunhuang-return',
      'changan-return',
    ],
    '串联玄奘西行与归国途中见于记载的主要停驻地，虚线仅示先后，不复原沙漠与山口的具体古道；出发年份及印度段编年诸说并存，《大唐西域记》中仅凭传闻记述之地不予列入。',
  ),
  journeyRoute(
    'ganjin-sixth',
    '鉴真第六次东渡与赴奈良',
    '753—754',
    'q714061',
    ['sixth-invitation', 'huangsipu', 'yakushima', 'akime', 'dazaifu', 'naniwa', 'todaiji'],
    `${schematic}仅呈现第六次东渡成功及抵日进京一段，早年漂泊海南属另一次尝试；原历天平胜宝五年年末抵日时已跨入西历754年。`,
    {
      yakushima: [
        [122, 31],
        [126, 30],
      ],
      dazaifu: [
        [129.8, 32],
        [129.4, 33.3],
        [130.3, 33.7],
      ],
      naniwa: [
        [130.5, 33.9],
        [131.2, 34],
        [132.5, 34],
        [133.5, 34.3],
        [134.5, 34.4],
      ],
    },
  ),
  route(
    'silk-north',
    '丝路地理：河西与塔里木盆地北缘',
    '汉唐时期的区域联系',
    '汉唐陆路交通的地理示意，不是某个人的行程，也不代表历代一成不变的官道；绿洲与山口的取舍常随政局和水源变迁。',
    [voyageSources.han, voyageSources.silk],
    [
      [
        '长安',
        [108.94, 34.26],
        '关中出发区域',
        '汉唐古都，朝廷、市肆与佛寺云集。关中向西的通道，其脉络远比某一次著名出使更为久远。',
      ],
      [
        '武威 · 河西东部',
        [102.64, 37.93],
        '进入河西',
        '夹在祁连山雪水与北方戈壁之间的绿洲走廊起点，是关中通往西域的咽喉。',
      ],
      [
        '张掖',
        [100.45, 38.93],
        '河西中段',
        '黑河灌溉出肥沃绿洲，既养活农垦聚落，也为过往商旅与护路戍卒提供粮草。',
      ],
      [
        '敦煌',
        [94.66, 40.14],
        '河西西端',
        '河西走廊西端门户。出敦煌向西，道路便依绿洲分岔，绝非横穿大漠的一条直线。',
      ],
      [
        '吐鲁番',
        [89.53, 42.85],
        '东部绿洲',
        '天山南麓的盆地绿洲，农田与城邑密集，是承接东西往来的关键枢纽。',
      ],
      [
        '龟兹 · 今库车',
        [82.96, 41.72],
        '塔里木盆地北缘',
        '塔里木北缘重镇，绿洲政权、佛寺与商队交汇于此，众多译经高僧曾在此驻锡。',
      ],
      [
        '疏勒 · 今喀什一带',
        [75.99, 39.47],
        '盆地西部',
        '塔里木盆地西端的多路交会处。再向西须翻越帕米尔山口，向北则通向中亚河谷。',
      ],
    ],
  ),
  route(
    'silk-south',
    '丝路地理：塔里木盆地南缘',
    '汉代文献中的南道联系',
    '与北缘对照阅读，据《汉书·西域传》选取南道代表绿洲，呈现地域脉络，并非某支商队的固定日志。',
    [voyageSources.han],
    [
      [
        '敦煌',
        [94.66, 40.14],
        '东端接续河西',
        '离开河西走廊后，商旅须顺应季节与水源，选择踏入塔里木南缘的荒漠绿洲。',
      ],
      [
        '鄯善 · 若羌一带',
        [88.17, 39.02],
        '东南缘绿洲',
        '罗布泊南岸的古国所在，楼兰与鄯善的治所曾随水系与政局迁徙。',
      ],
      [
        '于阗 · 今和田一带',
        [79.92, 37.11],
        '南缘绿洲',
        '昆仑山雪水滋养的南缘大绿洲，和田玉、丝绸与佛经在此汇聚流转。',
        [
          [85, 38],
          [82.7, 37.1],
        ],
      ],
      [
        '莎车',
        [77.25, 38.42],
        '西南部交会区域',
        '《汉书》所记南道西端重镇，由此继续向西便须攀越葱岭，进入另一重山地交通网络。',
      ],
    ],
  ),
)
export const topicRoutes: TopicRoute[] = routes
export const topicRouteById = new Map(topicRoutes.map((r) => [r.id, r]))
export function sourcesForRoutes(ids: string[]): Source[] {
  return [
    ...new Map(
      ids.flatMap((id) => topicRouteById.get(id)!.sources).map((s) => [s.url, s]),
    ).values(),
  ]
}
