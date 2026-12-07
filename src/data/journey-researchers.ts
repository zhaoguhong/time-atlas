import type { JourneyNode, PersonJourney } from '../types'
import { bookSource, webSource } from './expansion-kit'

const simaPreface = (note: string) => bookSource('史記', '130', `《太史公自序》。${note}`)
const simaDating = webSource(
  '陕西师范大学档案馆 · 《风追司马 史记千秋》',
  'https://archives.snnu.edu.cn/info/2294/13939.htm',
  '见受访学者对前145年与前135年两种生年说及其史料依据的讨论。',
)
const shaanxiChronology = webSource(
  '《陕西省志》相关纪事 · 司马迁南游',
  'https://dfz.shaanxi.gov.cn/zslm/fzzlk/xbsxsz/szdylpdf/201404/P020240923619800839565.pdf',
  '见司马迁条，以元朔三年（前126）作为二十岁起游年份。',
)
const earlyTravelDate =
  '《太史公自序》记「二十而南游」，各站未逐年记载。地图用地方志所取前126年标示这段行迹，司马迁生年另有前135年等说。'

export const beagleDiary = webSource(
  '达尔文《小猎犬号日记》手稿转录',
  'https://darwin-online.org.uk/content/contentblock?basepage=1&itemID=EH88202366&viewtype=text',
  'Darwin Online，Kees Rookmaaker 与 John van Wyhe 校录。',
)
export const beagleItinerary = webSource(
  'Darwin Online · Kees Rookmaaker 整理的达尔文航行日程',
  'https://darwin-online.org.uk/converted/Ancillary/Rookmaaker_Beagle_Itinerary_A575.html',
  '逐日核对船只泊地、本人上岸及地名比定。',
)

const sima = (
  key: string,
  year: number,
  title: string,
  location: string,
  coordinates: JourneyNode['coordinates'],
  summary: string,
  evidence: string,
  locationNote: string,
  dateNote?: string,
): JourneyNode => ({
  id: `simaqian-${key}`,
  year,
  title,
  location,
  coordinates,
  kind: '到访',
  summary,
  sources: [simaPreface(evidence), ...(year === -126 ? [shaanxiChronology, simaDating] : [])],
  locationNote,
  dateNote,
})

const beagle = (
  key: string,
  year: number,
  date: string,
  location: string,
  coordinates: JourneyNode['coordinates'],
  title: string,
  summary: string,
  kind: JourneyNode['kind'] = '到访',
): JourneyNode => ({
  id: `darwin-beagle-${key}`,
  year,
  title,
  location,
  coordinates,
  kind,
  summary,
  sources: [{ ...beagleDiary, note: `${beagleDiary.note}见${date}日记。` }, beagleItinerary],
  dateNote: date,
  locationNote: '坐标为日记所述港湾或陆上观察区域的阅读参照，点间连线只表示入选记录的先后。',
})

export const researcherJourneys: PersonJourney[] = [
  {
    personId: 'simaqian',
    introduction:
      '二十岁那年，司马迁南下江淮、登会稽探禹穴、上九疑浮沅湘，又北折齐鲁观习礼射、经彭城而归。十余年后奉使西南返程，他在河洛见病父司马谈，接下了续写通史的遗托。',
    nodes: [
      sima(
        'kuaiji',
        -126,
        '到会稽考察禹的遗迹',
        '会稽山一带 · 今浙江绍兴',
        [120.64, 29.96],
        '南渡江淮登上会稽山，探访相传大禹遗迹，将山川掌故与地方传闻收入行囊。',
        '见二十而南游一段的江淮、会稽与禹穴。',
        '取会稽山附近定位，传说所指禹穴不据此确定。',
        earlyTravelDate,
      ),
      sima(
        'jiuyi',
        -126,
        '到九疑山一带访古',
        '九疑山一带 · 今湖南宁远',
        [111.96, 25.36],
        '自会稽南行至九疑山一带，寻访古老的舜帝传说与楚地风物。',
        '见二十而南游一段的九疑山。',
        '取九疑山区为参照，原文未给出所登山峰与路径。',
        earlyTravelDate,
      ),
      sima(
        'yuan-xiang',
        -126,
        '泛舟沅、湘',
        '沅湘水系 · 今湖南洞庭湖区域',
        [112.56, 29.12],
        '离开九疑后泛舟沅水、湘水之间，亲历楚辞所咏的洞庭水乡。',
        '见「浮於沅、湘」一语。',
        '坐标放在沅水、湘水共同汇向的洞庭湖区域，不将湖中点标作实际泊地。',
        earlyTravelDate,
      ),
      sima(
        'zou-lu',
        -126,
        '到齐鲁访学，在邹峄观习礼射',
        '邹、峄一带 · 今山东邹城',
        [116.99, 35.35],
        '北渡汶水、泗水赴齐鲁访学，寻访孔子遗风，并在邹、峄一带观习古老的乡射之礼。',
        '见北涉汶、泗、齐鲁讲业和邹、峄乡射。',
        '以邹城一带标示，齐鲁访学范围大于这一点。',
        earlyTravelDate,
      ),
      sima(
        'pengcheng',
        -126,
        '经彭城等地返回',
        '彭城一带 · 今江苏徐州',
        [117.19, 34.26],
        '行经鄱、薛与彭城一带时曾陷困顿，随后取道梁、楚返回关中。',
        '见鄱、薛、彭城及过梁、楚而归段。',
        '坐标代表彭城，其他古地名及路线不据此比定。',
        earlyTravelDate,
      ),
      sima(
        'heluo',
        -110,
        '奉使归来，在河洛见父',
        '河洛之间 · 今河南洛阳及附近',
        [112.45, 34.62],
        '奉使西南归来，在河洛之间见到病重的父亲司马谈。父子临终相见，司马谈将未竟的修史遗愿郑重托付于他。',
        '见奉使西南、是岁初封及「見父於河洛之閒」段。',
        '自序只把会面地点定在河洛之间，洛阳坐标为区域参照。',
        '以汉武帝首次泰山封禅的元封元年（前110）系年。',
      ),
    ],
  },
  {
    personId: 'category-person-darwin',
    introduction:
      '1831年底，二十二岁的达尔文登上小猎犬号离开普利茅斯，随舰沿大西洋南下、绕行南美直抵加拉帕戈斯。沿途火山岩、雨林、化石与地震现场，为他日后提出演化论埋下种子。',
    nodes: [
      beagle(
        'plymouth',
        1831,
        '1831年12月27日',
        '普利茅斯港 · 英国',
        [-4.15, 50.35],
        '随小猎犬号离开普利茅斯',
        '几度为恶劣天气所阻后，达尔文终随菲茨罗伊船长自普利茅斯扬帆。舰船主责海岸测绘，他以博物学者身份随行考察。',
        '出行',
      ),
      beagle(
        'praia',
        1832,
        '1832年1月16—17日',
        '普拉亚 · 佛得角圣地亚哥岛',
        [-23.51, 14.91],
        '在圣地亚哥岛观察火山岩和海岸',
        '小猎犬号泊于佛得角普拉亚湾，达尔文首次在海外登岸，细察火山岩层与海岸生物的对应关系。',
      ),
      beagle(
        'salvador',
        1832,
        '1832年2月29日',
        '巴伊亚港 · 今巴西萨尔瓦多',
        [-38.51, -12.97],
        '在巴伊亚上岸考察热带森林',
        '初抵巴西巴伊亚，深入热带雨林，惊叹于密林中藤蔓交错、花木繁盛的景象，并由此展开南美采集。',
      ),
      beagle(
        'falkland',
        1833,
        '1833年3月1日',
        '东福克兰岛（索莱达岛） · 伯克利海峡一带',
        [-58.18, -51.55],
        '随船到福克兰群岛考察',
        '随舰驶入伯克利海峡，踏勘东福克兰岛荒凉地貌与岩层，并在当地采获古生物化石。',
      ),
      beagle(
        'valdivia',
        1835,
        '1835年2月20日',
        '瓦尔迪维亚附近 · 智利',
        [-73.24, -39.82],
        '在瓦尔迪维亚一带经历地震',
        '在智利瓦尔迪维亚林间亲历强震，地面剧烈晃动；随后北航康塞普西翁，实地查验海岸抬升与废墟。',
      ),
      beagle(
        'san-cristobal',
        1835,
        '1835年9月16—17日',
        '圣克里斯托瓦尔岛 · 厄瓜多尔加拉帕戈斯群岛',
        [-89.59, -0.89],
        '在加拉帕戈斯登上圣克里斯托瓦尔岛',
        '登上加拉帕戈斯的圣克里斯托瓦尔岛，观察熔岩地貌与独特植被，并在各岛分批采集标本——它们将在返英后引出物种演化的追问。',
      ),
    ],
  },
]
