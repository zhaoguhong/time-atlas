import type { ArticleMedia } from '../types'

/** Museum objects and archival photographs placed beside the passage they illuminate. */
export const articleVisuals: Record<
  string,
  { section: string; paragraph?: number; media: Omit<ArticleMedia, 'afterParagraph'> }[]
> = {
  southward: [
    {
      section: '从户籍到军粮，还隔着几步',
      paragraph: 1,
      media: {
        id: 'plains-households',
        src: 'images/topic-films/regions/plains-households.webp',
        width: 1280,
        height: 720,
        alt: '代表户数的圆以河南郡为最大。丹阳郡多于吴郡，吴郡又多于广陵郡。',
        caption:
          '《晋书·地理志》所记六郡。圆的面积表示登记户数。河南郡十一万四千四百户，魏郡四万零七百户，襄阳郡二万二千七百户，广陵郡八千八百户，丹阳郡五万一千五百户，吴郡二万五千户。各郡取一点示位。',
        credit:
          '山河纪制图 · Mapzen / Tilezen · USGS SRTM、GMTED2010 · NOAA ETOPO1 · Natural Earth',
        sourceUrl: 'https://registry.opendata.aws/terrain-tiles/',
      },
    },
  ],
  sichuan: [
    {
      section: '邓艾的粮也快用尽了',
      paragraph: 1,
      media: {
        id: 'sichuan-detour',
        src: 'images/topic-films/regions/sichuan-detour.webp',
        width: 1280,
        height: 720,
        alt: '阴平、江由、涪县在剑阁以西。东面的钟会停在剑阁，邓艾从西面绕向涪县。',
        caption:
          '姜维据守剑阁时，邓艾打算从阴平绕到涪县，逼他分兵回救。江由在今平武县。虚线标出用兵方向。',
        credit: '山河纪制图 · Mapzen / Tilezen · USGS SRTM · Natural Earth',
        sourceUrl: 'https://registry.opendata.aws/terrain-tiles/',
      },
    },
  ],
  xiangyang: [
    {
      section: '同样是顺流，张贵走了两次',
      paragraph: 0,
      media: {
        id: 'xiangyang-boats',
        src: 'images/topic-films/regions/xiangyang-boats.webp',
        width: 1280,
        height: 720,
        alt: '橙线从襄阳西北顺着汉水走到两城之间。郢州在襄阳下游。',
        caption:
          '张贵两次出发都顺着水走。第一次从上游到襄阳，第二次要去与郢州来援的船会合。橙线借今天的河道示意第一次来援的方向。',
        credit: '山河纪制图 · Mapzen / Tilezen · USGS SRTM · Natural Earth',
        sourceUrl: 'https://registry.opendata.aws/terrain-tiles/',
      },
    },
  ],
  'marching-army': [
    {
      section: '把米提前送到山里',
      paragraph: 1,
      media: {
        id: 'expedition-divide',
        src: 'images/topic-films/expedition/divide.webp',
        width: 1280,
        height: 720,
        alt: '从褒谷口到斜峪关的地形剖面，分水岭在五里坡附近。',
        caption:
          '从褒谷口向北，沿今地形示意线取样。上图把地势放大五倍，下图按谷口间约235公里分配横轴，各段距离是估计值。',
        credit: '山河纪制图 · Mapzen / Tilezen · USGS SRTM · Natural Earth',
        sourceUrl: 'https://registry.opendata.aws/terrain-tiles/',
      },
    },
    {
      section: '五丈原上，一百天有多长',
      paragraph: 0,
      media: {
        id: 'expedition-camp',
        src: 'images/topic-films/expedition/camp.webp',
        width: 1280,
        height: 720,
        alt: '斜水出山后，五丈原与北面的渭水相距很近。',
        caption:
          '从秦岭向北望。军队出了斜峪关，前面就是渭河平原。旗标表示五丈原一带，未标定当年的营地范围。',
        credit: '山河纪制图 · Mapzen / Tilezen · USGS SRTM · Natural Earth',
        sourceUrl: 'https://registry.opendata.aws/terrain-tiles/',
      },
    },
  ],
  'qin-unification': [
    {
      section: '从新武陵到迁陵：25天公文怎样追责',
      paragraph: 0,
      media: {
        id: 'qin-slips-archive',
        src: 'images/topic-films/archive/qin-slips.webp',
        width: 1280,
        height: 720,
        alt: '展柜中陈列的里耶秦代木简，窄长木牍上墨字清晰可辨。',
        caption:
          '湖南龙山里耶出土的秦代木简实物。两千多年前洞庭郡与迁陵县之间关于征役、户籍与公文收发的日常往来，正是写在这样的窄长木牍上。',
        credit: 'Urga 摄（2019）· CC BY-SA 4.0',
        sourceUrl:
          'https://commons.wikimedia.org/wiki/File:%E9%87%8C%E8%80%B6%E7%A7%A6%E7%B0%A1.jpg',
      },
    },
  ],
  'tang-turning-point': [
    {
      section: '一袋江南米，进长安要换几次船',
      paragraph: 0,
      media: {
        id: 'tang-sanmen-relay',
        src: 'images/topic-films/regions/guanzhong-relay.webp',
        width: 1280,
        height: 720,
        alt: '从河阴上溯黄河，经三门、渭口转入渭水，向西到长安。',
        caption:
          '三门横在粮船去长安的路上。图中这段绕过险滩的陆路，是战前裴耀卿的转运办法。到了刘晏手里，这段黄河交给了熟悉水势的船工。',
        credit:
          '山河纪制图 · Mapzen / Tilezen · USGS SRTM、GMTED2010 · NOAA ETOPO1 · Natural Earth',
        sourceUrl: 'https://registry.opendata.aws/terrain-tiles/',
      },
    },
  ],
  'opium-wars': [
    {
      section: '五口通商与火烧圆明园：帝国被迫推开窗',
      paragraph: 1,
      media: {
        id: 'met-728348',
        src: 'images/articles/met-728348.jpg',
        width: 599,
        height: 463,
        alt: '费利斯·比托1860年拍摄的恭亲王奕訢肖像，装裱于相册页中。',
        caption:
          '1860年，摄影师费利斯·比托为恭亲王奕訢拍下这张肖像。英法联军入京后，他留守议约，次年主持设立总理各国事务衙门，拉开晚清洋务自强的序幕。',
        credit: '大都会艺术博物馆 · 开放获取（CC0）',
        sourceUrl: 'https://www.metmuseum.org/art/collection/search/728348',
      },
    },
    {
      section: '左宗棠与沈葆桢：为什么船还没造先办学堂',
      paragraph: 0,
      media: {
        id: 'foochow-yard',
        src: 'images/topic-films/archive/foochow-yard.webp',
        width: 1280,
        height: 720,
        alt: '清末福州马尾船政全景老照片，闽江水岸紧邻成排船台与制造厂房。',
        caption:
          '晚清福州马尾船政旧影。沿闽江一字排开的船台、铁厂、绘事院与前后学堂，曾是东亚规模最大的近代造船与海军教育基地。',
        credit: '加拿大建筑中心 / Wikimedia Commons · 公有领域',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Foochow_Arsenal.jpg',
      },
    },
  ],
  'xinhai-revolution': [
    {
      section: '一纸铁路合同，为何引爆整个四川',
      paragraph: 0,
      media: {
        id: 'xinhai-bond',
        src: 'images/topic-films/archive/xinhai-bond.webp',
        width: 1280,
        height: 720,
        alt: '1911年大清政府湖广铁路五厘金借款债券局部，四周饰有绿色花边。',
        caption:
          '1911年《湖广铁路借款债券》实物。清廷强收川汉、粤汉商办铁路国有并向四国银行团举债，瞬间点燃了席卷四川全省的保路风潮。',
        credit: 'Wikimedia Commons · 公有领域',
        sourceUrl:
          'https://commons.wikimedia.org/wiki/File:Imperial_Chinese_Government_5_%25_Hukuang_Railways_Gold_Loan_1911.JPG',
      },
    },
    {
      section: '从南京临时政府到退位诏书：共和的起点与悬念',
      paragraph: 1,
      media: {
        id: 'negotiation',
        src: 'images/articles/qing-abdication.webp',
        width: 1424,
        height: 565,
        alt: '横向展开的清帝退位诏书图版，正文与宣统纪年分行排列。',
        caption:
          '1912年2月12日颁下的清帝退位诏书。隆裕太后以宣统帝名义宣告结束君主统治、合满汉蒙回藏五族领土归于中华民国，距武昌起义仅过去 125 天。',
        credit: '宣统三年退位诏书图版 · 公有领域',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Qingtuiweizhaoshu.JPG',
      },
    },
  ],
  'silk-road': [
    {
      section: '为什么运丝绸与麝香，而不是粮食',
      paragraph: 0,
      media: {
        id: 'met-49368',
        src: 'images/articles/met-49368.jpg',
        width: 439,
        height: 624,
        alt: '唐代三彩骆驼俑，长颈上扬，两座驼峰清晰可见。',
        caption:
          '8世纪唐三彩双峰驼俑。每峰骆驼载重有限，商队穿过河西与塔里木戈壁时，必须把宝贵运力留给丝绸、香料、宝石等高值轻货。',
        credit: '大都会艺术博物馆 · 开放获取（CC0）',
        sourceUrl: 'https://www.metmuseum.org/art/collection/search/49368',
      },
    },
    {
      section: '在陌生地方交易，信任从哪里来',
      paragraph: 0,
      media: {
        id: 'sogdian-letter-plate',
        src: 'images/topic-films/flagship/silk-road-letter.webp',
        width: 1440,
        height: 810,
        alt: '敦煌以西烽燧出土的粟特古信札第二号黑白图版，纸面布满横行粟特文字迹。',
        caption:
          '约公元313—314年的粟特古信札第二号。这封寄往撒马尔罕的商信停留在敦煌以西的烽燧遗址里，却为后人定格了西晋末年洛阳战乱与绿洲商网的真实脉搏。',
        credit: '斯坦因图版 · 公有领域',
        sourceUrl: 'https://idp.bl.uk/collection/A141F9841B0B4BE1BDDA4FE6E2265948/',
      },
    },
  ],
  'mongol-conquests': [
    {
      section: '站赤与牌子：一条驿道背后的马、船与民力',
      paragraph: 0,
      media: {
        id: 'met-39624',
        src: 'images/articles/met-39624.jpg',
        width: 500,
        height: 625,
        alt: '元代嵌银八思巴字铁质通行牌，高十八厘米，顶部带有挂环。',
        caption:
          '13世纪晚期的元代铁质嵌银八思巴字牌子。使者随身佩戴这面牌子，便可在帝国“站赤”驿道上凭大汗敕令紧急换马、支粮与调船。',
        credit: '大都会艺术博物馆 · 开放获取（CC0）',
        sourceUrl: 'https://www.metmuseum.org/art/collection/search/39624',
      },
    },
    {
      section: '青花钴料、天文仪与帝国退潮',
      paragraph: 0,
      media: {
        id: 'ilkhani-phoenix',
        src: 'images/topic-films/world/phoenix.webp',
        width: 1280,
        height: 720,
        alt: '13世纪末伊朗釉陶砖上展翅回首的长尾凤凰纹样。',
        caption:
          '13世纪末伊儿汗国（今伊朗）宫殿釉陶砖上的中国凤凰。跨洲统治将中原织锦、瓷器纹样与波斯釉陶工艺直接焊在了同一个审美圈里。',
        credit: '大都会艺术博物馆（12.49.4）· 开放获取（CC0）',
        sourceUrl: 'https://www.metmuseum.org/art/collection/search/446207',
      },
    },
  ],
  'age-of-exploration': [
    {
      section: '从据点到公司：武装航线如何改写海上秩序',
      paragraph: 0,
      media: {
        id: 'met-338712',
        src: 'images/articles/met-338712.jpg',
        width: 600,
        height: 459,
        alt: '一艘四桅船和两艘三桅船泊在设防的海岛与灯塔附近。',
        caption:
          '老彼得·勃鲁盖尔绘稿、弗兰斯·许斯刻制的远洋帆船版画（1561—1565）。多层船帆、火炮甲板与设防海岛据点，共同构成了十六世纪欧洲武装海权的骨架。',
        credit: '大都会艺术博物馆 · 开放获取（CC0）',
        sourceUrl: 'https://www.metmuseum.org/art/collection/search/338712',
      },
    },
    {
      section: '三条跨洋航线：风带、船损与世界版图',
      paragraph: 2,
      media: {
        id: 'maluku-cloves',
        src: 'images/topic-films/world/cloves.webp',
        width: 1280,
        height: 720,
        alt: '近景拍摄的棕褐色干丁香花蕾，形似细长小钉。',
        caption:
          '晒干的丁香花蕾。“维多利亚号”从马鲁古群岛装上丁香，经印度洋、好望角和大西洋，1522年运回西班牙。',
        credit: 'Wikimedia Commons · 公有领域',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Cloves.JPG',
      },
    },
  ],
  reformation: [
    {
      section: '1525年《十二条款》：当福音走进森林与农田',
      paragraph: 1,
      media: {
        id: 'swabian-woodcut',
        src: 'images/topic-films/archive/reform-woodcut.webp',
        width: 1280,
        height: 720,
        alt: '1525年德国农民战争《十二条款》德文印本封面木刻版画。',
        caption:
          '1525年施瓦本农民《十二条款》初版印本封面。借助活字印刷小册子，村社自主选聘牧师、恢复林木放牧权与废除农奴制的诉求在数周内传遍德意志南部。',
        credit: 'Wikimedia Commons · 公有领域',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Titelblatt_12_Artikel.jpg',
      },
    },
    {
      section: '1555年，能留在家乡做礼拜吗',
      paragraph: 0,
      media: {
        id: 'augsburg-print',
        src: 'images/topic-films/archive/reform-peace.webp',
        width: 1280,
        height: 720,
        alt: '1555年美因茨印行的《奥格斯堡帝国和约》原版印刷书页。',
        caption:
          '1555年《奥格斯堡帝国和约》印本。这份帝国法令正式承认天主教与路德宗共存，确立了“谁的领地，谁的宗教”与异教臣民变产迁居权。',
        credit: 'Wikimedia Commons · 公有领域',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Druck_Augsburger_Reichsfrieden.jpg',
      },
    },
  ],
  'buddhist-texts-and-networks': [
    {
      section: '展开868年《金刚经》：一卷木刻书的物理结构',
      paragraph: 0,
      media: {
        id: 'diamond-scroll',
        src: 'images/articles/diamond-frontispiece.webp',
        width: 1280,
        height: 895,
        alt: '唐咸通九年木刻《金刚经》卷首，右侧为佛陀说法扉画，左缘紧接竖排雕版经文。',
        caption:
          '公元868年敦煌雕版《金刚经》卷首。自右向左展开，先见刀法极为纯熟的《祇树给孤独园说法图》，再向左读竖排经文。',
        credit: '大英图书馆 Or.8210/P.2 · 公有领域',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Jingangjing.jpg',
      },
    },

    {
      section: '逍遥园译场：数百学僧怎样集体定稿',
      paragraph: 1,
      media: {
        id: 'wei-stele',
        src: 'images/topic-films/world/stele.webp',
        width: 1280,
        height: 720,
        alt: '公元528年北魏造像碑，佛龛周围层层镌刻出资供养人的像与铭文。',
        caption:
          '公元528年北魏七十人合立造像碑。佛经在长安译场化作流畅汉语后，迅速经由造像结社、讲经法会渗入北方村社与家庭的日常生活。',
        credit: '大都会艺术博物馆（1989.193）· 开放获取（CC0）',
        sourceUrl: 'https://www.metmuseum.org/art/collection/search/42710',
      },
    },
    {
      section: '六次东渡：经卷之外，为何还要请来鉴真',
      paragraph: 2,
      media: {
        id: 'met-690059',
        src: 'images/articles/met-690059.jpg',
        width: 600,
        height: 450,
        alt: '日本8世纪中叶《因果经》绘卷，上方图像与下方经文并排展开。',
        caption:
          '日本8世纪中叶《过去现在因果经》绘卷。上画释迦说法、下抄汉译佛经，正是鉴真抵日传戒时期奈良佛寺流传的写经形式。',
        credit: '大都会艺术博物馆 · 开放获取（CC0）',
        sourceUrl: 'https://www.metmuseum.org/art/collection/search/690059',
      },
    },
  ],
  'porcelain-world': [
    {
      section: '七十二道工序：景德镇如何成为全球“瓷都”',
      paragraph: 1,
      media: {
        id: 'porcelain-work',
        src: 'images/articles/tiangong-potters.jpg',
        width: 500,
        height: 802,
        alt: '明代《天工开物》木刻图，两位匠人坐在陶车前拉坯，另一位坐在地上摆放的壶身与壶柄旁修坯粘接。',
        caption:
          '明代宋应星《天工开物·陶埏》里的景德镇作坊。拉坯、利坯、装柄各守其职，精细的流水线分工让一座深山镇市能稳定接下全世界的瓷器大单。',
        credit: '《天工开物》（1637）· 公有领域',
        sourceUrl:
          'https://commons.wikimedia.org/wiki/File:Pottery_workshop_-_technology_from_the_time_of_the_Ming_dynasty.jpg',
      },
    },
    {
      section: '远方买家的纹章，怎样画上景德镇瓷瓶',
      paragraph: 0,
      media: {
        id: 'met-202581',
        src: 'images/articles/met-202581.jpg',
        width: 538,
        height: 625,
        alt: '明代景德镇青花执壶，壶腹绘有倒置的葡萄牙王室纹章。',
        caption: '约1520—1540年景德镇青花执壶。留意大盾牌靠近壶足的一侧，王冠就在这里。',
        credit: '大都会艺术博物馆 · 开放获取（CC0）',
        sourceUrl: 'https://www.metmuseum.org/art/collection/search/202581',
      },
    },
  ],
  'qiaopi-remittances': [
    {
      section: '从古巴到侨乡：一封侨批的五道凭证',
      paragraph: 0,
      media: {
        id: 'qiaopi-havana',
        src: 'images/topic-films/archive/qiaopi-havana.webp',
        width: 1280,
        height: 720,
        alt: '二十世纪古巴哈瓦那港湾与市区航拍旧影。',
        caption:
          '二十世纪哈瓦那旧影。大批华侨远渡重洋在此谋生，黄宝世正是在古巴提笔写信，将省吃俭用攒下的港银经香港转寄闽粤故里。',
        credit: '美国国会图书馆 · 公有领域',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Havana_-_air_view_(cropped).jpg',
      },
    },
    {
      section: '翻山送银到户：撑起百年的民间信用',
      paragraph: 0,
      media: {
        id: 'qiaopi-harbour',
        src: 'images/topic-films/archive/qiaopi-harbour.webp',
        width: 1280,
        height: 720,
        alt: '1957年香港维多利亚港旧地图局部，清晰绘出两岸码头与航道。',
        caption:
          '1957年维多利亚港地图局部。香港作为连接美洲、南洋与闽粤侨乡的金融枢纽，无数华侨汇款像黄宝世托付给“世赞”的港银一样，在这里完成结汇与分拨。',
        credit: '英国陆军部旧图（1957）· 公有领域',
        sourceUrl:
          'https://commons.wikimedia.org/wiki/File:1957_map_of_Victoria_Harbour_by_the_British_War_Office.jpg',
      },
    },
  ],
  'nanhai-shipwreck': [
    {
      section: '打开南宋福船的十余道水密隔舱',
      paragraph: 0,
      media: {
        id: 'nanhai-nested-jar',
        src: 'images/topic-films/world/nested-jar.webp',
        width: 1280,
        height: 720,
        alt: '广东海上丝绸之路博物馆展出的南海Ⅰ号出水凝结物，大陶罐轮廓内整齐套装成摞小件瓷器。',
        caption:
          '南海Ⅰ号出水的大罐套小件凝结物。南宋海商把碗盘精细码放进厚胎大罐，既省出宝贵舱容，又能充当防撞缓冲的古代“集装箱”。',
        credit: 'Yumeto 摄（2025）· CC BY-SA 4.0',
        sourceUrl:
          'https://commons.wikimedia.org/wiki/File:20251011_Concretion_of_large_jar_nested_small_ceramics_in_the_Maritime_Silk_Road_Museum_of_Guangdong.jpg',
      },
    },
    {
      section: '从深山窑火到市舶司：一张跨省商贸网',
      paragraph: 0,
      media: {
        id: 'nanhai-bowls',
        src: 'images/topic-films/world/bowls.webp',
        width: 1280,
        height: 720,
        alt: '展柜中排成多列的南海Ⅰ号出水义窑青白釉刻花碗，器形规整一致。',
        caption:
          '广东海上丝绸之路博物馆展出的南海Ⅰ号义窑青白釉碗。规格高度统一的大宗批量瓷器，见证了十二世纪面向海外市场的外向型窑业规模。',
        credit: 'Yumeto 摄（2025）· CC BY-SA 4.0',
        sourceUrl:
          'https://commons.wikimedia.org/wiki/File:20251011_Bluish-white_glazed_bowls_with_incised_floral_design,_Yi_Kiln_in_the_Maritime_Silk_Road_Museum_of_Guangdong.jpg',
      },
    },
  ],
  'constitutions-rights-and-participation': [
    {
      section: '“安的列斯明珠”的血汗账本',
      paragraph: 1,
      media: {
        id: 'haiti-harbor',
        src: 'images/topic-films/archive/haiti-harbor.webp',
        width: 1280,
        height: 720,
        alt: '十八世纪法属圣多明各法兰西角港湾画作，武装商船泊在满载糖包的港岸前。',
        caption:
          '十八世纪圣多明各法兰西角港口与法国奴隶船画作。全岛源源不断输往欧洲的蔗糖与咖啡，建立在近五十万被奴役非洲人的酷烈劳作之上。',
        credit: '南特历史博物馆藏 · 公有领域',
        sourceUrl:
          'https://commons.wikimedia.org/wiki/File:Vue_du_cap_Fran%C3%A7ais_et_du_Nvr_La_Marie_S%C3%A9raphique_de_Nantes_(cropped).jpg',
      },
    },
    {
      section: '1789到1804：三份文献里的自由与边界',
      paragraph: 1,
      media: {
        id: 'haiti-freedom',
        src: 'images/articles/saint-domingue-title.webp',
        width: 500,
        height: 796,
        alt: '泛黄的题名页印着法文“圣多明各法国殖民地宪法”，下方保留1801年印刷信息。',
        caption:
          '1801年《圣多明各宪法》原印本题名页。正文第三条永久废除奴隶制，题名页却仍印着“法国殖民地”——自治与彻底独立之间的张力尽在这一行标题里。',
        credit: 'Ambre Troizat 扫描 · CC BY-SA 4.0',
        sourceUrl:
          'https://commons.wikimedia.org/wiki/File:Constitution_de_la_colonie_fran%C3%A7aise_de_Saint-Domingue,_8_juillet_1801,_page_de_titre.png',
      },
    },
  ],
  'industry-transport-and-life': [
    {
      section: '印度花布与飞梭：纺与织的百年竞赛',
      paragraph: 0,
      media: {
        id: 'met-447109',
        src: 'images/articles/met-447109.jpg',
        width: 600,
        height: 426,
        alt: '18世纪印度印花棉布残片，布面排布着细密的花木与动物纹样。',
        caption:
          '18世纪印度印花棉布残片。在英国棉纺厂诞生前，印度织工与印染工早已凭借轻薄耐洗的花布风靡欧亚，倒逼英国业者走上机械化仿制之路。',
        credit: '大都会艺术博物馆 · 开放获取（CC0）',
        sourceUrl: 'https://www.metmuseum.org/art/collection/search/447109',
      },
    },
    {
      section: '从飞梭到兰开夏棉荒：一匹棉布的跨洋链条',
      paragraph: 1,
      media: {
        id: 'cotton-wharf',
        src: 'images/topic-films/world/wharf.webp',
        width: 1280,
        height: 720,
        alt: '美国新奥尔良河堤码头堆满如山棉包，江畔停泊着多艘蒸汽货轮。',
        caption:
          '美国新奥尔良河堤边堆积如山的原棉包（约1903年旧影）。兰开夏轰鸣的纱锭与大西洋对岸的棉花码头紧紧咬合，一旦港口封锁，整个工业带立刻停摆。',
        credit: '美国国会图书馆（LCCN 2003679650）· 公有领域',
        sourceUrl:
          'https://commons.wikimedia.org/wiki/File:On_the_levee,_New_Orleans,_La._LCCN2003679650.jpg',
      },
    },
  ],
  'world-wars': [
    {
      section: '天安门火光与上海三罢：街头如何改写外交',
      paragraph: 0,
      media: {
        id: 'may-fourth-march',
        src: 'images/topic-films/archive/shandong-street.webp',
        width: 1280,
        height: 720,
        alt: '1919年5月4日北京街头游行学生手举标语旗帜的真实历史照片。',
        caption:
          '1919年5月4日北京游行学生旧照。巴黎和会将德国山东权益转交日本的消息传回国内，迅速汇成席卷学界、商界与工界的全国拒签浪潮。',
        credit: 'Wikimedia Commons · 公有领域',
        sourceUrl:
          'https://commons.wikimedia.org/wiki/File:Chinese_protestors_march_against_the_Treaty_of_Versailles_(May_4,_1919).jpg',
      },
    },
    {
      section: '华盛顿谈判之后，港口和铁路怎样交接',
      paragraph: 1,
      media: {
        id: 'shandong-engine',
        src: 'images/topic-films/archive/shandong-engine.webp',
        width: 1280,
        height: 720,
        alt: '1922年拍摄的胶济铁路409号蒸汽机车历史照片。',
        caption:
          '1922年胶济铁路机车实景。从1898年德国筑路、1914年日军强占到1922年华盛顿会议有偿赎回，这条近四百公里的钢轨贯穿了半部近代山东外交史。',
        credit: 'Wikimedia Commons · 公有领域',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Shantung_ry_409_(1922).png',
      },
    },
  ],
  'grand-canal': [
    {
      section: '粮在河上，谁靠它谋生',
      paragraph: 2,
      media: {
        id: 'met-41493',
        src: 'images/articles/met-41493.jpg',
        width: 599,
        height: 290,
        alt: '清代徐扬《乾隆南巡图》第六卷局部，带篷长船行于苏州运河水面，两岸商铺与迎驾人群绵延不绝。',
        caption:
          '徐扬《乾隆南巡图》第六卷局部（1770年绘）。画中运河穿苏州城而过，桅樯如林、街市接踵，直观展现了明清漕运催生的江南沿河经济带。',
        credit: '大都会艺术博物馆 · 开放获取（CC0）',
        sourceUrl: 'https://www.metmuseum.org/art/collection/search/41493',
      },
    },
  ],
  'tax-money-markets': [
    {
      section: '把常平仓变成官办银行：青苗法的算盘',
      paragraph: 1,
      media: {
        id: 'song-bronze-cash',
        src: 'images/topic-films/world/bronze-cash.webp',
        width: 1280,
        height: 720,
        alt: '一枚北宋方孔铜钱实物，钱面铸有清晰“崇宁通宝”四字。',
        caption:
          '北宋铜钱实物（徽宗朝崇宁通宝，晚于熙宁变法数十年）。北宋商品货币高度活跃，青苗法与免役法将国家财政进一步推向货币化周转。',
        credit: '大都会艺术博物馆（30.75.475）· 开放获取（CC0）',
        sourceUrl: 'https://www.metmuseum.org/art/collection/search/75816',
      },
    },
    {
      section: '到了收获季，借户要卖多少粮',
      paragraph: 1,
      media: {
        id: 'song-rice-harvest',
        src: 'images/topic-films/world/rice-harvest.webp',
        width: 1280,
        height: 720,
        alt: '元代摹南宋稿《耕获图》局部，农人在稻田中弯腰收割、捆扎新谷。',
        caption:
          '元代承南宋画稿《耕获图》局部。秋收新谷集中上市时往往谷贱伤农，折钱归还青苗本息的农户，不得不在粮价最低谷抛出更多粮食。',
        credit: '大都会艺术博物馆 · 开放获取（CC0）',
        sourceUrl: 'https://www.metmuseum.org/art/collection/search/72769',
      },
    },
  ],
  'chinese-literature-and-performance': [
    {
      section: '青花方瓶与贬谪山河：中国古典文学的地标再造',
      paragraph: 0,
      media: {
        id: 'met-701291',
        src: 'images/articles/met-701291.jpg',
        width: 468,
        height: 624,
        alt: '清康熙青花方瓶，瓶身一面绘峭壁江水与一叶扁舟，其余瓶面楷书《赤壁赋》全文。',
        caption:
          '清康熙年间（1662—1722）青花《赤壁赋》方瓶。六百年后，景德镇窑工把苏轼泛舟江崖的画面与赋文一起烧上瓷器，文学地标彻底走进寻常器物。',
        credit: '大都会艺术博物馆 · 开放获取（CC0）',
        sourceUrl: 'https://www.metmuseum.org/art/collection/search/701291',
      },
    },
  ],
  'observing-sky-measuring-position': [
    {
      section: '太阳照不到的时候，怎样知道几点了',
      paragraph: 2,
      media: {
        id: 'met-444408',
        src: 'images/articles/met-444408.jpg',
        width: 467,
        height: 624,
        alt: '1291年也门黄铜星盘，圆形盘面密布同心刻度与镂空星图构件。',
        caption:
          '1291年也门黄铜星盘。悬环下方的圆盘分了几层，镂空的星图可以绕中心转动，下面的刻线从空隙里露出来。',
        credit: '大都会艺术博物馆 · 开放获取（CC0）',
        sourceUrl: 'https://www.metmuseum.org/art/collection/search/444408',
      },
    },
    {
      section: '一只走得准的表，谁能再造一只',
      paragraph: 2,
      media: {
        id: 'marine-chronometer',
        src: 'images/topic-films/world/marine-clock.webp',
        width: 1280,
        height: 720,
        alt: '法国海军博物馆藏甲板观测表，置放在敞开的防震木盒中。',
        caption:
          '法国海军博物馆的甲板观测表。出舱前先和舱内的航海钟对时，带上甲板就能记下观测的时刻。哈里森的H4另藏于英国格林尼治皇家博物馆。',
        credit: 'Rama 摄（法国海军博物馆）· CC BY-SA 3.0 FR',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Chronometer-MnM_13_NA_2-IMG_6382.JPG',
      },
    },
  ],
  'disease-medicine-public-health': [
    {
      section: '1796到1980：人类根除天花的四道防线',
      paragraph: 2,
      media: {
        id: 'smallpox-doorstep',
        src: 'images/topic-films/world/doorstep.webp',
        width: 1280,
        height: 720,
        alt: '1977年卫生人员站在居民家门口向住户逐户询问天花疑似病例的历史照片。',
        caption:
          '1977年根除天花行动中的逐户查访现场。相比守在医院等病人上门，带着病例照片挨家敲门搜寻并立即“环形接种”，才是最终扼死病毒的关键战术。',
        credit: '美国 CDC 公共卫生影像库（PID 18267）· 公有领域',
        sourceUrl: 'https://wwwn.cdc.gov/phil/Details.aspx?pid=18267',
      },
    },
    {
      section: '最后两年的寂静与1980年的全球认证',
      paragraph: 2,
      media: {
        id: 'smallpox-newspaper',
        src: 'images/topic-films/world/newspaper.webp',
        width: 1280,
        height: 720,
        alt: '1980年三位曾主持根除天花项目的公共卫生专家一同展示宣告天花根除的报纸头版。',
        caption:
          '1980年5月，三位曾先后领衔天花根除计划的美国疾控中心专家举起宣告胜利的报纸。从最后一例自然感染到全球正式签字，人类又耐心搜寻核查了整整两年。',
        credit: '美国 CDC 公共卫生影像库（PID 7079）· 公有领域',
        sourceUrl: 'https://wwwn.cdc.gov/phil/Details.aspx?pid=7079',
      },
    },
  ],
  'west-asian-urban-worlds': [
    {
      section: '乌鲁克：大麦、灌溉与记账催生的文字',
      paragraph: 1,
      media: {
        id: 'met-327384',
        src: 'images/articles/met-327384.jpg',
        width: 468,
        height: 624,
        alt: '约前3100年乌鲁克泥板实物，方寸表面划出网格，格内刻有谷物图符与圆形数目压痕。',
        caption:
          '约公元前3100—前2900年乌鲁克谷物账板（宽仅6.5厘米）。人类最早的成体系文字并非诞生于史诗，而是诞生于大城市清点大麦入库与口粮分发的账房。',
        credit: '大都会艺术博物馆 · 开放获取（CC0）',
        sourceUrl: 'https://www.metmuseum.org/art/collection/search/327384',
      },
    },
    {
      section: '摩亨佐达罗：700口水井、标准砖与沉默的印章',
      paragraph: 1,
      media: {
        id: 'mohenjo-brick',
        src: 'images/topic-films/world/indus-brick.webp',
        width: 1280,
        height: 720,
        alt: '巴基斯坦摩亨佐达罗遗址现存的规整烧砖墙垣与笔直街巷。',
        caption:
          '摩亨佐达罗遗址的烧砖街区。距今四千五百年前，这里的居民已使用尺寸统一的窑烧砖砌筑房屋、水井与连通全城的地下排污暗渠。',
        credit: 'Comrogues 摄（2010）· CC BY 2.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Mohenjo-daro-2010.jpg',
      },
    },
  ],
}
