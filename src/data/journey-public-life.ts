import type { JourneyNode, PersonJourney } from '../types'
import { bookSource, webSource } from './expansion-kit'

const zhangHistory = (note: string) => bookSource('史記', '123', `《大宛列传》。${note}`)
const zhangGeography = webSource(
  '中国人民大学清史研究所 · 历史地理：张骞两次出使考',
  'https://iqh.ruc.edu.cn/old/zglsdlyj/lsdl_lzjj/xqzmddlyj/dded866f7c324445a702a1994a308e2b.htm',
  '见亲至诸国与传闻诸国的区分，以及第二次出使前119年起、前115年归汉的通行编年。',
)
const zhangDaxia = webSource(
  '西北大学丝绸之路研究院 · 《西域研究》2026年第1期相关研究',
  'https://imes.nwu.edu.cn/patiyadongfangzhanzheng.pdf',
  '以约前128年抵月氏王庭为中亚段时间参照。见康居、阿姆河北岸大月氏与南岸大夏的讨论。',
)
const firstMissionDate =
  '确切到访年未见于《史记》。采用前128年抵月氏王庭的一种考定作为中亚段时间参照，四条记录按传文顺序排列。'

export const douglassChronology = webSource(
  '美国国家公园管理局 · 弗雷德里克·道格拉斯生平纪事',
  'https://www.nps.gov/frdo/learn/kidsyouth/chronology.htm',
  '见逐年迁居、演说、办报等记录。',
)
export const northStarIssue = webSource(
  '美国国会图书馆 · 《北极星报》1847年12月3日创刊号',
  'https://www.loc.gov/item/sn84026365/1847-12-03/ed-1/',
  '见罗切斯特出版地、创刊日期和原报扫描。',
)
const douglassPapers = webSource(
  '美国国会图书馆 · Frederick Douglass Papers 档案目录与年表',
  'https://tile.loc.gov/storage-services/service/gdc/gdcfindingaidpdfs/ms000009/ms000009.pdf',
  'Biographical Note 按年核对迁居、反奴隶制大会、巡讲与办报。',
)

const nightingaleMuseum = webSource(
  '伦敦弗洛伦斯·南丁格尔博物馆 · 南丁格尔生平',
  'https://www.florence-nightingale.co.uk/about-florence-nightingale/',
  '核对德国受训、伦敦哈利街任职、战时赴奥斯曼帝国等阶段。',
)
const nightingaleScutari = webSource(
  '英国国家档案馆 · Florence Nightingale',
  'https://www.nationalarchives.gov.uk/education/resources/florence-nightingale/',
  '见1854年11月4日与护理队抵达斯库台及医院记录。',
)
const nightingaleCrimea = webSource(
  '惠康收藏 · 南丁格尔在克里米亚战争期间致比特森的书信',
  'https://content.www.wellcomecollection.org/works/tjqq6j65',
  '档案RAMC/902，见克里米亚期间的通信与护理人员的住宿安排。',
)
const nightingaleBiography = webSource(
  '惠康收藏 · Edward Cook《南丁格尔传》年表',
  'https://preview.wellcomecollection.org/works/gvb7d7cz/items?canvas=518&manifest=2&page=87&shouldScrollToCanvas=true',
  '见1855年及1856年赴克里米亚、从斯库台返英与后续行迹。',
)

type SourcedStop = Omit<JourneyNode, 'id'> & { key: string }

function sourcedJourney(
  personId: string,
  introduction: string,
  stops: SourcedStop[],
): PersonJourney {
  return {
    personId,
    introduction,
    nodes: stops.map(({ key, ...stop }) => ({ ...stop, id: `${personId}-${key}` })),
  }
}

export const publicLifeJourneys: PersonJourney[] = [
  sourcedJourney(
    'zhangqian',
    '汉武帝初年，张骞应募出使西域，历匈奴十余年扣留仍不弃汉节，先后抵大宛、康居、大月氏与大夏。两次奉使虽未竟合击匈奴之原议，却为汉廷凿开直通中亚的视野。',
    [
      {
        key: 'first-departure',
        year: -138,
        kind: '出行',
        title: '奉汉廷命令出使月氏',
        location: '长安一带 · 今陕西西安',
        coordinates: [108.94, 34.26],
        summary: '汉廷欲联合西迁的大月氏夹击匈奴，张骞应募出使。使团经陇西出塞后即遭匈奴截获扣留。',
        dateNote: '沿用本站事件的前138年约略编年。《史记》仅记建元年间，另有前139年说。',
        locationNote: '地图取汉廷所在的长安为出使起点，具体出塞路线另考。',
        sources: [zhangHistory('篇首建元中招募使者、从陇西出发及被扣留段。'), zhangGeography],
      },
      {
        key: 'dayuan',
        year: -128,
        kind: '到访',
        title: '抵达大宛，得到继续西行的协助',
        location: '大宛 · 今费尔干纳盆地一带',
        coordinates: [71.78, 40.43],
        summary: '摆脱匈奴扣留后西行抵大宛。大宛早闻汉朝富饶、欲通往来，派向导护送他转赴康居。',
        dateNote: firstMissionDate,
        locationNote: '以费尔干纳盆地作古大宛的区域参照，无法确定会见城址。',
        sources: [zhangHistory('西走至大宛、大宛派人导送康居段。'), zhangGeography, zhangDaxia],
      },
      {
        key: 'kangju',
        year: -128,
        kind: '到访',
        title: '经康居转往大月氏',
        location: '康居 · 锡尔河流域一带',
        coordinates: [68.1, 41.61],
        summary: '经大宛导送进入康居，再由康居转送至大月氏。',
        dateNote: firstMissionDate,
        locationNote: '取锡尔河流域内的一处区域参照，不据此认定康居王庭的位置。',
        sources: [
          zhangHistory('「抵康居，康居传致大月氏」及其后地理条。'),
          zhangGeography,
          zhangDaxia,
        ],
      },
      {
        key: 'yuezhi',
        year: -128,
        kind: '到访',
        title: '抵达大月氏，交涉合作未成',
        location: '大月氏 · 阿姆河北岸一带',
        coordinates: [67.48, 37.45],
        summary:
          '终于见到西迁至此的大月氏王廷。此时大月氏已在阿姆河流域安顿，无意再东返与匈奴交战。',
        dateNote: firstMissionDate,
        locationNote: '以阿姆河北岸代表接触区域，具体会面地点和王庭范围未据此确定。',
        sources: [zhangHistory('大月氏新王与居媯水北、无报匈奴意的记述。'), zhangDaxia],
      },
      {
        key: 'daxia',
        year: -128,
        kind: '到访',
        title: '从大月氏到大夏，见到从远方贩来的蜀物',
        location: '大夏 · 阿姆河南岸巴克特里亚一带',
        coordinates: [66.92, 36.8],
        summary:
          '张骞在大夏见到了蜀布和邛竹杖。他问东西从哪儿来，大夏人说是商人去身毒买回的。回汉以后，他据此建议从蜀地探路。身毒是这批货走过的地方，张骞此行的见闻止于大夏。',
        dateNote: firstMissionDate,
        locationNote: '以阿姆河南岸古巴克特里亚的区域作参照，传文未定具体市场的位置。',
        sources: [zhangHistory('「骞从月氏至大夏」及臣在大夏时见蜀布等报告。'), zhangDaxia],
      },
      {
        key: 'first-return',
        year: -126,
        kind: '到访',
        title: '回到长安，报告所见与所闻',
        location: '长安一带 · 今陕西西安',
        coordinates: [108.94, 34.26],
        summary: '东归途中再遭匈奴扣留，趁匈奴内乱脱身还抵长安，向武帝详陈西域诸国亲历与传闻。',
        dateNote: '沿用元朔三年（前126年）归汉的编年。',
        locationNote: '用汉廷所在的长安为归报地点参照。',
        sources: [
          zhangHistory('首次还汉及大宛、大月氏、大夏、康居等报告段。'),
          webSource(
            '陕西师范大学 · 张骞生平',
            'https://lishiwenhua.snnu.edu.cn/info/1901/19231.htm',
            '见元朔三年归汉纪年。',
          ),
        ],
      },
      {
        key: 'wusun',
        year: -119,
        kind: '到访',
        title: '第二次出使，在乌孙会见昆莫',
        location: '乌孙 · 伊犁河与天山北麓一带',
        coordinates: [79.4, 43.79],
        summary:
          '二度出使抵乌孙会见昆莫，游说其东返故地。因乌孙内部权力分立，交涉未即时成约，张骞另遣副使分赴周边诸国。',
        dateNote: '以第二次出使通常所取的元狩四年（前119年）作为该段时间锚点，乌孙会面确年未明。',
        locationNote: '地图标示乌孙活动范围的一处参照，王廷位置和沿途线路仍有考订。',
        sources: [zhangHistory('「骞既至乌孙」、与昆莫交涉和分遣副使段。'), zhangGeography],
      },
      {
        key: 'second-return',
        year: -115,
        kind: '到访',
        title: '自乌孙归汉，与随行乌孙使者同行',
        location: '长安一带 · 今陕西西安',
        coordinates: [108.94, 34.26],
        summary:
          '乌孙派向导译员护送张骞归汉，并遣使随行献马。乌孙使者见汉朝地广人众，两国往来由此延续。',
        dateNote: '采用元鼎二年（前115年）归汉的通行考定。',
        locationNote: '以汉廷所在地表示回程终点。',
        sources: [zhangHistory('乌孙发导译送还、使者见汉人众富厚段。'), zhangGeography],
      },
    ],
  ),
  sourcedJourney(
    'region-person-douglass',
    '从马里兰逃离奴役抵达纽约起，道格拉斯在新贝德福德港口谋生，凭楠塔基特一场演讲走上废奴讲台。此后他跨海赴爱尔兰出书巡讲，在罗切斯特创办《北极星报》，终生为自由发声。',
    [
      {
        key: 'new-york',
        year: 1838,
        kind: '到访',
        title: '脱离奴役后抵达纽约，与安娜结婚',
        location: '纽约市 · 美国',
        coordinates: [-74.0, 40.72],
        summary: '自马里兰北逃脱离奴役，抵达纽约与未婚妻安娜·默里会合，两人于9月15日完婚。',
        dateNote: '1838年9月抵达，9月15日结婚。',
        locationNote: '以纽约市一带标示，不认定逃亡经过的具体路线。',
        sources: [douglassChronology, douglassPapers],
      },
      {
        key: 'new-bedford',
        year: 1838,
        kind: '居住',
        title: '迁居新贝德福德，做港口工人',
        location: '新贝德福德 · 美国马萨诸塞州',
        coordinates: [-70.93, 41.64],
        summary:
          '弗雷德里克和安娜逃离蓄奴州后到达新贝德福德。当地黑人夫妇内森和玛丽·约翰逊在第七街的家中接待了他们。弗雷德里克在这座港口城市采用道格拉斯这个姓，开始靠自己的工钱养家。',
        dateNote: '据美国国家公园管理局生平纪事，9月18日抵达。',
        locationNote: '以新贝德福德港口城市为参照，居住与工作地点并非一处。',
        sources: [
          douglassChronology,
          douglassPapers,
          webSource(
            '美国国家公园管理局 · 约翰逊夫妇故居',
            'https://www.nps.gov/thingstodo/discover-the-nathan-and-mary-johnson-properties.htm',
            '见弗雷德里克与安娜抵达新贝德福德后的第一处住所。',
          ),
        ],
      },
      {
        key: 'nantucket',
        year: 1841,
        kind: '到访',
        title: '在楠塔基特的反奴隶制大会上发言',
        location: '楠塔基特岛 · 美国马萨诸塞州',
        coordinates: [-70.1, 41.28],
        summary:
          '在楠塔基特反奴隶制大会上登台讲述亲身受奴役的经历，随即受邀担任巡回演说家，走向全美讲坛。',
        dateNote: '取1841年8月，回忆录与后编年表对具体日子表述不同。',
        locationNote: '标示楠塔基特镇一带，未定位会场门牌。',
        sources: [
          douglassChronology,
          webSource(
            '弗雷德里克·道格拉斯 · 1845年《自传》初版扫描',
            'https://web.english.upenn.edu/~cavitch/pdf-library/Douglass_Narrative_1845_edition.pdf',
            '见正文末自述出席楠塔基特反奴隶制大会。',
          ),
        ],
      },
      {
        key: 'dublin',
        year: 1845,
        kind: '到访',
        title: '到都柏林演说并安排自传重印',
        location: '都柏林 · 爱尔兰',
        coordinates: [-6.26, 53.35],
        summary: '赴不列颠群岛巡讲，在都柏林安排《自传》当地版印行，并接连在爱尔兰多城演说。',
        dateNote: '1845年8月底到爱尔兰，9月16日书信署地都柏林。',
        locationNote: '取都柏林市为参照，书信没有给出其余活动的全部地点。',
        sources: [
          douglassChronology,
          webSource(
            '美国国会图书馆 · 道格拉斯通信，1845年9月16日',
            'https://www.loc.gov/resource/mss11879.03001/?sp=2&st=list',
            '目录第31幅，手稿署地 Dublin，写到《自传》在当地出版。',
          ),
        ],
      },
      {
        key: 'rochester',
        year: 1847,
        kind: '居住',
        title: '在罗切斯特创办《北极星报》',
        location: '罗切斯特 · 美国纽约州',
        coordinates: [-77.61, 43.16],
        summary:
          '返美后迁居纽约州罗切斯特，创办《北极星报》，12月3日首期问世，成为废奴运动的重要舆论阵地。',
        dateNote: '1847年12月3日为报纸首期日期。',
        locationNote: '用罗切斯特市代表编辑、印刷和居住所在区域。',
        sources: [douglassChronology, northStarIssue],
      },
      {
        key: 'washington',
        year: 1872,
        kind: '居住',
        title: '举家迁居华盛顿',
        location: '华盛顿哥伦比亚特区 · 美国',
        coordinates: [-77.01, 38.89],
        summary: '罗切斯特寓所失火后举家迁往华盛顿，数年后购置同城安纳科斯蒂亚的雪松山宅邸定居。',
        dateNote: '1872年7月迁居，雪松山购置另据1878年记录。',
        locationNote: '标示迁入的华盛顿市区，未将两处住宅合为同址。',
        sources: [douglassChronology, douglassPapers],
      },
    ],
  ),
  sourcedJourney(
    'exp-em-nightingale',
    '放弃优渥闺阁生活，南丁格尔远赴德国凯泽斯韦特习护，再入伦敦哈利街掌管院务。克里米亚战争爆发后，她率护理队奔赴斯库台与前线，战后以数据报告推动英国医疗改革。',
    [
      {
        key: 'kaiserswerth',
        year: 1851,
        kind: '到访',
        title: '在凯泽斯韦特接受护理训练',
        location: '凯泽斯韦特 · 今德国杜塞尔多夫',
        coordinates: [6.74, 51.3],
        summary: '赴莱茵河畔的凯泽斯韦特接受护理训练，系统学习病房分工与护生培养制度。',
        locationNote: '标示凯泽斯韦特城镇，学习与居住的房舍不逐一标记。',
        sources: [nightingaleMuseum],
      },
      {
        key: 'harley-street',
        year: 1853,
        kind: '任职',
        title: '到伦敦哈利街医院主持院务',
        location: '哈利街 · 英国伦敦',
        coordinates: [-0.15, 51.52],
        summary: '就任伦敦哈利街一家女性疗养院主管，亲手整顿病房管理与日常护理。',
        locationNote: '坐标定位哈利街一带。',
        sources: [nightingaleMuseum],
      },
      {
        key: 'scutari',
        year: 1854,
        kind: '到访',
        title: '带护理队抵达斯库台医院',
        location: '斯库台 · 今土耳其伊斯坦布尔于斯屈达尔',
        coordinates: [29.02, 41.0],
        summary:
          '南丁格尔带护理队到达斯库台军营医院。她在十一月二十五日的信里写到，三周来，替伤员洗贴身衣物和床单的，只有护士和少数伤员的妻子。这是病房里每天都缺人做的事。',
        dateNote: '英国国家档案馆以1854年11月4日记抵达。',
        locationNote: '标示斯库台军营医院附近区域，战事在海峡以北等地展开。',
        sources: [
          nightingaleScutari,
          nightingaleMuseum,
          webSource(
            '南丁格尔致 Sidney Herbert 信，1854年11月25日',
            'https://etheses.whiterose.ac.uk/id/eprint/21945/1/S.%20Bonnerjee%20PhD%20Thesis.pdf#page=69',
            '见 S. Bonnerjee 引录斯库台来信中有关洗涤床单与伤员衣物的段落。',
          ),
        ],
      },
      {
        key: 'balaclava',
        year: 1855,
        kind: '到访',
        title: '到巴拉克拉瓦了解前线医院',
        location: '巴拉克拉瓦港一带 · 克里米亚半岛',
        coordinates: [33.6, 44.5],
        summary:
          '自斯库台渡海赴克里米亚前线视察军医院，在权责交错的军政体制中艰难协调护理人员安置。',
        dateNote: '取1855年5月首次赴克里米亚，后来另有到访。',
        locationNote: '以巴拉克拉瓦港为区域参照，日程所及医院并非集中于同一坐标。',
        sources: [nightingaleBiography, nightingaleCrimea],
      },
      {
        key: 'lea-hurst',
        year: 1856,
        kind: '居住',
        title: '战后回到德比郡的家',
        location: '利赫斯特 · 英国德比郡',
        coordinates: [-1.49, 53.09],
        summary:
          '战后自斯库台返抵德比郡故居。她在战地积累的卫生与死亡统计，随即化作推动医疗改革的报告与建言。',
        dateNote: '取1856年8月返抵利赫斯特。',
        locationNote: '地图采用德比郡利赫斯特宅邸一带。',
        sources: [
          nightingaleBiography,
          webSource(
            '惠康收藏 · Marion Holmes《南丁格尔小传》',
            'https://wellcomecollection.org/works/uv8bkctt/items?canvas=19&page=4&shouldScrollToCanvas=true',
            '见1856年8月8日到利赫斯特的记述。',
          ),
        ],
      },
    ],
  ),
]
