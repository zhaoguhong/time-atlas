import type { Source } from '../types'
import type { RouteCoordinate, TopicRoute, TopicRouteStop } from './topic-routes'

const teaTrade: Source = {
  title: '雅安党史方志网《荥经茶马古道》',
  url: 'https://www.yadsfz.org.cn/news/dsfz_0701/2021122/2917.html',
  note: '见明清两条茶道、打箭炉集散与背夫运输段。',
}
const teaRoads: Source = {
  title: '高富华《茶路上的“小路茶”》',
  url: 'https://epaper.beiww.com/pc/con/202507/27/c64308.html',
  note: '见“大路”“小路”行经地点、泸定桥通行前后的变化及飞仙关一节。',
}
const cargo: Source = {
  title: '大都会艺术博物馆 · The Manila Galleon Trade (1565–1815)',
  url: 'https://www.metmuseum.org/essays/the-manila-galleon-trade-1565-1815',
  note: '见马尼拉与阿卡普尔科之间的白银、丝绸和瓷器贸易。',
}
const silverTrade: Source = {
  title: 'Guampedia · Navigation and Cargo of the Manila Galleons',
  url: 'https://www.guampedia.com/navigation-and-cargo-of-the-manila-galleons/',
  note: '见 The westward voyage 及货物段，西航低纬信风带与美洲金银。',
}
const origins: Source = {
  title: '菲律宾国家文化艺术委员会 · Philippines: Gateway to the Orient',
  url: 'https://ncca.gov.ph/about-culture-and-arts/in-focus/philippines-gateway-to-the-orient-from-legazpi-to-malaspina/',
  note: '见1565年从宿务至阿卡普尔科的返航、1571年的马尼拉及后续贸易。',
}
const sailings: Source = {
  title: 'Jeffery 等 · Underwater Cultural Heritage in the Pacific',
  url: 'https://ijaps.usm.my/wp-content/uploads/2021/07/IJAPS172_Art6-135-168.pdf',
  note: '见第147—149页及图6，分别说明横渡太平洋的航向、沿岸航段和货物。',
}
const passage: Source = {
  title:
    'Efren B. Isorena · Maritime Disasters in Spanish Philippines: The Manila-Acapulco Galleons',
  url: 'https://ijaps.usm.my/wp-content/uploads/2015/01/IJAPS-111-2015-Art.-3-53-83.pdf',
  note: '见 The Manila-Acapulco passage 与 Acapulco-Manila passage 两节对 Embocadero、San Bernardino 与 Cavite 之间航程的说明。',
}
const islandCalls: Source = {
  title: 'Guampedia · Stops Along the Manila Galleon Trade Route',
  url: 'https://www.guampedia.com/stops-along-the-manila-galleon-trade-route/',
  note: '见马里亚纳群岛的补给及墨西哥至菲律宾航程。',
}

type Place = [key: string, name: string, coordinates: RouteCoordinate]
type Stop = [place: Place, text: string, sources: Source[], via?: RouteCoordinate[]]

function route(id: string, name: string, period: string, note: string, points: Stop[]): TopicRoute {
  const stops = points.map(([[key, name, coordinates], text, sources, via]): TopicRouteStop => ({
    id: id + '-' + key,
    name,
    coordinates,
    text,
    dateLabel: period,
    sources,
    via,
  }))
  return {
    id,
    name,
    period,
    note,
    stops,
    sources: [...new Set(stops.flatMap((stop) => stop.sources))],
  }
}

const yaan: Place = ['yaan', '雅安', [103, 29.98]]
const luding: Place = ['luding', '泸定桥 · 大渡河', [102.23, 29.91]]
const kangding: Place = ['kangding', '打箭炉 · 今康定', [101.96, 30.05]]
const teaPeriod = '清代 · 泸定桥通行后'
const delivery: Stop = [
  kangding,
  '背夫把茶包交到打箭炉。川西各产地送来的边茶在这座山城汇集，再由商人向藏区转运。',
  [teaTrade],
]
const museum: Source = {
  title: '舒瑜《“茶马古道”器物文化研究报告》· 中国民族博物馆',
  url: 'https://www.cnmuseum.com/cn/category/2509/0378-1.htm',
  note: '见清代川藏、滇藏道路的分支与会合，以及茶马互市向茶叶与土产交易的转变。',
}
const caravan: Source = {
  title: '甘孜州广播电视台 · 川藏茶马古道经泸定到拉萨至南亚',
  url: 'https://www.ganzitv.com/cms/a/179039734/content',
  note: '见康定拆包改装，以及南路经巴塘、北路经德格至昌都段。',
}
const officialRoad: Source = {
  title: '中国藏学研究中心《清朝官员自川入藏，走的什么路线？》',
  url: 'https://www.tibetology.ac.cn/2022-10/24/content_42146908.htm',
  note: '见康熙五十七年以后南路的粮台、驿站，以及昌都以西的两支道路。',
}
const markets: Source = {
  title: '中国商业史学会《茶马古道》',
  url: 'https://sys.cufe.edu.cn/content.jsp?urltype=news.NewsContentUrl&wbnewsid=1525&wbtreeid=1054',
  note: '见宋代成都榷茶、秦州买马，清代打箭炉设关及昌都以西草地路。',
}
const puer: Source = {
  title: '《茶马古道·普洱茶》· 普洱茶区与明清外销道路',
  url: 'https://www.tianmen.gov.cn/csly/cwh/201611/t20161130_1932216.shtml',
  note: '见思茅、普洱府的集散与包装，以及西北经大理、丽江、中甸运茶的分路。',
}
const study: Source = {
  title: '何雄浪、沈艺璐《文化视角下茶马古道促进各民族交往交流交融的研究》',
  url: 'https://gttyjjd.swun.edu.cn/__local/4/B6/B5/C9B9FF78F2A08EEB4E9E08C810C_30FC607D_1E18BD.pdf',
  note: '《民族学刊》2024年第10期，见正文“滇藏道”段，列举普洱、景东、大理至藏东的转运地与驮运货物。',
}
const tuo: Source = {
  title: '商务部老字号数字博物馆《下关沱茶》',
  url: 'https://lzhbwg.mofcom.gov.cn/edi_ecms_web_front/thb/detail/ea551380d4a34c4a802abb548d7affee',
  note: '见“茶马古道”与1902年永昌祥定型碗状沱茶的记录。',
}
const teaCraft: Source = {
  title: '中国非物质文化遗产网 · 下关沱茶制作技艺',
  url: 'https://www.ihchina.cn/project_details/14626/',
  note: '见1902年永昌祥在下关开设精制加工厂及紧压茶技艺。',
}
const shaxi: Source = {
  title: '《云南日报》· 沙溪寺登村的古集市',
  url: 'https://www.ynxc.gov.cn/html/2025/focus_0703/3025964.html',
  note: '见寺登街四方街、兴教寺、旅舍与盐马古道。',
}
const nakeli: Source = {
  title: '央视《从马背到铁轨：茶马古道迎新生》',
  url: 'https://news.cctv.com/2026/02/21/ARTII6NUEHncdkZkKDDuE1me260221.shtml',
  note: '见宁洱那柯里荣发马店及马帮歇脚、贸易的记述。',
}
const changdu: Place = ['chamdo', '昌都 · 旧称察木多', [97.18, 31.14]]
const markam: Place = ['markam', '芒康', [98.59, 29.68]]
const xiaguan: Place = ['xiaguan', '下关 · 今大理市', [100.22, 25.59]]
const lhasa: Place = ['lhasa', '拉萨', [91.13, 29.65]]

export const teaOverview =
  '北宋朝廷曾在成都设官收茶，在秦州买马。到了清代，打箭炉的茶商也做皮毛、药材的生意。雅安出产的边茶，先靠背夫翻山送到打箭炉。到这里，茶要拆包重缝，改用牦牛驮。另一股茶来自云南，马帮把思茅、普洱一带的茶驮到大理，再经丽江向北。两地的茶都能运到昌都。从昌都去拉萨，走山间驿道还是绕行藏北草地，还得看驮队和牲口。'

export const teaHorseRoutes = [
  route(
    'tea-yingjing',
    '大路 · 经荥经、清溪',
    teaPeriod,
    '从雅安向西南绕行，经大相岭和飞越岭进入大渡河谷。此处选取泸定桥建成后的走法，连线概括城镇与河谷之间的方向。',
    [
      [
        yaan,
        '清代雅州一带出产的边茶在这里装包。走大路的背夫先往西南，经过飞龙关，向荥经进发。',
        [teaRoads],
      ],
      [
        ['yingjing', '荥经', [102.85, 29.79]],
        '商旅在荥经接上通往大相岭的山路。这段官道沿线有驿站和客栈，背茶人也在途中歇脚。',
        [teaRoads],
      ],
      [
        ['qingxi', '清溪 · 今汉源境内', [102.66, 29.57]],
        '过大相岭后，队伍抵达清溪。接下来要经宜东再翻飞越岭，才能下到大渡河一侧。',
        [teaRoads],
      ],
      [
        ['hualinping', '化林坪 · 今泸定县境内', [102.3, 29.73]],
        '背夫从宜东翻过飞越岭，在化林坪一带下山。走到这里，大渡河谷已近，前方可以取道泸定桥过河。',
        [teaRoads],
      ],
      [
        luding,
        '早先有背夫在沈村渡河，经磨西前往打箭炉。泸定桥通行以后，运茶人也能走铁索桥，再沿河谷往北。',
        [teaRoads],
      ],
      delivery,
    ],
  ),
  route(
    'tea-tianquan',
    '小路 · 经飞仙关、天全',
    teaPeriod,
    '小路沿青衣江向西，再越马鞍山，经岚安抵达泸定。图上选取背茶人经过的关口和城镇。',
    [
      [
        yaan,
        '走小路的背夫从雅州向西出发。运往同一个茶市的货物，由这里分向天全和荥经。',
        [teaTrade],
      ],
      [
        ['feixianguan', '飞仙关', [102.87, 30.06]],
        '背夫沿青衣江上行，过飞仙关，再经始阳前往天全。',
        [teaRoads],
      ],
      [
        ['tianquan', '天全', [102.76, 30.06]],
        '《天全州志》记，当地工匠把茶蒸熟，用木架压成方块，再装包上路。雅州和邛州专门请天全工匠去教这门手艺。从天全往西，背夫得翻马鞍山，再由岚安下山。',
        [teaRoads, museum],
      ],
      [
        ['lanan', '岚安', [102.22, 30.03]],
        '翻过马鞍山，背茶人经过岚安，再向南走到泸定。大路的背夫则从南边的化林坪一带过来。',
        [teaRoads],
      ],
      [luding, '经天全来的背夫到泸定后，和走荥经大路的运茶人接上同一段进山的路。', [teaRoads]],
      delivery,
    ],
  ),
  route(
    'tea-kham-south',
    '川藏南路 · 打箭炉经理塘、巴塘到昌都',
    '清代 · 1718年设驿以后',
    '背夫在打箭炉交货，驮队接下去翻山。清廷在南路设粮台、驿站，商队和官差都利用这条路。从打箭炉到昌都，中途要依次过雅砻江和金沙江。',
    [
      [
        kangding,
        '1696年，清廷准许打箭炉开市，1702年在此设茶关。背进城的茶包要拆开，重新缝装成适合驮在牛背两侧的货包。背夫能在这里交货，往西还有很长一程。',
        [markets, caravan],
      ],
      [
        ['yajiang', '雅江 · 雅砻江畔', [101.01, 30.03]],
        '从打箭炉向西翻过山地，南路先入雅砻江谷。过江后仍要爬回高原，才能到理塘。',
        [officialRoad, caravan],
      ],
      [
        ['litang', '理塘 · 旧作里塘', [100.27, 29.99]],
        '清初在南路设置塘站，传送公文。到1728年，朝廷又在里塘等地设粮务，为驻军和往来的差役筹粮。商队从这里向西，接着去巴塘。',
        [
          officialRoad,
          caravan,
          {
            title: '社会科学文献出版社 · 川藏南路的粮台',
            url: 'https://www.jianpincn.com/skwx_jp/ImgDetail.aspx?ID=313023',
            note: '见雍正六年设粮务及其后粮台裁撤、恢复的记载。',
          },
        ],
      ],
      [
        ['batang', '巴塘', [99.11, 30.0]],
        '从理塘向西抵巴塘，下一程便要越过金沙江。川茶从这里进入藏东，与由云南北上的茶货越来越近。',
        [officialRoad, caravan],
      ],
      [
        markam,
        '南路驮队从金沙江方向进芒康。来自德钦方向的云南商队也到这里，两条路在藏东接上。',
        [study, caravan],
      ],
      [
        ['zuogong', '左贡', [97.84, 29.67]],
        '南路离开芒康，继续向西经左贡。甘孜地方资料记下了从这里经察雅入昌都的走法。',
        [caravan],
      ],
      [
        ['chaya', '察雅', [97.57, 30.65]],
        '驮队折向北，经察雅接近昌都。从四川进藏的货物走到此处，已经换过人手，也换过驮畜。',
        [caravan],
      ],
      [
        changdu,
        '南路在昌都会合从德格、江达方向来的北路。买茶的人既能在当地接货，也能组织下一程运往拉萨。',
        [museum, caravan],
      ],
    ],
  ),
  route(
    'tea-kham-north',
    '川藏北路 · 经甘孜、德格入昌都',
    '清代',
    '打箭炉以西还有一条偏北的商道。它沿鲜水河谷进入康北，经德格越金沙江，与从巴塘来的南路在昌都相会。不同文献也按川藏大道的全部支路称这一支为中路。',
    [
      [
        kangding,
        '从康北来的商人到打箭炉，先要找能歇脚、存货、介绍买主的主人家。当地把这样的商栈叫作锅庄。茶在城里成交，再由熟悉北路的驮队运回甘孜、德格。',
        [museum, caravan],
      ],
      [
        ['daofu', '道孚', [101.12, 30.98]],
        '北行的驮队到鲜水河畔道孚，再沿河谷方向通往炉霍。',
        [caravan, museum],
      ],
      [
        ['luhuo', '炉霍', [100.68, 31.39]],
        '炉霍接续道孚和甘孜。去昌都的北路在这里向西，与经理塘、巴塘的官道分行。',
        [caravan, officialRoad],
      ],
      [
        ['ganzi', '甘孜', [99.99, 31.62]],
        '茶包到了康北，除了能卖给人喝，还可以拿来算账。边茶压得紧、每包大小有定数，康区的商人能用多少包茶来商定皮毛和牲畜的价钱。',
        [caravan, museum],
      ],
      [
        ['dege', '德格', [98.58, 31.81]],
        '商队从甘孜到德格，再下到金沙江边，从康北诸地转入藏东。',
        [museum, officialRoad],
      ],
      [
        ['jiangda', '江达', [98.22, 31.5]],
        '过金沙江后，江达是北路入昌都的门户。后程经妥坝向西，终于与从察雅来的商路相接。',
        [museum],
      ],
      [
        changdu,
        '在昌都，往四川的驮队也有两种选择：向东走江达、德格，或向南走察雅、巴塘。',
        [museum, officialRoad],
      ],
    ],
  ),
  route(
    'tea-puer-dali',
    '滇茶北运 · 从思茅、普洱府到大理下关',
    '清代 · 普洱设府以后',
    '茶山分布在滇南不同河谷。茶叶先在产区加工，用笋叶、竹箩包装，再汇入各地马道。这里的马队取道大理。要把贡茶送往昆明、北京，还得走别的路。',
    [
      [
        ['simao', '思茅', [100.98, 22.79]],
        '六大茶山等产区送来的茶，在思茅一带收集、加工。压紧的茶比蓬松的毛茶好装驮，笋叶和竹箩包在外面，随马帮出山。',
        [puer],
      ],
      [
        ['nakeli', '那柯里', [101.037, 22.912]],
        '马帮离开思茅去普洱府，要在途中安排人和牲口歇脚。那柯里设有荣发马店，供赶马人投宿。村里还有碾房和备马料的房屋，人过夜、牲口吃草，都能在这小小一站安顿。',
        [
          nakeli,
          {
            title: '《人民日报》· 走出历史 又见花开',
            url: 'https://society.people.com.cn/n1/2018/0707/c1008-30132311.html',
            note: '见宁洱那柯里的荣发马商、马店、碾子房与马料房。',
          },
        ],
      ],
      [
        ['ninger', '普洱府城 · 今宁洱', [101.05, 23.05]],
        '1729年清廷设普洱府，府城在今天的宁洱。茶从这里分流，有的作为贡茶走官道，有的随商人向西北，经大理进入滇藏商路。',
        [
          puer,
          {
            title: '《方志里的普洱》· 普洱名字的来历',
            url: 'https://www.peds.gov.cn/zx_nr.asp?id=6826',
            note: '见今宁洱与雍正七年设置普洱府。',
          },
        ],
      ],
      [
        ['jingdong', '景东', [100.84, 24.45]],
        '景东在普洱府城与大理之间。北运的滇茶沿山谷分程穿过滇西，到了下关还可以重新配茶、加工。',
        [study, tuo],
      ],
      [
        xiaguan,
        '洱海南端的下关既收购滇南茶叶，也加工紧压茶。1902年永昌祥商号在此把沱茶定型为外圆内凹的碗状。一包茶从哪里采来、在哪里成形，往往是两个地名。',
        [tuo, teaCraft],
      ],
    ],
  ),
  route(
    'tea-dali-markam',
    '滇藏商道 · 大理、丽江至芒康',
    '清代',
    '从大理出发的商队一路可以做几种生意。沙溪集市汇进盐货，丽江以北又有通往中甸、德钦的山路。图中选取一条经沙溪北上、再由德钦入藏的走法。',
    [
      [
        xiaguan,
        '从下关向北，紧茶跟着马帮离开洱海一带。大理既接滇南来的货，也把货分送到川、藏方向。',
        [tuo, puer],
      ],
      [
        ['shaxi', '沙溪 · 寺登街', [99.85, 26.32]],
        '寺登街场的一侧是兴教寺，周围开着店铺和马店。附近盐井送来的盐也在这里交易，赶马人可以边歇牲口边换货。',
        [shaxi, museum],
      ],
      [
        ['lijiang', '丽江', [100.23, 26.87]],
        '乾隆、嘉庆年间，丽江已有往返藏地的纳西商人，人称“藏客”。他们除了茶，也卖铜锅和铜壶。藏地马帮常在城北双善村投宿，大理行商另有熟悉的落脚处。',
        [museum, study],
      ],
      [
        ['zhongdian', '中甸 · 今香格里拉', [99.7, 27.82]],
        '经中甸的商人向北驮茶，也带盐、铁器等货。藏地出产的药材、毛织物又可以顺着这条路运回滇西北。',
        [study, museum],
      ],
      [
        ['deqin', '阿墩子 · 今德钦', [98.91, 28.49]],
        '阿墩子是德钦的旧名。清人记下过从这里走高山小道去洛隆宗的行程，近，却难走。往芒康的一支则经过澜沧江边的盐井。',
        [museum, study],
      ],
      [
        ['yanjing', '盐井 · 澜沧江谷地', [98.595, 29.045]],
        '盐井在德钦通往芒康县城的路上。当地的盐能卖到左贡、理塘，也能往南运到丽江。马帮从这里经过，还会带上混有红土的盐喂牲口。',
        [museum],
      ],
      [
        markam,
        '滇茶从南面进芒康，川茶从巴塘方向过来。要接着看茶怎样送进昌都，可以从这里转到川藏南路的左贡、察雅段。',
        [study, caravan],
      ],
    ],
  ),
  route(
    'tea-chamdo-post',
    '昌都至拉萨 · 经洛隆、工布江达的驿道',
    '清代',
    '清代官员从四川进藏，过昌都以后还有很长的山路。沿线粮台和驿站接应差旅，茶货也沿这条走廊西运。图上选取可辨认的城镇，古道与今日公路线形有别。',
    [
      [
        changdu,
        '茶货从川、滇汇入昌都。往拉萨的一路先西行，经恩达方向入洛隆。',
        [museum, officialRoad],
      ],
      [
        ['luolong', '洛隆 · 旧称洛隆宗', [95.82, 30.74]],
        '清代记述中，洛隆宗是昌都向西的驿路节点。从这里继续走边坝、嘉黎，队伍才逐渐转向拉萨河谷。',
        [museum, officialRoad],
      ],
      [
        ['bianba', '边坝', [94.71, 30.93]],
        '驮队经过边坝继续向西。北面的草地路要经过丁青，两路在此相隔多重山岭。',
        [museum],
      ],
      [
        ['jiali', '嘉黎', [93.23, 30.64]],
        '西行到嘉黎后，路折向工布江达。图上按旧地名所在地区标示，各代驿站及驻地有迁移。',
        [museum],
      ],
      [
        ['gongbu', '工布江达', [93.25, 29.89]],
        '山路在工布江达一带进入尼洋河谷。从这里向西，还要翻山，才能进入墨竹工卡一侧的拉萨河水系。',
        [museum, officialRoad],
      ],
      [
        ['mozhu', '墨竹工卡', [91.73, 29.84]],
        '到墨竹工卡以后，队伍沿拉萨河谷经达孜西行。运了几程的茶货至此才接近拉萨市场。',
        [museum],
      ],
      [
        lhasa,
        '在拉萨，远道来的边茶进入市面，也进入寺院和家庭。茶与酥油、盐一起调制，是高原饮食中常见的一碗酥油茶。',
        [museum, markets],
      ],
    ],
  ),
  route(
    'tea-chamdo-grass',
    '昌都至拉萨 · 经那曲的草地路',
    '清代',
    '草地路绕向藏北，经类乌齐、丁青、索县至那曲，再折向南。沿途有牧草，适合成群驮畜行走，茶商因此有理由选择这条弯路。',
    [
      [
        changdu,
        '茶商离开昌都后也可以往西北去类乌齐。从草地入拉萨的驮队，与经工布江达的队伍在此分路。',
        [museum, markets],
      ],
      [
        ['riwoche', '类乌齐', [96.6, 31.21]],
        '从类乌齐继续去丁青，驮队逐渐进入藏北。路程的长短之外，沿途能否给牲口找到饲草也关系到走法。',
        [museum, markets],
      ],
      [
        ['dengqen', '丁青', [95.6, 31.41]],
        '丁青是草地路往巴青方向的一站。由这里向西，茶包随驮队穿过牧区。',
        [museum, markets],
      ],
      [
        ['sog', '索县', [93.79, 31.89]],
        '过巴青至索县，驮队继续西行到那曲，不必南下边坝、嘉黎的山路。',
        [museum],
      ],
      [
        ['nagqu', '那曲', [92.05, 31.48]],
        '那曲是草地路的重要转折。马帮从昌都一路偏西北走，到这里才掉头向南，经当雄去拉萨。',
        [museum],
      ],
      [
        ['damxung', '当雄', [91.1, 30.48]],
        '出那曲南下的队伍经过当雄，走完藏北草地与拉萨之间的最后一段。',
        [museum],
      ],
      [
        lhasa,
        '两条从昌都西来的道路在拉萨重新相会。返程可以载上皮毛、药材等货物，滇藏贸易也靠这些回头货维持。',
        [museum, study],
      ],
    ],
  ),
]

const manila: Place = ['manila', '马尼拉湾 · 甲米地港', [120.9, 14.48]]
const acapulco: Place = ['acapulco', '阿卡普尔科 · 墨西哥', [-99.88, 16.84]]
const strait: Place = ['embocadero', '圣贝纳迪诺海峡', [124.23, 12.58]]
// Schematic drawing guides through the Philippine archipelago, from the bay to the strait.
const approachToTicao: RouteCoordinate[] = [
  [120.58, 14.38],
  [120.51, 14.23],
  [120.29, 13.94],
  [120.68, 13.67],
  [121.18, 13.58],
  [122.15, 12.72],
  [122.66, 12.43],
  [123.32, 12.68],
  [123.7, 12.84],
]
const ticaoExit: RouteCoordinate[] = [
  [123.77, 12.57],
  [124, 12.62],
]
const galleonPeriod = '16世纪后期至1815年'
export const manilaGalleonRoutes = [
  route(
    'galleon-eastbound',
    '东航 · 从马尼拉到阿卡普尔科',
    galleonPeriod,
    '从菲律宾启程的帆船先向北借助洋流和西风，横过太平洋后沿美洲西岸南下。图中连线概括常见航向，加利福尼亚外海标示转向南航的海域。',
    [
      [
        manila,
        '1565年，乌尔达内塔从宿务启航，抵达阿卡普尔科。1571年西班牙人在马尼拉设立殖民城市，此后各地商货汇到马尼拉湾，再装上开往墨西哥的大帆船。',
        [origins, passage],
      ],
      [
        ['ticao', '蒂考岛 · 圣哈辛托港', [123.73, 12.57]],
        '船驶到蒂考岛东岸，离太平洋只隔一段海峡。东航船只可以在圣哈辛托港装柴、补淡水，等西南风足以送船穿过海峡，再离开锚地。',
        [
          {
            title: 'Francisco Mallari · 圣哈辛托港与出洋船只',
            url: 'https://philsacra.ust.edu.ph/admin/downloadarticle?id=3F7E9953A75C8C2305A34250B5515A92',
            note: '见 Ticao Island、Port of San Jacinto 与 Embocadero 段。',
          },
        ],
        approachToTicao,
      ],
      [
        strait,
        '离开马尼拉湾后，船先穿过菲律宾群岛。驶出海峡才进入太平洋，接下来要向北寻找适合东航的风和洋流。',
        [passage],
        ticaoExit,
      ],
      [
        ['california', '加利福尼亚外海', [-124.5, 38.5]],
        '横渡北太平洋后，船接近北美西岸，再折向南方。不同航次看见陆地的位置随风候而变。',
        [sailings],
        [
          [125, 13],
          [132, 27],
          [142, 34],
          [160, 38],
          [179, 39],
          [-158, 40],
          [-138, 40],
        ],
      ],
      [
        acapulco,
        '港口集市接收来自亚洲的货物。一些瓷器和丝织品就地出售，另一些经陆路转运到墨西哥其他城市。',
        [cargo, sailings],
        [
          [-122, 35],
          [-117, 30],
          [-111, 23],
          [-107, 21],
          [-105.9, 19.8],
          [-104, 18.4],
          [-101, 17.3],
        ],
      ],
    ],
  ),
  route(
    'galleon-westbound',
    '西航 · 从阿卡普尔科到马尼拉',
    galleonPeriod,
    '向西的帆船在较低纬度借信风航行。关岛是西航途中的补给地，各年停泊和补给情形有别。',
    [
      [
        acapulco,
        '离开墨西哥的船装载美洲白银前往菲律宾。这些银子能在马尼拉买到下一趟东航所需的亚洲货物。',
        [silverTrade],
      ],
      [
        ['guam', '关岛 · 马里亚纳群岛', [144.65, 13.45]],
        '船只接近关岛时，查莫罗人划独木舟出海，用食物等物品和船员交易。1668年，西班牙王室下令，来自阿卡普尔科的大帆船须在关岛停靠，给新设的传教站送补给。',
        [islandCalls],
        [
          [-112, 14],
          [-143, 13],
          [-174, 13],
          [164, 13],
        ],
      ],
      [strait, '从马里亚纳群岛继续向西，到菲律宾东侧，船经海峡进入群岛水域。', [passage]],
      [
        manila,
        '大帆船穿过群岛，在马尼拉湾的甲米地港下锚。美洲运来的白银在湾区交割。海湾把跨太平洋航线与亚洲商船的生意接在了一起。',
        [silverTrade, passage],
        [...approachToTicao, ...ticaoExit].reverse(),
      ],
    ],
  ),
]
