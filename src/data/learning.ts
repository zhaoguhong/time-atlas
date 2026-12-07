import type { PeriodProfile, Tour } from '../types'
import { periods } from './periods'

// Entry years and event-based learning paths are distinct from file/navigation
// boundaries. Establishment, unification and a representative map are separate ideas.
export const profiles: Record<string, PeriodProfile> = {
  prehistory: {
    focusReason:
      '以约前7000年为入口，比较贾湖、杰里科与海岛聚落；再沿节点观察粟黍、稻作、独木舟和聚落分区。',
    question: '没有文字的共同体，怎样留下可供研究的生活证据？',
    context:
      '没有文字的年代，聚落布局、碳化谷物与生产工具就是最直接的档案。黄河流域驯化粟黍，长江中下游种植水稻，西亚与新几内亚也各自摸索出本土农耕；从半地穴房屋、陶窑到跨湖桥独木舟，不同群落按各自水土摸索出截然不同的生计组合。',
    chronologyNote:
      '前10000年是本版浏览起点，不表示人类历史始于此年。遗址显示近似年代区间；没有可靠的政权轮廓时只显示遗址和地理参照。',
    polities: ['中国多区域聚落', '西亚早期共同体', '东地中海岛屿聚落', '新几内亚高地农业'],
    people: [],
    steps: [
      'gobekli-tepe',
      'jericho-neolithic',
      'shangshan-culture',
      'catalhoyuk',
      'jiahu-settlement',
      'choirokoitia-village',
      'xinglonggou-millet',
      'peiligang-settlement',
      'kuahuqiao-canoe',
      'yangshao-culture',
      'hemudu-rice',
      'kuk-early-farming',
      'banpo-village',
      'dawenkou-burials',
    ],
  },
  'early-civilizations': {
    focusReason:
      '选择约前3000年，对照良渚、屈家岭、两河书写与印度河城市，并从节点跳转到卡拉尔、金字塔、陶寺和石峁。',
    question: '城市、公共工程和精细工艺，怎样呈现早期社会的不同路径？',
    context:
      '城墙、水利、玉器作坊与早期文字相继出现，说明跨村落的大规模动员已成常态。良渚筑起庞大水坝，两河用楔形文字记账，尼罗河修起金字塔，印度河规划排水街区，安第斯山谷兴起卡拉尔城；把绳文聚落与奥克尼石屋并置，更能看出早期复杂社会并非只有单一模板。',
    chronologyNote:
      '约前4000—前2071年只是导航区间，不是各地文明共同的起止日期。跨期遗址在其收录区间内继续显示，前3000年不是所有遗址的始建年。',
    polities: [
      '中国多区域中心聚落',
      '两河城市',
      '古埃及早王朝与古王国',
      '哈拉帕文化城市',
      '日本绳文共同体',
      '奥克尼石屋村落',
      '安第斯苏佩河谷城市',
    ],
    people: [],
    steps: [
      'sannai-maruyama',
      'lingjiatan-jade',
      'niuheliang-ritual',
      'liangzhu-city',
      'uruk-city',
      'uruk-writing',
      'egypt-unification',
      'qujialing-water',
      'dholavira-city',
      'moenjodaro-city',
      'caral-city',
      'skara-brae',
      'djoser-step-pyramid',
      'khufu-pyramid',
      'shijiahe-city',
      'taosi-city',
      'shimao-city',
      'xia-tradition',
    ],
  },
  xia: {
    focusReason: '以约前1800年作为二里头都邑发展阶段的阅读入口，不表示它在这一年突然建成。',
    question: '传世王朝记忆与考古遗址，分别能告诉我们什么？',
    context:
      '《史记》以大禹治水、启继王位勾勒夏代世系；伊洛平原的二里头遗址则挖出宫殿基址、车辙道路与绿松石、青铜作坊。把传世文献与田野考古摆在同一张桌上，既能看见早期王权与手工业如何集中，也能直面二者尚难严丝合缝的年代与地望争议。',
    chronologyNote:
      '约前2070—前1600年是采用的一种常见年代框架。遗址年代用区间表示；当前来源没有可核对的夏代疆域，不以文化分布代替国界。',
    polities: ['夏（传世记载）'],
    people: ['early-yu'],
    steps: ['xia-tradition', 'erlitou-centre', 'shang-begins'],
  },
  shang: {
    focusReason: '以约前1250年武丁时期为入口，结合晚商甲骨与殷墟材料阅读。',
    question: '文字和考古怎样改变我们对早期王朝的认识？',
    context:
      '商朝屡次迁都，盘庚之后以安阳殷墟为晚商王都。龟甲兽骨上的卜辞细数祭祀、出征、田猎与收成，青铜礼器、大墓与铸铜作坊则勾勒出森严的等级与资源调配。文献与实物互证，让商王决策与方国关系第一次有了可逐条核查的记录。',
    chronologyNote:
      '前841年之前许多绝对年代仍有讨论；商的起止年和盘庚、武丁纪年均应结合说明阅读，源地图的采样边界不等于王朝起止。',
    polities: ['商'],
    people: ['early-tang', 'early-wuding'],
    steps: ['shang-begins', 'pan-geng-yin', 'wuding-era', 'muye'],
  },
  'western-zhou': {
    focusReason: '选择前841年共和行政节点，观察王室治理危机与可连续追溯的纪年。',
    question: '周王室怎样把克商后的政治联盟变成长期秩序？',
    context:
      '牧野克商后，周王室把宗亲与功臣分封到齐、鲁、燕、晋等战略要地，靠宗法与礼乐维系政治同盟。青铜器铭文里频繁出现的册命、赏赐与征伐，正是这套贵族网络的日常运作；到厉王奔彘、幽王身死，王畿失守东迁，周天子的号令权随之跌落。',
    chronologyNote:
      '前1046年采用断代工程的常见考定，仍有讨论；前841年起《史记》十二诸侯年表提供连续纪年。',
    polities: ['周', '诸侯封国'],
    people: ['early-wuwang', 'early-zhougong'],
    steps: [
      'muye',
      'zhougong-east',
      'gonghe',
      'xuan-restoration',
      'western-zhou-falls',
      'zhou-east',
    ],
  },
  spring: {
    focusReason: '选择前651年葵丘会盟，观察齐国霸业与诸侯联盟。',
    question: '王室影响衰退后，诸侯如何建立新的秩序？',
    context:
      '齐、晋、楚、秦与吴越轮番角力，大国霸主借会盟、联姻与征伐重组列国格局。各国内部也在悄悄变样：鲁国按亩收税，郑国铸刑鼎公布成文法，孔子开私学招收平民弟子。外有霸业更迭，内有礼制松动，春秋的变局同时发生在盟坛与乡里之间。',
    chronologyNote:
      '导航采用前770—前476年。春秋起讫有不同分法，不能把前475年视为各地同时进入全新制度的瞬间。',
    polities: ['周王室', '齐', '晋', '楚', '秦', '吴', '越'],
    people: ['early-qihuan', 'early-guanzhong', 'early-jinwen', 'confucius', 'early-goujian'],
    steps: [
      'zhou-east',
      'qihuan-guanzhong',
      'kuiqiu',
      'chengpu',
      'bi-battle',
      'lu-land-tax',
      'zheng-law',
      'wu-enters-ying',
      'kongzi-teaching',
      'yue-defeats-wu',
    ],
  },
  warring: {
    focusReason: '选择前350年，观察诸国竞争与改革展开后的格局，便于接着理解秦的崛起。',
    question: '秦如何从诸侯竞争中取得优势？',
    context:
      '列国争霸从车战礼仪变成倾国血战，各国纷纷变法清查户籍、按军功授爵、直接征税征兵。与此同时，儒、墨、道、法诸家游走列国辩论治道。秦国凭商鞅变法、巴蜀粮仓与多代苦战逐步压倒东方六国，但通往统一的每一步都伴随着惨烈消耗。',
    chronologyNote:
      '“战国”是历史分期，不是一个王朝。前475年是这一导航分期的起点，学习路线从已收录的三家分晋节点展开。',
    polities: ['秦', '楚', '齐', '赵', '魏', '韩', '燕'],
    people: ['shangyang', 'sunbin', 'zhaowuling', 'baiqi', 'yingzheng'],
    steps: ['three-jin', 'shangyang', 'guiling', 'hufu', 'changping', 'qin-unifies'],
  },
  qin: {
    focusReason: '选择前210年，在统一之后观察帝国格局，同时接近皇位继承与起义的转折点。',
    question: '统一的制度为什么很快遇到危机？',
    context:
      '灭六国后，秦廷把郡县制、驰道、小篆、半两钱与度量衡强力推向全国，试图用同一套官僚机器管住风俗迥异的各地。北击匈奴、南征百越加上阿房宫与骊山陵的持续征发，很快透支了民间承受力；始皇病逝沙丘后的宫廷政变，直接点燃了陈胜吴广的揭竿反秦。',
    chronologyNote:
      '路线从前221年统一六国开始。时期起止用于导航；末年事件跨越起义、战争与政权更替。',
    polities: ['秦朝'],
    people: ['yingzheng', 'lisi', 'chensheng', 'xiangyu'],
    steps: ['qin-unifies', 'qin-south', 'books', 'qin-death', 'dazexiang', 'julu'],
  },
  han: {
    focusReason: '选择前100年，观察汉武帝时期的帝国与向西交流；这一年不代表汉代疆域的最大范围。',
    question: '统一帝国如何整合内部并连接外部世界？',
    context:
      '汉初在郡县与同姓王国之间小心求稳，经七国之乱削藩后，汉武帝借盐铁官营、察举制与北击匈奴强化中央财权与军力。张骞凿空西域、河西设郡，把长安与中亚绿洲商路连成一线。其后王莽改制、光武中兴直至黄巾起义与军阀混战，两汉四百年历经多次剧烈洗牌。',
    chronologyNote:
      '前206年是本版楚汉阶段的导航起点，前202年是刘邦称帝节点。西汉与东汉不是一段毫无中断的统治。',
    polities: ['汉朝', '新朝', '匈奴', '西域诸政权'],
    people: ['liubang', 'hanwudi', 'zhangqian', 'wangmang', 'liuxiu', 'caocao'],
    steps: [
      'hongmen',
      'han-founded',
      'seven-states',
      'zhangqian',
      'western-regions',
      'xin-founded',
      'eastern-han',
      'yellow-turbans',
      'chibi',
      'wei-founded',
    ],
  },
  three: {
    focusReason: '选择230年，魏、蜀、吴的政治名分已形成，适合观察三个政权并立的典型格局。',
    question: '三个政权如何形成，又怎样走向统一？',
    context:
      '曹魏坐拥中原人口与粮草，蜀汉依托秦岭与益州天险，孙吴则凭长江水军固守江东。三方在荆州、汉中与淮南反复拉锯，外交合纵与屯田备战交替上演。司马氏在高平陵政变中夺取曹魏大权，最终先灭蜀、再代魏建晋、最后顺江平吴。',
    chronologyNote:
      '220年建魏、221年刘备称帝、229年孙权称帝是不同节点。汉末的前史另见“三国，从群雄到归一”专题。',
    polities: ['曹魏', '蜀汉', '吴'],
    people: ['caopi', 'liubei', 'sunquan', 'zhugeliang', 'simayi', 'simayan'],
    steps: [
      'wei-founded',
      'shu-founded',
      'yiling',
      'wu-emperor',
      'gaoping',
      'shu-falls',
      'jin-founded',
      'jin-unifies',
    ],
  },
  jin: {
    focusReason: '选择383年，配合淝水之战观察南北并立；这一时期并不存在统一的“盛世”标签。',
    question: '短暂统一之后，为什么又出现长期分立？',
    context:
      '八王之乱掏空西晋主力，永嘉之乱后洛阳沦陷，北方陷入十六国混战。司马睿南渡建康，依靠王、谢等南迁士族与江南大族勉强撑起东晋，大批移民同时把北方耕作与文化带入长江流域。前秦统一北方后南征，却在淝水一战溃败，南北分立就此定型。',
    chronologyNote:
      '本版导航从281年开始，路线从280年统一节点读起。317年的东晋建立与北方十六国历史相互交织。',
    polities: ['西晋', '东晋', '前秦', '北方诸政权'],
    people: ['simayan', 'fujian', 'xiean'],
    steps: ['jin-unifies', 'eight-princes', 'yongjia', 'eastern-jin', 'feishui', 'liu-song'],
  },
  'north-south': {
    focusReason: '选择500年，观察北魏迁都改革之后与南方政权并立的格局。',
    question: '南北竞争如何推动制度与文化变化？',
    context:
      '北方鲜卑政权借均田制、府兵制与孝文帝迁都洛阳整合胡汉人群，南方宋、齐、梁、陈则在门阀与寒门武将的博弈中频频换代。战乱并未阻断思想与技艺流通：云冈、龙门石窟相继开凿，佛教译经与山水诗文大兴。百年间摸索出的军政框架，后来直接被隋朝接手。',
    chronologyNote:
      '这是多个政权并立的历史时期。420年刘宋建立早于本版421年的导航起点；路线也包含向隋统一的过渡。',
    polities: ['北魏', '东魏', '西魏', '北齐', '北周', '南朝诸政权'],
    people: ['xiaowen', 'yangjian'],
    steps: ['liu-song', 'north-wei', 'xiaowen', 'wei-divides', 'sui-founded', 'sui-unifies'],
  },
  sui: {
    focusReason: '选择605年，以运河建设为线索观察统一之后的区域整合。',
    question: '统一与大规模动员为何带来不同后果？',
    context:
      '隋朝承接北周府兵与关陇贵族底子，渡江灭陈后迅速推行大索貌阅清查户籍，确立三省六部与科举雏形。大运河将江南粮仓与洛阳、涿郡打通，但紧接着的三征高句丽与无休止徭役压垮了民力，关陇集团内部分裂与各地起义很快让短命帝国崩盘。',
    chronologyNote: '581年建隋与589年灭陈统一是两个节点，不能合并为同一个“王朝开始”。',
    polities: ['隋朝'],
    people: ['yangjian', 'yangguang'],
    steps: ['sui-founded', 'sui-unifies', 'canal', 'tang-founded'],
  },
  tang: {
    focusReason: '选择750年，便于观察安史之乱前的格局，并与755年之后的变化对照。',
    question: '开放的帝国如何转变为新的地方格局？',
    context:
      '盛唐的长安聚集着粟特商队、胡汉将领与各国使僧，科举制与租庸调支撑起庞大的帝国运转。随着边防军镇坐大，安史之乱彻底打断了旧格局：河北藩镇半独立，两税法取代租庸调，经济重心加速南移；战火之外，雕版印经、茶俗与坊市商业反倒在中晚唐愈发活跃。',
    chronologyNote:
      '618年是建唐节点；690年的武周与安史之乱等转折须分别理解。750年是代表年份，不是对整段唐代的评价。',
    polities: ['唐朝', '吐蕃', '突厥与西域诸政权'],
    people: ['liyuan', 'lishimin', 'xuanzang', 'wuzetian', 'lilongji', 'dufu'],
    steps: [
      'tang-founded',
      'xuanwu',
      'xuanzang',
      'wu-zhou',
      'talas',
      'an-lushan',
      'an-shi-ends',
      'diamond-sutra',
      'tang-ends',
    ],
  },
  five: {
    focusReason: '选择950年，观察北方朝代与南方多个政权并存的阶段。',
    question: '长期分立中，区域社会怎样继续发展？',
    context:
      '黄河流域五十余年间先后换了梁、唐、晋、汉、周五个短命王朝，骄兵悍将动辄拥立新君；江南与巴蜀的吴越、南唐、后蜀等国却凭水运、茶丝贸易与海塘水利维持了相对安稳，冯道主持官刻《九经》也落在此时。后周世宗柴荣整军经武、拓地淮南，为赵匡胤建宋备好了班底。',
    chronologyNote:
      '907—959年是导航分期。以唐亡、刻印九经、燕云十六州与后周改革连接前后，观察政治更替中延续的文化、边防和区域经营。',
    polities: ['五代诸朝', '吴越', '南唐', '后蜀', '南汉等'],
    people: ['zhaokuangyin'],
    steps: [
      'tang-ends',
      'nine-classics-printing',
      'yanyun',
      'gaoping-954',
      'later-zhou-reforms',
      'later-zhou-huainan',
      'later-zhou-north',
      'song-founded',
    ],
  },
  song: {
    focusReason: '选择1140年，以南宋与金的竞争为入口；宋、辽、西夏、金的存续区间并不相同。',
    question: '多国并立与经济文化发展如何同时发生？',
    context:
      '两宋三百年从未独霸东亚，而是先后与辽、西夏、金、蒙古在战火、岁币与榷场贸易间周旋。庞大军费逼出王安石变法与持久党争，民间却在坊市解禁、交子流通与雕版活字印刷中走出繁华市民社会。靖康之变后宋室南渡临安，直到蒙古铁骑南下崖山才彻底落幕。',
    chronologyNote:
      '这是宋与周边政权的合并导航分期。1127年的转折、1271年定国号元与1279年宋亡分别标注，不互相替代。',
    polities: ['北宋', '南宋', '辽', '金', '西夏', '蒙古'],
    people: ['zhaokuangyin', 'bisheng', 'wanganshi', 'yuefei', 'genghis', 'kublai'],
    steps: [
      'song-founded',
      'chanyuan',
      'movable-type',
      'wanganshi',
      'jingkang',
      'yancheng',
      'mongol',
      'yuan-name',
      'yashan',
    ],
  },
  yuan: {
    focusReason: '选择1294年，观察统一后的元代格局，并联系大都与交通建设。',
    question: '欧亚联系怎样影响统治和城市？',
    context:
      '横跨欧亚的蒙古驿站网络延伸进元朝腹地，大都的百万人口全靠海运、通惠河漕运与行省调拨供养。色目商旅、波斯天文历算与各族工匠在帝国境内往来，但族群分等、钞法滥发与黄河治水失序不断激化矛盾，最终在红巾军起义中土崩瓦解。',
    chronologyNote:
      '1271年定国号元，1279年宋亡。本版元的导航区间从1279年开始；从建立节点学习会先进入宋末的地图年份。',
    polities: ['元朝', '蒙古诸汗国'],
    people: ['kublai', 'guoshoujing'],
    steps: ['yuan-name', 'yashan', 'tonghui', 'ming-founded'],
  },
  ming: {
    focusReason: '选择1421年，以迁都北京为入口，连接政治中心、交通与海洋活动。',
    question: '政治中心与海洋联系如何重塑秩序？',
    context:
      '朱元璋以黄册、鱼鳞图册与卫所制把人口固定在土地和军籍上，永乐迁都北京则把帝国命脉系于大运河与九边防线，同时七派郑和船队巡航西洋。嘉靖、万历年间，美洲与日本白银经东南海商大量涌入，催生了一条鞭法与江南市镇繁荣，但小冰期灾荒、党争与关外后金崛起最终把明廷拖入绝境。',
    chronologyNote:
      '1368年建明、1421年迁都与1644年北京政权更替是不同节点。南明等延续政权也需要单独观察。',
    polities: ['明朝', '后金', '周边诸政权'],
    people: ['zhuyuanzhang', 'zhudi', 'zhenghe', 'zhangjuzheng', 'nurhaci'],
    steps: [
      'ming-founded',
      'zhenghe',
      'beijing-capital',
      'tumu',
      'single-whip',
      'later-jin',
      'qing-enters',
    ],
  },
  qing: {
    focusReason:
      '选择1750年，观察18世纪中叶的格局，并与19世纪的战争和变革对照；不把它标为疆域最大年份。',
    question: '区域治理与全球变化如何相互影响？',
    context:
      '清朝以内地省制、关外八旗、蒙古盟旗与西藏、新疆因俗而治拼合起空前辽阔的疆域，康乾年间人口突破三亿，人地矛盾也随之紧绷。19世纪鸦片战争、太平天国与甲午惨败接连击穿旧财政与八旗绿营防线，洋务、戊戌变法与清末新政均未能挽救危局，武昌起义终结了两千年帝制。',
    chronologyNote:
      '1616年后金建立与1644年入关分别标注。这里的路线从前身后金起步；1644年只是本版清的导航起点。',
    polities: ['清朝', '周边诸政权'],
    people: ['nurhaci', 'kangxi', 'qianlong', 'linzexu', 'lihongzhang', 'sunyatsen', 'puyi'],
    steps: [
      'later-jin',
      'qing-enters',
      'taiwan',
      'nerchinsk',
      'canton',
      'humen',
      'opium-war',
      'nanjing-treaty',
      'sino-japanese',
      'wuchang',
      'abdication',
    ],
  },
  'early-modern-china': {
    focusReason: '选择1945年，从抗战胜利与台湾光复读到战后接收和新中国成立。',
    question: '抗战胜利后，中国怎样展开接收和重建？',
    context:
      '全民族抗战把中国战场与反法西斯同盟的战后秩序绑在一起。1945年日本投降后，中国相继接收台湾、澎湖与南海诸岛。随后的国共内战改写了全国政局，1949年中华人民共和国在北京宣告成立，全国范围的接管与重建随即铺开。',
    chronologyNote: '地图提供年末地点参照。战时宣言、受降仪式、建国和各地交接的日期见各条史事。',
    polities: [],
    people: [],
    steps: [
      'modern-may-fourth',
      'modern-northeast-flag-replacement',
      'modern-manchukuo-puppet-regime',
      'modern-lugou-bridge-incident',
      'modern-china-war',
      'modern-cairo-declaration',
      'modern-potsdam-proclamation',
      'modern-japanese-surrender-instrument',
      'modern-nanjing-surrender-1945',
      'modern-chongqing-talks-agreement',
      'exp-em-taiwan-retrocession',
      'modern-south-china-sea-reception',
      'modern-beiping-peaceful-liberation',
      'modern-first-cppcc',
      'modern-prc-founded',
      'modern-hainan-reunification',
      'modern-changdu-1950',
    ],
  },
}

export const periodCourses: Tour[] = periods.map((period) => ({
  id: `period-${period.id}`,
  name: `${period.name} · 从开篇读起`,
  subtitle: '按历史节点逐步阅读',
  description: profiles[period.id].question,
  color: period.color,
  icon: 'swords',
  steps: profiles[period.id].steps,
}))
