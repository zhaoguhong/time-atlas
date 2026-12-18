import type { HistoryEvent } from '../types'
import { compactYear } from '../lib/history'

interface CityGuide {
  city: string
  title: string
  stops: { eventId: string; title: string; text: string; mapName?: string }[]
}

export const cityGuides: Record<string, CityGuide> = {
  kaifeng: {
    city: '开封',
    title: '从画中汴京到记忆里的故都',
    stops: [
      {
        eventId: 'early-plus-qingming-scroll',
        title: '沿河进城',
        text: '顺着《清明上河图》的河道往城里看，船运来的货物在岸边卸下，桥上桥下聚着店铺和行人。张择端把水运和街市画进同一卷，今天仍能从中辨认一座大城怎样做生意。',
      },
      {
        eventId: 'jingkang',
        title: '都城陷落',
        text: '画卷留下了北宋末年的城市景象。到靖康二年，金军将徽、钦二帝掳往北方，北宋覆亡。离开汴京的人把各自熟悉的街巷带进了回忆。',
      },
      {
        eventId: 'early-plus-menghua-record',
        title: '在江南回望东京',
        text: '南渡后，孟元老把旧京的街巷、吃食和节日写进《东京梦华录》。回头再看画上的桥市，除了辨认船和铺面，也可以问一句，当年住在这里的人记住了什么？',
      },
    ],
  },
  changan: {
    city: '长安',
    title: '从隋朝的新都到唐人的译场',
    stops: [
      {
        eventId: 'daxing-city',
        title: '离开汉代的城址',
        text: '隋文帝要换一座都城。工匠在旧长安东南另起新城，把宫殿、官署和百姓居住的里坊分开安排。隋人称它为大兴城，唐人沿用这座城，改称长安。',
        mapName: '大兴城',
      },
      {
        eventId: 'early-plus-tang-urban-market',
        title: '什么时候开市',
        text: '长安人去东市、西市做买卖，要听两种声音。《唐六典》规定，正午击鼓三百声，众人入市。日落前七刻，击钲三百声，众人散去。钲是一种金属打击乐器。',
      },
      {
        eventId: 'xuanzang-return',
        title: '一部经书怎样译成汉文',
        text: '玄奘带着大批佛经回到长安。梵本进了译场，有人讲解原文，有人笔录，还有人核对义理、润色汉文。西行走到了终点，译经却还要花上许多年。',
      },
      {
        eventId: 'depth-jingjiao-stele',
        title: '石碑上的两种文字',
        text: '一百多年后，景教信徒又在长安立起一块碑。景净用汉文讲述教义和传教往事，碑上还刻有叙利亚文。远道而来的人要怎样向长安人解释自己的信仰？碑文留下了他们选用的词。',
      },
    ],
  },
  luoyang: {
    city: '洛阳',
    title: '一座木塔和一部写给旧都的书',
    stops: [
      {
        eventId: 'xiaowen',
        title: '从平城迁来的人',
        text: '北魏孝文帝把都城从平城迁到洛阳。随朝廷南下的官员和家眷要安顿下来，宫室、官署、住宅和供给都得重新安排。洛阳城里还陆续建起了许多佛寺。',
      },
      {
        eventId: 'early-plus-yongning-temple',
        title: '永宁寺的高塔',
        text: '胡太后主持营建的永宁寺有一座高大的木塔。杨衒之写它，连塔上的金铎被风吹响、远处也能听到的情景都记了下来。后来木塔毁于大火。',
      },
      {
        eventId: 'early-plus-luoyang-temple-memory',
        title: '从寺名找回街巷',
        text: '东魏迁都以后，杨衒之重访洛阳。他把寺院分布记在《洛阳伽蓝记》里，写一座寺，常常连带写出附近的街巷、宅第和住过那里的人。高塔早已不在，书中还留着塔铃声。',
      },
    ],
  },
  hangzhou: {
    city: '杭州',
    title: '钱塘江的潮水，西湖里的淡水',
    stops: [
      {
        eventId: 'early-plus-qian-seawall',
        title: '怎样挡住江潮',
        text: '钱塘江潮水冲击江岸，威胁沿岸的田地和人家。吴越时，人们沿江修筑海塘。一次筑成还不够，哪一段经常受冲刷，哪里就得反复修护。',
      },
      {
        eventId: 'sudi',
        title: '从湖底清出一条堤',
        text: '城的另一边，西湖的水关系到居民饮用、农田灌溉和城中行船。苏轼任杭州知州时组织疏浚西湖，把清出来的葑草和淤泥堆成一道长堤，后来人称苏堤。',
      },
      {
        eventId: 'linan-court',
        title: '朝廷住进临安',
        text: '南宋朝廷从建康回到临安，随行的官员、军士和家眷都要吃饭。朝廷在这里安排购粮。往来运送粮食和货物的船只，把这座城市和江南各地连在一起。',
        mapName: '临安',
      },
      {
        eventId: 'early-plus-hangzhou-night',
        title: '入夜后，街上还卖什么',
        text: '《都城纪胜》说，中瓦前的夜市尤其热闹，各样精巧器皿到晚上还有人卖。有些街巷要到四更才安静下来，等五更官员骑马去上朝，赶早市的商贩又开张了。',
        mapName: '临安',
      },
    ],
  },
  dunhuang: {
    city: '敦煌',
    title: '从开窟传说到藏经洞里的印本',
    stops: [
      {
        eventId: 'category-mogao',
        title: '谁先在崖壁上开窟',
        text: '后世碑记把莫高窟开窟的开端追溯到366年，相传僧人乐僔在这里修行。崖壁上今天能见到的洞窟、壁画和塑像，出自此后许多代人之手。',
      },
      {
        eventId: 'diamond-sutra',
        title: '印在卷末的日子',
        text: '一卷后来藏在莫高窟的《金刚经》，卷末留下了868年的题记。王玠为父母祈福，出资印经送人。题记让我们知道印经的时间和缘由，经卷何时入洞却还得另寻线索。',
      },
      {
        eventId: 'exp-em-cangjing-discovery',
        title: '封闭的洞室重新打开',
        text: '据通行的说法，王圆箓于1900年发现藏经洞。这卷经书和大批写本、印本、图像一起重见天日。洞中还保存着契约和日常文书，后来许多材料流散到世界各地。',
      },
    ],
  },
  nanjing: {
    city: '南京',
    title: '建康、金陵、应天府，谁在这里建都',
    stops: [
      {
        eventId: 'eastern-jin',
        title: '渡过长江以后',
        text: '西晋在北方败亡，司马睿在建康即晋王位，次年称帝。跟随他南下的士族要在江南站稳脚跟，少不了当地大族的支持。',
        mapName: '建康',
      },
      {
        eventId: 'foundation-southern-tang',
        title: '徐知诰为何又叫李昪',
        text: '六百多年后，徐知诰在金陵建立的政权起初叫齐。他后来恢复李姓，改名李昪，又把国号改成唐。今天所说的南唐，便由此得名。',
        mapName: '金陵',
      },
      {
        eventId: 'ming-founded',
        title: '从应天府出发',
        text: '朱元璋经营应天府多年，靠长江中下游的粮赋和兵力击败了几个主要对手。1368年，他在这里称帝，定国号为明。同年，明军攻入元大都。',
        mapName: '应天府',
      },
      {
        eventId: 'republic',
        title: '临时大总统就职',
        text: '1912年元旦，孙中山在南京就任临时大总统。各省代表推选出总统，新成立的临时政府还得组织各部、筹措经费，并与北方交涉。',
      },
    ],
  },
  baghdad: {
    city: '巴格达',
    title: '河边的新城，算题、译本与课堂',
    stops: [
      {
        eventId: 'world-baghdad-founded',
        title: '底格里斯河畔的圆城',
        text: '曼苏尔在底格里斯河畔兴建新都，把宫廷和清真寺放在圆城中心。河上有船，陆上有商路，市场和居民区很快越出最初的城墙。巴格达也吸引了各地的学者。',
      },
      {
        eventId: 'category-algebra',
        title: '分家产，量土地',
        text: '遗产如何分配，土地怎样丈量？花剌子米在代数学著作里谈到这些用得上算术的场合。他把不同的求解问题归为几类，逐一讲解算法，再用几何图形说明道理。',
      },
      {
        eventId: 'region-hunayn-translations',
        title: '译医书，先找底本',
        text: '医师侯奈因拿到希腊医书的抄本，往往还要另找几份，校勘彼此的出入。他和同伴把盖伦等人的著作译成叙利亚语和阿拉伯语，更多读者得以研习这些医书。',
      },
      {
        eventId: 'region-nizamiyya-baghdad',
        title: '谁来供养师生',
        text: '到了11世纪，巴格达又有了一所著名的法学学府。尼扎米亚学院用捐赠产业的收入支付教师薪俸，资助学生。学者要留在城中长期讲学，除了书本，还得有这样的生计。',
      },
    ],
  },
  constantinople: {
    city: '伊斯坦布尔',
    title: '海峡边的两座穹顶',
    stops: [
      {
        eventId: 'world-constantinople',
        title: '在旧城上建新都',
        text: '从黑海驶向地中海，船只要经过博斯普鲁斯海峡。君士坦丁在海峡边的拜占庭旧城扩建新都，330年举行落成仪式，君士坦丁堡由此得名。',
        mapName: '君士坦丁堡',
      },
      {
        eventId: 'category-hagia-sophia',
        title: '圣索菲亚教堂',
        text: '旧教堂在暴动中烧毁后，查士丁尼下令重建。走进537年启用的教堂，抬头能看到一座巨大的中央穹顶，两侧的半穹顶把内部空间向外延伸。',
        mapName: '君士坦丁堡',
      },
      {
        eventId: 'world-ottoman-constantinople',
        title: '城破之后',
        text: '1453年，穆罕默德二世率军攻入君士坦丁堡。东罗马帝国覆亡，奥斯曼人把这座城市建成自己的都城，圣索菲亚教堂改作清真寺。',
        mapName: '君士坦丁堡',
      },
      {
        eventId: 'region-suleymaniye',
        title: '山坡上的苏莱曼尼耶清真寺',
        text: '一个多世纪后，建筑师锡南在城中山坡上建起另一座大穹顶。苏莱曼尼耶清真寺周围还有学校和慈善设施。人们到这里礼拜，也来这里求学、领取食物。',
      },
    ],
  },
}

export function cityMapLabel(guide: CityGuide, stop: CityGuide['stops'][number], year: number) {
  return compactYear(year) + '年' + (stop.mapName ?? guide.city) + '地图'
}

export function cityStopMapUrl(base: string, event: HistoryEvent, coordinates: [number, number]) {
  const [lng, lat] = coordinates
  return (
    base +
    '#' +
    new URLSearchParams({ year: String(event.year), lng: String(lng), lat: String(lat), zoom: '6' })
  )
}
