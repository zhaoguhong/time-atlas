import type { RouteCoordinate, TopicRoute } from './topic-routes'
import type { Source } from '../types'
import { grainLessonSources } from './grain-map-lesson'

const locations: Source = {
  title: 'UNESCO · 大运河世界遗产点位与地图',
  url: 'https://whc.unesco.org/en/list/1443/maps/',
  note: '坐标取遗产地或同一河段的代表位置。',
}
const evaluation = (note: string): Source => ({
  title: 'ICOMOS · 《大运河》申遗评估，第109—112页',
  url: 'https://whc.unesco.org/archive/2014/whc14-38com-inf8B1-en.pdf#page=170',
  note,
})
const primary: Source = {
  title: grainLessonSources[0].label,
  url: grainLessonSources[0].href,
  note: grainLessonSources[0].detail,
}

type CanalStop = [
  key: string,
  name: string,
  coordinates: RouteCoordinate,
  date: string,
  text: string,
  source: Source,
]
function section(
  id: string,
  name: string,
  period: string,
  note: string,
  points: CanalStop[],
): TopicRoute {
  return {
    id,
    name,
    period,
    note,
    stops: points.map(([key, name, coordinates, dateLabel, text, source]) => ({
      id: `${id}-${key}`,
      name,
      coordinates,
      dateLabel,
      text,
      sources: [source, locations],
    })),
    sources: [locations, ...points.map(([, , , , , source]) => source)],
  }
}

const tongzhou: RouteCoordinate = [116.64, 39.91]
export const canalNetworkRoutes = [
  section(
    'canal-sui-tang',
    '隋唐通济渠：洛阳至淮河流域',
    '隋唐时期',
    '隋代把既有河道接入以洛阳为中心的水运网络。图上串联可定位的仓址和河段，线段概括各地关系，实地水道随时期而变。',
    [
      [
        'luoyang',
        '洛阳 · 回洛仓遗址',
        [112.493, 34.713],
        '隋代仓储',
        '都城附近的回洛仓依靠成排的粮窖贮粮。运河把粮送到洛阳一带后，仓储使都城能分批收受和支用。',
        evaluation('TJ-02 回洛仓遗址，参见仓窖与都城漕粮供应的说明。'),
      ],
      [
        'zhengzhou',
        '郑州 · 通济渠河段',
        [113.635, 34.894],
        '隋代营建，后续利用',
        '通济渠由洛阳一带接入黄河，再利用和整治东行水道。郑州段保存了接近黄河的渠段及相关遗迹。',
        evaluation('TJ-03 郑州段，接近黄河的渠段与连接水源的遗存。'),
      ],
      [
        'shangqiu',
        '商丘 · 夏邑通济渠遗址',
        [115.976, 34.157],
        '隋唐以来的通济渠故道',
        '从郑州一带向东，漕船沿通济渠进入淮河流域。夏邑留下的河道断面和堤岸，能帮助辨认当时渠道的尺度。',
        evaluation('TJ-05 夏邑段，古河道断面、堤岸与通航遗迹。'),
      ],
      [
        'liuzi',
        '柳孜 · 今安徽濉溪',
        [116.604, 33.821],
        '唐宋水运遗存',
        '柳孜留下了古河道、桥址与沉船。出土船只让人看到，这段通济渠既通粮船，也承载长期的区域运输。',
        evaluation('TJ-06 柳孜遗址，渠段、桥址及七至十一世纪的航运遗存。'),
      ],
      [
        'sixian',
        '泗县 · 通济渠故道',
        [117.92, 33.497],
        '隋唐通济渠系统',
        '泗县保存了旧渠的一段。它所在的通济渠东段把河南、皖北和淮河流域接在一起，后来部分旧道仍为地方水运所用。',
        evaluation('TJ-07 泗县段，泗城与新濉河连接及保存的河岸。'),
      ],
    ],
  ),
  section(
    'canal-yuan',
    '元代通惠河：从通州进大都',
    '1293年通航后 · 元代',
    '江南漕粮可以由内河或海路北运。这里放大最后一程，从通州沿通惠河进大都，看看粮船如何过闸到积水潭。',
    [
      [
        'tongzhou',
        '通州 · 通惠河通州段',
        tongzhou,
        '1293年通航后',
        '通惠河开通前，大批运往大都的官粮到了通州还要转车。通航后，水量足时，粮船可以从这里沿河进城。',
        primary,
      ],
      [
        'river',
        '大都城内通惠河旧址',
        [116.381, 39.941],
        '元代河闸',
        '船从通州往西进入大都，沿途用闸门分段蓄水，让船一级一级向高处驶。渠水浅时，水运仍会受阻。',
        primary,
      ],
      [
        'jishuitan',
        '积水潭 · 今什刹海一带',
        [116.392, 39.942],
        '元代城内船港',
        '漕船沿通惠河驶到城内积水潭，朝廷要用的粮食可以在这里卸载。后来城址和河道有调整，图上取今什刹海一带定位。',
        primary,
      ],
    ],
  ),
  section(
    'canal-ming-qing',
    '明清京杭漕运：从江南到通州',
    '明清时期',
    '明清漕运依靠一系列河道、湖泊和水工设施。这里沿北运方向选取江南运河、淮扬、会通河和通州的代表站点。',
    [
      [
        'hangzhou',
        '嘉兴—杭州段 · 江南运河',
        [120.429, 30.551],
        '明清江南漕运',
        '江南水网密集，府县征集的粮食可以由支河进入干渠。嘉兴与杭州间的水道把这一片产粮区接上北运通道。',
        evaluation('JN-04 嘉兴—杭州段；另见评估中江南运河与漕运的整体说明。'),
      ],
      [
        'suzhou',
        '苏州 · 江南运河',
        [120.661, 31.197],
        '明清江南漕运',
        '运河经过苏州城，漕粮和日用货物沿同一条水网进出。城边河段、桥梁和码头留下了水运深入城市的痕迹。',
        evaluation('JN-03 苏州段，参见河道、沿线桥梁及古城的关系。'),
      ],
      [
        'yangzhou',
        '扬州 · 淮扬运河',
        [119.426, 32.773],
        '明清淮扬水道',
        '粮船过长江后进入淮扬水道。北上的运力取决于水情，沿线必须维持河闸、堤岸和可供停泊的河段。',
        evaluation('HY-03 扬州段，淮扬运河水道与水工遗存。'),
      ],
      [
        'qingjiang-shipyards',
        '清江浦 · 漕船厂所在河段',
        [119.07, 33.55],
        '明代',
        '淮安除了收粮、转粮，还得为运河造船。明代清江船厂沿里运河南岸分设厂场，工匠在这里修造吃水浅的木船。图上标出板闸以西一段，船厂作坊曾沿岸延伸二十余里。',
        {
          title: '淮安政协文史 · 清江督造船厂',
          url: 'https://zx.huaian.gov.cn/col/14069_277241/art/17749728/1775182102588Jv3NGurj.html',
          note: '见漕船制造段，含四大厂及板闸以西的沿河分布。',
        },
      ],
      [
        'qingkou',
        '清口 · 今淮安一带',
        [118.894, 33.403],
        '明清河工与漕运',
        '清口一带是漕运遇上黄河与淮河水情的地方。为减少淤积、维持通航，历代在这里调节来水，修筑堤、闸等水工设施。',
        evaluation('HY-01 清口枢纽，黄河、淮河和运河交汇及相应水工。'),
      ],
      [
        'nanwang',
        '南旺 · 会通河分水枢纽',
        [116.418, 35.721],
        '明清会通河',
        '会通河在南旺附近地势较高。戴村坝引汶水到这里，再向南北两边分水，给漕船通过的河段补水。',
        evaluation('HT-03 南旺枢纽，小汶河、戴村坝与会通河闸址。'),
      ],
      [
        'tongzhou',
        '通州 · 北运河末段',
        tongzhou,
        '明清京畿漕运',
        '沿运河北上的粮船抵达通州，由附近的仓储及陆路、水路运输接续进京。通州因此长期承担京畿收粮和转运。',
        evaluation('TH-02 通惠河通州段及漕运终端的地理关系。'),
      ],
    ],
  ),
]
