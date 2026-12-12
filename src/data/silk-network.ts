import type { RouteCoordinate, TopicRoute } from './topic-routes'
import type { Source } from '../types'

// These are connections between regions across different periods. They are kept
// separate from the two Tarim routes selected for close reading in the article.
const reference = (title: string, url: string, note: string): Source => ({ title, url, note })
const fergana = reference(
  '吉尔吉斯斯坦提交 UNESCO 的费尔干纳—锡尔河走廊说明',
  'https://whc.unesco.org/en/tentativelists/6793',
  'Description 中从 Kashgar 经 Alai、Gulcha 至 Osh 的山路，以及不同历史时期的支路。此页为预备名单。',
)
const crossroads = reference(
  'ICOMOS · 费尔干纳—锡尔河走廊评估',
  'https://whc.unesco.org/document/226090',
  '费尔干纳走廊的地理背景，见 Khujand 分路通往粟特和锡尔河一段。',
)
const sogd = reference(
  'UNESCO 世界遗产 · 泽拉夫尚—卡拉库姆走廊',
  'https://whc.unesco.org/en/list/1675/',
  'Outstanding Universal Value，参见绿洲、渡河、沙漠驿站及5—8世纪粟特商人的兴盛。',
)
const sogdMap = reference(
  'ICOMOS · 泽拉夫尚—卡拉库姆走廊评估（2023）',
  'https://whc.unesco.org/archive/2023/whc23-45com-inf8B1-en.pdf',
  '“The Silk Roads: Zarafshan-Karakum Corridor”段：撒马尔罕、布哈拉、阿姆河、卡拉库姆沙漠与木鹿绿洲的相对位置。',
)
const pamir = reference(
  '马雍、孙毓棠《匈奴及汉代的西域》',
  'https://apnaorg.com/books/english/history-of-civilizations-of-central-asia-vol-2/history-of-civilizations-of-central-asia-vol-2.pdf#page=236',
  'UNESCO《中亚文明史》卷二，第235—236页：塔什库尔干、帕米尔高原、瓦罕谷地至巴克特拉。',
)
const bactria = reference(
  '《伊朗百科全书》· Bactria i. Pre-Islamic Period',
  'https://www.iranicaonline.org/articles/bactria/bactria-i-pre-islamic-period/',
  'Kushan period 段：巴克特拉是通往木鹿、河中和印度的商路交会处。',
)
const asia = reference(
  '大都会艺术博物馆 · 罗马与亚洲诸国的贸易',
  'https://www.metmuseum.org/essays/trade-between-the-romans-and-the-empires-of-asia',
  '安条克、帕尔米拉、泰西封、埃克巴坦那、木鹿数段，以及东地中海港口的转运。',
)
const seleucia = reference(
  '斯特拉波《地理志》卷十六第二章',
  'https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Strabo/16B*.html',
  '第4—8节，说明安条克、奥龙特斯河口和海滨塞琉西亚之间的距离及水运。',
)
const seaModel = reference(
  'Ancient Ports · 古代地中海航路研究',
  'https://www.ancientportsantiques.com/ancient-sailing/modelling-mediterranean-ancient-sailing-routes/',
  '“Modelling Mediterranean ancient sailing routes”中亚历山大港、罗得岛间的多种走法，包括经塞琉西亚、沿小亚细亚南岸的方案。',
)
const orbis = reference(
  'Scheidel 等 · ORBIS 罗马交通模型',
  'https://www.ancientportsantiques.com/wp-content/uploads/Documents/ETUDESarchivees/MedNavigationRoutes/ORBIS-Scheidel2012.pdf',
  '第41—43页，亚历山大港、罗得岛及意大利间航行的方向、季节与备选走法。模型仅用作方位参照。',
)
const portus = reference(
  '奥斯蒂亚古城考古公园 · 克劳狄与图拉真皇港',
  'https://ostiaantica.cultura.gov.it/en/sites/imperial-harbours-of-claudius-and-trajan/',
  'The Harbour of Claudius 及 The harbour of Trajan 两节，载港池工期、仓库和换小船上溯台伯河的用途。',
)
const periplus = reference(
  '《厄立特里亚海航行记》',
  'https://depts.washington.edu/silkroad/texts/periplus/periplus.html',
  '华盛顿大学 Silk Road Seattle 收录 Schoff 英译，第1、25—27、53—57节：贝勒尼基、红海海口、穆齐里斯和季风航路。',
)
const redSea = reference(
  'Brandon McDonald · 罗马时代埃及东部沙漠',
  'https://journals.sagepub.com/doi/10.1177/03075133241273454',
  '引言及 Koptos—Berenike 道路段：红海港口的货物横穿沙漠，再由尼罗河向北转运。',
)
const tangSea = reference(
  '剑桥大学出版社 · Merchants of an Imperial Trade',
  'https://www.cambridge.org/core/services/aop-cambridge-core/content/view/2736CF75BA700D965FAA934381F261EC/9781107012684c1_12-50.pdf/merchants_of_an_imperial_trade.pdf',
  '第26—28页据9世纪阿拉伯商路记录列出广州、占城、马六甲海峡、尼科巴群岛、斯里兰卡南岸和故临。',
)

// Shared coordinates mark where a reader can change branches. The Malabar coast
// is intentionally regional: the Roman and Tang-era texts name different ports.
const kashgar: RouteCoordinate = [75.99, 39.47],
  yarkand: RouteCoordinate = [77.25, 38.42]
const samarkand: RouteCoordinate = [66.99, 39.67],
  merv: RouteCoordinate = [62.18, 37.66]
const antioch: RouteCoordinate = [36.16, 36.2],
  rhodes: RouteCoordinate = [28.23, 36.45]
const malabar: RouteCoordinate = [76.19, 9.6]

type Station = [
  id: string,
  name: string,
  coordinates: RouteCoordinate,
  text: string,
  sources: Source[],
  via?: RouteCoordinate[],
]
function section(
  id: string,
  name: string,
  period: string,
  note: string,
  stations: Station[],
): TopicRoute {
  return {
    id,
    name,
    period,
    note,
    stops: stations.map(([key, name, coordinates, text, sources, via]) => ({
      id: `${id}-${key}`,
      name,
      coordinates,
      text,
      dateLabel: period,
      sources,
      via,
    })),
    sources: [...new Map(stations.flatMap((s) => s[4]).map((s) => [s.url, s])).values()],
  }
}

export const silkNetworkRoutes: TopicRoute[] = [
  section(
    'silk-fergana',
    '越过天山：疏勒至撒马尔罕',
    '汉代至中世纪',
    '从塔里木盆地西缘经费尔干纳盆地进入粟特。各时期另有不同的山口可通行。',
    [
      [
        'kashgar',
        '疏勒 · 今喀什一带',
        kashgar,
        '出塔里木盆地，西面先要翻山。朝费尔干纳行进的商旅可取道阿赖谷地。',
        [fergana],
      ],
      [
        'osh',
        '奥什 · 费尔干纳盆地东缘',
        [72.8, 40.53],
        '越过阿赖山地后，谷道把行人带进费尔干纳盆地。奥什附近有几条路可分别通往天山山口和盆地深处。',
        [fergana],
        [
          [75.18, 39.74],
          [74.02, 39.7],
          [73.26, 39.68],
          [73.44, 40.31],
        ],
      ],
      [
        'khujand',
        '苦盏 · 锡尔河畔',
        [69.63, 40.29],
        '走出盆地西端便到苦盏。在这里可以转向粟特，也可以沿锡尔河流域往北。',
        [crossroads],
        [[71.43, 40.72]],
      ],
      [
        'samarkand',
        '撒马尔罕',
        samarkand,
        '商道由费尔干纳转入泽拉夫尚流域。继续沿河谷向西，可抵布哈拉绿洲。',
        [crossroads, sogdMap],
        [
          [68.97, 39.91],
          [67.84, 40.08],
        ],
      ],
    ],
  ),
  section(
    'silk-sogdiana',
    '粟特商路：撒马尔罕至木鹿',
    '公元5—8世纪的粟特商贸',
    '绿洲之间有河流相通，越过河流之后又要穿沙漠。这一段取粟特商贸兴盛时期来读。',
    [
      [
        'samarkand',
        '撒马尔罕',
        samarkand,
        '泽拉夫尚河流出山地，灌溉了撒马尔罕一带的农田。本地的粮食和水源供给城中居民，也供给往来的商队。',
        [sogd, sogdMap],
      ],
      [
        'bukhara',
        '布哈拉',
        [64.42, 39.78],
        '从撒马尔罕西行，商道经过布哈拉绿洲，再转向西南的阿姆河。',
        [sogdMap],
        [[65.43, 40.13]],
      ],
      [
        'amu',
        '阿姆河渡河地带',
        [63.58, 39.08],
        '阿姆河横在两片绿洲之间。渡河之后，卡拉库姆沙漠里的驿站和水源决定了商队能往哪个方向走。图中取一段河面作定位。',
        [sogdMap, sogd],
      ],
      [
        'merv',
        '木鹿 · 今梅尔夫遗址',
        merv,
        '沙漠西南尽头，穆尔加布河灌溉出木鹿绿洲。这里可以接通伊朗高原和巴克特里亚。',
        [sogdMap, asia, bactria],
      ],
    ],
  ),
  section(
    'silk-bactria',
    '南道越葱岭：莎车、瓦罕与巴克特里亚',
    '汉代与贵霜时期',
    '从塔里木南缘西行，还有一条路取道高原谷地，在兴都库什山以北接上通往木鹿的商路。',
    [
      [
        'yarkand',
        '莎车',
        yarkand,
        '来自于阗的商旅到达盆地西南缘后，可以继续往帕米尔山地行进。',
        [pamir],
      ],
      [
        'tashkurgan',
        '塔什库尔干一带',
        [75.23, 37.77],
        '谷地位于帕米尔高原东侧。往西的道路要越过分水岭，另有支路通往犍陀罗。',
        [pamir],
      ],
      [
        'wakhan',
        '瓦罕谷地',
        [72.32, 36.93],
        '沿狭长的瓦罕谷向西，路从高原伸向今天阿富汗东北部。这里标出山谷的方向，古代各队所取山口难以逐一确定。',
        [pamir],
        [
          [74.72, 37.21],
          [74.48, 37.03],
          [73.4, 36.99],
        ],
      ],
      [
        'bactra',
        '巴克特拉 · 今巴尔赫',
        [66.9, 36.76],
        '到了兴都库什山北麓的平原，货物可在巴克特拉换手。西面的路通木鹿，另有道路向东南进入印度。',
        [pamir, bactria],
        [
          [71.55, 36.72],
          [70.66, 37.09],
          [69.12, 36.73],
        ],
      ],
      [
        'merv',
        '木鹿 · 今梅尔夫遗址',
        merv,
        '从巴克特拉西来的一支在木鹿接入高原商道。沿布哈拉方向来的商旅也能到达这片绿洲。',
        [bactria, sogdMap],
        [
          [65.48, 36.7],
          [63.25, 36.7],
        ],
      ],
    ],
  ),
  section(
    'silk-parthia',
    '穿过安息：木鹿至安条克',
    '安息与罗马并立时期',
    '商人往往只做熟悉的一段买卖。一路读到地中海，可以看到货物怎样在伊朗高原、两河流域与叙利亚绿洲之间转手。',
    [
      [
        'merv',
        '木鹿 · 今梅尔夫遗址',
        merv,
        '从木鹿向西南可进入伊朗高原。往东则有两条方向，一条接布哈拉和费尔干纳，一条通巴克特里亚。',
        [asia],
      ],
      [
        'ecbatana',
        '埃克巴坦那 · 今哈马丹',
        [48.52, 34.8],
        '高原商道经过埃克巴坦那。继续往西南，须越过扎格罗斯山脉，才能下到两河平原。',
        [asia],
        [
          [60.73, 36.19],
          [58.77, 36.16],
          [55.0, 36.24],
          [51.43, 35.61],
        ],
      ],
      [
        'ctesiphon',
        '泰西封 · 底格里斯河畔',
        [44.58, 33.09],
        '安息都城位于底格里斯河边。河上转运的波斯湾货物，也可在这一带接上叙利亚沙漠商路。',
        [asia],
        [
          [47.08, 34.32],
          [45.56, 34.35],
        ],
      ],
      [
        'palmyra',
        '帕尔米拉',
        [38.27, 34.55],
        '穿行叙利亚内陆的商旅依靠绿洲补给。帕尔米拉连接了两河流域与地中海沿岸城市。',
        [asia],
        [
          [42.52, 33.74],
          [40.77, 34.47],
        ],
      ],
      [
        'antioch',
        '安条克 · 今安塔基亚',
        antioch,
        '商道在奥龙特斯河谷抵达安条克。再向下游便能到地中海岸的塞琉西亚港。',
        [asia, seleucia],
        [
          [36.75, 34.73],
          [36.61, 35.44],
        ],
      ],
    ],
  ),
  section(
    'silk-mediterranean',
    '地中海到罗马：安条克、皇港与台伯河',
    '罗马帝国时期 · 公元1—3世纪',
    '东地中海货物从各港分别装船，所走航道还要看季节与风向。图中示意一条西行方向，末段可看到海船到河船的换装。',
    [
      [
        'antioch',
        '安条克 · 今安塔基亚',
        antioch,
        '从叙利亚商道抵达安条克的货物，还需运到海边才能装上海船。',
        [asia, seleucia],
      ],
      [
        'seleucia',
        '塞琉西亚 · 安条克外港',
        [35.92, 36.12],
        '这座塞琉西亚位于奥龙特斯河口附近，是安条克的外港。船只由此驶入地中海。',
        [seleucia],
      ],
      [
        'rhodes',
        '罗得岛',
        rhodes,
        '沿小亚细亚南面的海域西行，可到罗得岛。从埃及亚历山大港北上的航路也通向这里。',
        [seaModel, orbis],
        [
          [35.57, 35.87],
          [34.76, 36.07],
          [32.74, 35.95],
          [31.27, 36.1],
          [30.37, 36.14],
          [30.13, 36.09],
          [29.62, 36.09],
          [29.08, 36.34],
        ],
      ],
      [
        'portus',
        '波图斯 · 罗马皇港',
        [12.26, 41.78],
        '克劳狄兴建的外港于公元64年完工。到图拉真时期又加了一座六角形内港，来自地中海的大船可以靠泊卸货。',
        [portus, orbis],
        [
          [28.35, 36.38],
          [28.25, 36.1],
          [27.92, 35.82],
          [27.42, 35.81],
          [26.46, 35.82],
          [25.22, 35.68],
          [24.12, 35.79],
          [23.55, 35.94],
          [21.5, 35.9],
          [18.24, 37.36],
          [16.03, 37.75],
          [15.65, 37.87],
          [15.6, 38.06],
          [15.63, 38.25],
          [15.46, 38.65],
          [14.6, 40.28],
          [13.95, 40.54],
          [12.96, 41.06],
          [12.19, 41.71],
        ],
      ],
      [
        'rome',
        '罗马城 · 台伯河畔',
        [12.47, 41.88],
        '海船在皇港卸货后，货物改装小船，沿运河进入台伯河，再溯流送进罗马城。图中终点取城内河段。',
        [portus],
        [
          [12.27, 41.75],
          [12.34, 41.79],
          [12.38, 41.79],
          [12.41, 41.82],
          [12.43, 41.83],
          [12.46, 41.85],
        ],
      ],
    ],
  ),
  section(
    'silk-red-sea',
    '印度洋与红海：印度西南海岸至亚历山大港',
    '罗马时期 · 公元1—2世纪',
    '地中海和印度洋之间隔着埃及东部沙漠。海货要换驮畜，再换河船，才能从红海岸运到亚历山大港。',
    [
      [
        'malabar',
        '马拉巴尔海岸 · 印度西南',
        malabar,
        '公元1世纪的航海手册记载，穆齐里斯一带有船来装运胡椒。图中标示的是这段海岸，古港的确切位置仍有争议。唐代海路在同一海岸所记的是另一座港口。',
        [periplus],
      ],
      [
        'strait',
        '曼德海峡',
        [43.34, 12.61],
        '从阿拉伯海向西驶入亚丁湾，要经过这道窄口才能进入红海。标点表示航道位置。',
        [periplus],
        [
          [74.9, 10.1],
          [55.6, 13.65],
          [52.52, 13.42],
          [50.4, 13.81],
          [47.7, 12.71],
          [44.25, 12.24],
        ],
      ],
      [
        'berenike',
        '贝勒尼基 · 红海西岸',
        [35.47, 23.91],
        '船货在这座埃及港口上岸。由此改走陆路，穿过东部沙漠前往尼罗河。',
        [periplus, redSea],
        [
          [42.22, 14.35],
          [40.48, 16.82],
          [39.21, 19.51],
          [37.36, 21.72],
        ],
      ],
      [
        'koptos',
        '科普托斯 · 尼罗河畔',
        [32.81, 25.99],
        '通往河岸的驿路需要沿途的水井维持。货物从沙漠运到科普托斯之后，就能装上顺流而下的尼罗河船。',
        [redSea],
        [
          [34.85, 24.14],
          [34.32, 24.84],
          [33.63, 25.37],
        ],
      ],
      [
        'alexandria',
        '亚历山大港 · 埃及',
        [29.89, 31.2],
        '尼罗河流域的货物运到亚历山大港以后，可以重新装上海船，进入地中海各港的市场。',
        [redSea, asia],
        [
          [32.72, 26.16],
          [32.15, 26.18],
          [31.69, 26.56],
          [31.18, 27.19],
          [30.75, 28.09],
          [31.09, 29.07],
          [31.23, 30.05],
          [30.78, 30.65],
          [30.38, 30.97],
        ],
      ],
      [
        'rhodes',
        '罗得岛',
        rhodes,
        '亚历山大港和罗得岛之间既有外海航路，也可沿地中海东岸绕行。西行的意大利方向可接着看「地中海到罗马」。',
        [orbis],
        [
          [29.75, 32.0],
          [28.38, 35.95],
        ],
      ],
    ],
  ),
  section(
    'silk-south-china-sea',
    '唐代海路：从广州到印度西南海岸',
    '公元9世纪',
    '9世纪阿拉伯商路记录从印度洋写到广州。图中按西行方向排列，位置取沿海区域。',
    [
      [
        'guangzhou',
        '广州 · 珠江口',
        [113.27, 23.11],
        '阿拉伯商人称广州为 Khanfu。珠江口是海船出入中国南方的门户。',
        [tangSea],
      ],
      [
        'champa',
        '占城沿海 · 今越南中部',
        [109.35, 13.78],
        '中国南方和马来半岛之间，航路经过占城海岸。这里采用沿海区域定位。',
        [tangSea],
        [
          [113.65, 22.43],
          [113.81, 21.9],
          [112.43, 18.14],
          [110.49, 16.55],
          [109.43, 14.52],
        ],
      ],
      [
        'malacca',
        '马六甲海峡',
        [101.2, 2.48],
        '离开南海，船只从马来半岛南端绕入海峡。穿过海峡，便可驶向孟加拉湾。',
        [tangSea],
        [
          [109.55, 13.37],
          [109.65, 12.55],
          [109.55, 11.65],
          [107.7, 9.21],
          [105.27, 3.3],
          [104.56, 1.28],
          [104.07, 1.16],
          [103.62, 1.18],
          [103.5, 1.22],
          [102.58, 1.77],
        ],
      ],
      [
        'nicobar',
        '尼科巴群岛',
        [93.69, 7.97],
        '商路记载船员在群岛补充食物和淡水。标点落在群岛附近的海面。',
        [tangSea],
        [
          [99.74, 4.53],
          [97.37, 6.68],
        ],
      ],
      [
        'lanka',
        '斯里兰卡南岸',
        [80.58, 5.91],
        '横渡孟加拉湾之后，船只沿岛的南岸航行，转向印度半岛西侧。',
        [tangSea],
        [
          [87.71, 6.83],
          [82.05, 5.82],
        ],
      ],
      [
        'malabar',
        '马拉巴尔海岸 · 印度西南',
        malabar,
        '9世纪记录中的故临，通常对应今奎隆。海船在此补给、纳税。马拉巴尔海岸在罗马时期也有商港，两段所据材料相隔数百年。',
        [tangSea],
        [
          [78.6, 6.46],
          [77.48, 7.86],
          [76.36, 8.75],
        ],
      ],
    ],
  ),
]
