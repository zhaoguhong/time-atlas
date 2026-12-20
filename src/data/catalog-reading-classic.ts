import type { Source } from '../types'
import { bookUrl } from './sources'

/** Individually authored short biographies; source revisions remain attached to each record. */
export const catalogClassicReading: Record<
  string,
  { summary: string; biography: string; courtesy?: string; sources: Source[] }
> = {
  q837295: {
    summary: '汉文帝皇后、汉初宫廷政治人物。',
    biography:
      '窦氏由宫人进入代王刘恒家中，刘恒即位后立为皇后，景帝、武帝时期又以太后、太皇太后身份影响宫廷。她尊崇黄老之学，对经学取向和朝廷用人有所干预，体现汉初皇室长辈与外戚关系在政治中的作用。',
    sources: [
      {
        title: 'Wikidata · 窦太后 (Q837295)',
        url: 'https://www.wikidata.org/w/index.php?title=Q837295&oldid=2337585232',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 孝文竇皇后',
        url: 'https://zh.wikipedia.org/wiki/孝文竇皇后',
      },
    ],
  },
  q1185798: {
    summary: '西汉政论家，主张加强边防与削弱诸侯。',
    biography:
      '晁错在文帝、景帝时期讨论农业、边防和财政，希望将国家资源组织得更有效率。他主张削弱诸侯王国，七国之乱爆发后被景帝处死，叛军却未因此退兵。其遭遇显示中央集权改革与朝廷政治责任之间的冲突。',
    sources: [
      {
        title: 'Wikidata · 晁错 (Q1185798)',
        url: 'https://www.wikidata.org/w/index.php?title=Q1185798&oldid=2520028864',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 晁错',
        url: 'https://zh.wikipedia.org/wiki/晁错',
      },
    ],
  },
  q7224: {
    summary: '西汉皇帝，平定七国之乱并继续恢复生产。',
    biography:
      '汉景帝刘启继承文帝的统治，减轻部分赋役与刑罚，又面对诸侯王国强大的问题。削藩引起七国之乱，朝廷镇压后进一步限制诸侯，中央控制得到增强。后世将文、景时期合称文景之治，其间仍有战争与宫廷继承斗争。',
    sources: [
      {
        title: 'Wikidata · 汉景帝 (Q7224)',
        url: 'https://www.wikidata.org/w/index.php?title=Q7224&oldid=2516629712',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 汉景帝',
        url: 'https://zh.wikipedia.org/wiki/汉景帝',
      },
    ],
  },
  q706443: {
    summary: '西汉边将，以长期对匈奴作战著称。',
    biography:
      '李广在西汉北方边防长期任职，经历多次对匈奴战争，以善射和治军得到传记称誉。他的战事也有失败与被俘，晚年随军出征因失道受追责而自杀。史书与诗歌不断书写其才名和遭遇，使他成为边将功业与失意的代表人物。',
    sources: [
      {
        title: 'Wikidata · 李广 (Q706443)',
        url: 'https://www.wikidata.org/w/index.php?title=Q706443&oldid=2489241021',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 李广',
        url: 'https://zh.wikipedia.org/wiki/李广',
      },
    ],
  },
  q559740: {
    summary: '西汉辞赋家，以铺陈宫廷与山水的赋作著名。',
    biography:
      '司马相如以《子虚赋》《上林赋》等进入汉武帝视野，作品用宏阔铺陈描写诸侯、帝王的游猎与物产，又包含对奢侈的劝谏。他也参与西南事务，与卓文君的经历形成后世著名文学叙事，辞赋创作则与汉廷文化和政治需求紧密相连。',
    sources: [
      {
        title: 'Wikidata · 司马相如 (Q559740)',
        url: 'https://www.wikidata.org/w/index.php?title=Q559740&oldid=2550703265',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 司馬相如',
        url: 'https://zh.wikipedia.org/wiki/司馬相如',
      },
    ],
  },
  q197425: {
    summary: '西汉将领，主张以屯田和持久经营稳定边地。',
    biography:
      '赵充国长期参与边防，晚年处理羌人战事时，重视调查各部关系、粮食供给和道路条件。他提出屯田以减少远途转运，用较长期的驻守与分化争取局势稳定。其上奏保存了军事判断如何与财政、农业和地方交涉结合的实例。',
    sources: [
      {
        title: 'Wikidata · 赵充国 (Q197425)',
        url: 'https://www.wikidata.org/w/index.php?title=Q197425&oldid=2542623912',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 赵充国',
        url: 'https://zh.wikipedia.org/wiki/赵充国',
      },
    ],
  },
  q7227: {
    summary: '幼年即位的西汉皇帝，统治中有辅政与政策调整。',
    biography:
      '汉昭帝刘弗陵在武帝去世后幼年即位，由霍光等辅政。朝廷面对长期战争留下的财政与社会压力，盐铁会议讨论国家经营和民生负担，宫廷又发生辅政集团间的斗争。其在位时间较短，政策和权力运作须结合大臣辅政理解。',
    sources: [
      {
        title: 'Wikidata · 汉昭帝 (Q7227)',
        url: 'https://www.wikidata.org/w/index.php?title=Q7227&oldid=2546695691',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 汉昭帝',
        url: 'https://zh.wikipedia.org/wiki/汉昭帝',
      },
    ],
  },
  q7230: {
    summary: '西汉皇帝，重视官吏治理并经营边疆关系。',
    biography:
      '汉宣帝刘询早年经历巫蛊之祸后的民间生活，后来被迎立为帝。霍光去世后逐步掌握实权，重视官吏考核与地方治理，汉朝在西域及匈奴关系上取得新的进展。政治整顿与对霍氏的清算并行，宽政和强力控制共同构成其统治。',
    sources: [
      {
        title: 'Wikidata · 汉宣帝 (Q7230)',
        url: 'https://www.wikidata.org/w/index.php?title=Q7230&oldid=2515826402',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 汉宣帝',
        url: 'https://zh.wikipedia.org/wiki/汉宣帝',
      },
    ],
  },
  q7232: {
    summary: '西汉皇帝，统治中经学与宫廷官僚关系发生变化。',
    biography:
      '汉元帝刘奭即位后重用儒学官员，讨论减省负担与制度调整，朝廷内部却不断出现用人和权力冲突。王昭君出塞和亲发生在其时期。经学主张、宦官近臣与外戚关系交织，使政策的实际运作有别于单纯的仁政理想。',
    sources: [
      {
        title: 'Wikidata · 汉元帝 (Q7232)',
        url: 'https://www.wikidata.org/w/index.php?title=Q7232&oldid=2515826409',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 汉元帝',
        url: 'https://zh.wikipedia.org/wiki/汉元帝',
      },
    ],
  },
  q7234: {
    summary: '西汉皇帝，在位时外戚王氏势力扩大。',
    biography:
      '汉成帝刘骜统治期间，朝廷持续面对土地、财政和地方治理问题，王氏外戚通过官职与宫廷关系取得强大影响。皇位继承又受后妃与近臣关系牵动。成帝一朝的资源和权力积累，成为西汉晚期政局变化的重要背景。',
    sources: [
      {
        title: 'Wikidata · 汉成帝 (Q7234)',
        url: 'https://www.wikidata.org/w/index.php?title=Q7234&oldid=2515826413',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 汉成帝',
        url: 'https://zh.wikipedia.org/wiki/汉成帝',
      },
    ],
  },
  q701037: {
    summary: '西汉宫廷女子，出塞与呼韩邪单于成婚。',
    biography:
      '王昭君在汉元帝时期出塞，与呼韩邪单于成婚，进入汉与匈奴关系调整的政治婚姻。她的生活连接了宫廷安排、草原继承习俗与两方交往。后世诗歌、戏曲不断改写其离乡经历，留下大量文学形象，具体心情和传奇细节则不能直接作为生平事实。',
    sources: [
      {
        title: 'Wikidata · 王昭君 (Q701037)',
        url: 'https://www.wikidata.org/w/index.php?title=Q701037&oldid=2538311211',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 王昭君',
        url: 'https://zh.wikipedia.org/wiki/王昭君',
      },
    ],
  },
  q7237: {
    summary: '西汉末年皇帝，面对外戚与近臣之间的权力竞争。',
    biography:
      '汉哀帝刘欣继位后，尝试调整成帝时期的宫廷势力，外戚、官僚与近臣围绕名号和职任持续争夺。社会矛盾与制度讨论并未得到稳定解决。他去世时没有后嗣，王氏再度掌权，为王莽此后的上升创造了条件。',
    sources: [
      {
        title: 'Wikidata · 汉哀帝 (Q7237)',
        url: 'https://www.wikidata.org/w/index.php?title=Q7237&oldid=2515826426',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 汉哀帝',
        url: 'https://zh.wikipedia.org/wiki/汉哀帝',
      },
    ],
  },
  q953191: {
    summary: '东汉初将领，参与统一与南方战争。',
    biography:
      '马援在新末与东汉建立时期选择归附刘秀，后来参与西北和南方战事。他的军政经历涉及地方联盟、交通与补给，也给被征服地区居民带来战争影响。晚年出征病亡后又遭追责，后世伏波将军的纪念与朝廷中的曲折处境相互交织。',
    sources: [
      {
        title: 'Wikidata · 马援 (Q953191)',
        url: 'https://www.wikidata.org/w/index.php?title=Q953191&oldid=2520032984',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 马援',
        url: 'https://zh.wikipedia.org/wiki/马援',
      },
    ],
  },
  q222797: {
    summary: '汉末刘备部将，长期经营荆州战线。',
    biography:
      '关羽随刘备参与汉末战争，曾暂入曹操麾下，后来返回刘备集团，长期承担荆州方向的军务。襄樊战争中一度取得优势，孙吴夺取后方后局势逆转，他被俘并被杀。身后宗教与文学纪念不断发展，形成远超真实军事生涯的文化影响。',
    sources: [
      {
        title: 'Wikidata · 关羽 (Q222797)',
        url: 'https://www.wikidata.org/w/index.php?title=Q222797&oldid=2553359730',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 关羽',
        url: 'https://zh.wikipedia.org/wiki/关羽',
      },
    ],
  },
  q701330: {
    summary: '西汉将领，参与对匈奴战争并统领大军。',
    biography:
      '卫青从宫廷相关身份进入军职，在汉武帝对匈奴战争中多次统军，参与河南地、漠南与漠北等方向行动。战役依靠马匹、粮食和军队组织，扩大汉朝控制也伴随巨大消耗。他与皇室的亲属关系、用人与统军经历，共同影响其政治地位。',
    sources: [
      {
        title: 'Wikidata · 卫青 (Q701330)',
        url: 'https://www.wikidata.org/w/index.php?title=Q701330&oldid=2515878621',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 卫青',
        url: 'https://zh.wikipedia.org/wiki/卫青',
      },
    ],
  },
  q298039: {
    summary: '汉高祖皇后，汉初实际掌权者。',
    biography:
      '吕雉经历秦末与楚汉战争，刘邦称帝后为皇后，惠帝时期及其后掌握重要政治权力。她依靠宫廷与吕氏亲属安排人事，也延续汉初恢复秩序的治理。其去世后，功臣集团清除诸吕并迎立文帝，显示外戚、宗室与大臣之间尚未稳定的权力关系。',
    sources: [
      {
        title: 'Wikidata · 吕雉 (Q298039)',
        url: 'https://www.wikidata.org/w/index.php?title=Q298039&oldid=2517674917',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 吕雉',
        url: 'https://zh.wikipedia.org/wiki/吕雉',
      },
    ],
  },
  q3274896: {
    summary: '秦末汉初将领，经营梁地并协助刘邦作战。',
    biography:
      '彭越在秦末起兵，在楚汉战争中利用梁地与交通线袭击项羽后方，成为刘邦联合的重要力量。汉建立后封梁王，后来遭朝廷追究并被杀。地方军队对建国的贡献与皇帝对异姓诸侯的控制，在其生平中发生尖锐冲突。',
    sources: [
      {
        title: 'Wikidata · 彭越 (Q3274896)',
        url: 'https://www.wikidata.org/w/index.php?title=Q3274896&oldid=2518511821',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 彭越',
        url: 'https://zh.wikipedia.org/wiki/彭越',
      },
    ],
  },
  q847703: {
    summary: '西汉财政官员，参与盐铁与国家经营政策。',
    biography:
      '桑弘羊在汉武帝时期参与财政组织，推动盐铁、均输和平准等措施，希望以国家经营和物资调配支持战争与朝廷开支。盐铁会议中，这些政策受到关于民生和官府干预的批评。其生涯将财政技术、战争需求与政治争论连接在一起，后又卷入宫廷斗争而被杀。',
    sources: [
      {
        title: 'Wikidata · 桑弘羊 (Q847703)',
        url: 'https://www.wikidata.org/w/index.php?title=Q847703&oldid=2526813696',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 桑弘羊',
        url: 'https://zh.wikipedia.org/wiki/桑弘羊',
      },
    ],
  },
  q1069973: {
    summary: '秦末汉初军事人物，先后参与项羽与刘邦集团。',
    biography:
      '英布在秦末战争中崛起，项羽分封后为九江王，后来转而支持刘邦，汉初封淮南王。其他异姓诸侯接连被清除后，他与朝廷关系恶化并起兵，失败后被杀。战争联盟转为皇朝统治时，独立军权的归属改变了他的命运。',
    sources: [
      {
        title: 'Wikidata · 英布 (Q1069973)',
        url: 'https://www.wikidata.org/w/index.php?title=Q1069973&oldid=2543124552',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 英布',
        url: 'https://zh.wikipedia.org/wiki/英布',
      },
    ],
  },
  q319329: {
    summary: '东汉思想家，以《论衡》批评迷信与空泛传说。',
    biography:
      '王充在《论衡》中讨论自然、知识与社会，强调比较证据，质疑灾异、神怪和流行说法。他将经书与圣贤言论也置于辨析之中，反对仅凭权威接受结论。其论证仍带有汉代自然观念，价值在于持续追问传闻为何可信、解释能否成立。',
    sources: [
      {
        title: 'Wikidata · 王充 (Q319329)',
        url: 'https://www.wikidata.org/w/index.php?title=Q319329&oldid=2519784189',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 王充',
        url: 'https://zh.wikipedia.org/wiki/王充',
      },
    ],
  },
  q197649: {
    summary: '东汉经学家，综合不同经学传统作注。',
    biography:
      '郑玄广泛学习经书及相关制度，吸收不同师承，通过注释处理文字、礼制和经义问题。他的工作使原本分立的解释在比较中形成体系，对后世经学影响深远。汉末动乱和征召改变其生活，讲学与著述则维系了学术传授。',
    sources: [
      {
        title: 'Wikidata · 郑玄 (Q197649)',
        url: 'https://www.wikidata.org/w/index.php?title=Q197649&oldid=2516772316',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 郑玄',
        url: 'https://zh.wikipedia.org/wiki/郑玄',
      },
    ],
  },
  q559700: {
    courtesy: '文和',
    summary: '先后辅佐张绣、曹操的谋士，入魏后任太尉。',
    biography:
      '袁绍和曹操相争，张绣兵少，又和曹操结过仇。贾诩却劝张绣归附曹操。他判断，袁绍兵多，未必看重这支援军。曹操兵少，反倒更愿意接纳旧敌，借此取信于人。张绣听从了他的建议。贾诩此后参与曹操的军务。官渡相持，曹军缺粮，贾诩劝曹操及时决断。许攸来投，提出袭击袁军粮屯，贾诩和荀攸都赞成出兵。',
    sources: [
      {
        title: '《三国志》卷10 · 贾诩传',
        url: bookUrl('三國志', '10'),
        note: '贾诩传载劝张绣归曹、官渡问计及入魏任职。支持袭粮屯见同卷荀攸传。',
      },
      { title: '《三国志》卷1 · 武帝纪（建安五年）', url: bookUrl('三國志', '1') },
      {
        title: 'Wikidata · 贾诩 (Q559700)',
        url: 'https://www.wikidata.org/w/index.php?title=Q559700&oldid=2432734383',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 贾诩',
        url: 'https://zh.wikipedia.org/wiki/贾诩',
      },
    ],
  },
  q334101: {
    summary: '东汉末年将领，孙氏江东势力的前辈人物。',
    biography:
      '孙坚在镇压叛乱与地方军务中成长，讨董卓时率军作战，曾进入洛阳。他与袁术等势力存在合作和依附关系，后来攻刘表时战死。孙策、孙权继承其旧部和政治联系，再逐步经营江东，孙吴基础由多代军事活动形成。',
    sources: [
      {
        title: 'Wikidata · 孙坚 (Q334101)',
        url: 'https://www.wikidata.org/w/index.php?title=Q334101&oldid=2515861708',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 孙坚',
        url: 'https://zh.wikipedia.org/wiki/孙坚',
      },
    ],
  },
  q450370: {
    summary: '东汉末地方军阀，曾在淮南称帝。',
    biography:
      '袁术出身名门，在汉末依靠军队与地方资源控制淮南等地，与其他势力反复结盟争夺。称帝使其政治关系进一步孤立，征敛和战争又削弱地方支持，最终兵败衰亡。家族名望、地理资源与皇帝名号之间，并未形成能够持续运转的统治。',
    sources: [
      {
        title: 'Wikidata · 袁术 (Q450370)',
        url: 'https://www.wikidata.org/w/index.php?title=Q450370&oldid=2521284481',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 袁术',
        url: 'https://zh.wikipedia.org/wiki/袁术',
      },
    ],
  },
  q1325053: {
    courtesy: '公达',
    summary: '曹操的军师，参与白马解围与官渡截粮的谋划。',
    biography:
      '荀攸是荀彧的同族晚辈。曹操任他为军师，出征时常同他商议军情。建安五年，袁绍围攻白马，荀攸建议先在延津佯作渡河，调开一部分袁军，再急行救援。两军转到官渡相持后，他推荐徐晃截击袁军粮车。后来袁绍的谋士许攸来投，提出袭击淳于琼的粮屯。荀攸和贾诩都支持这个建议，曹操亲自出击，荀攸留下守营。',
    sources: [
      {
        title: '《三国志》卷10 · 荀攸传',
        url: bookUrl('三國志', '10'),
        note: '荀攸传开篇及建安五年白马、官渡两段。延津分兵之计详见卷1武帝纪。',
      },
      { title: '《三国志》卷1 · 武帝纪（建安五年）', url: bookUrl('三國志', '1') },
      {
        title: 'Wikidata · 荀攸 (Q1325053)',
        url: 'https://www.wikidata.org/w/index.php?title=Q1325053&oldid=2474788214',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 荀攸',
        url: 'https://zh.wikipedia.org/wiki/荀攸',
      },
    ],
  },
  q317846: {
    summary: '东汉末年军事人物，在多方联盟间争夺立足地。',
    biography:
      '吕布先后依附丁原、董卓，参与杀董卓后又在关东转移，与刘备、袁术、曹操等发生合作和冲突。他的骑兵与个人武力形成声名，政治互信、粮食和部属关系却难以稳定。下邳被围后兵败被杀，其生涯反映汉末军事力量流动与联盟脆弱的局面。',
    sources: [
      {
        title: 'Wikidata · 吕布 (Q317846)',
        url: 'https://www.wikidata.org/w/index.php?title=Q317846&oldid=2515860425',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 吕布',
        url: 'https://zh.wikipedia.org/wiki/吕布',
      },
    ],
  },
  q1275315: {
    courtesy: '文若',
    summary: '汉末主持朝廷政务的尚书令，曾劝曹操迎奉献帝。',
    biography:
      '汉献帝辗转回到洛阳，曹操手下有人担心迎驾会招来新的敌手。荀彧认为，天子正需要援助，此时迎奉有助于争取各地支持。朝廷迁到许后，荀彧任侍中，代理尚书令。曹操领兵在外，常与他商议大事。官渡相持时，曹操写信说想退回许县，荀彧劝他守住阵地。后来有人提议曹操进爵国公，荀彧表示反对，两人由此生隙。',
    sources: [
      {
        title: '《三国志》卷10 · 荀彧传',
        url: bookUrl('三國志', '10'),
        note: '荀彧传建安元年迎帝、五年议退、十七年进爵之议。',
      },
      { title: '《三国志》卷1 · 武帝纪（建安五年）', url: bookUrl('三國志', '1') },
      {
        title: 'Wikidata · 荀彧 (Q1275315)',
        url: 'https://www.wikidata.org/w/index.php?title=Q1275315&oldid=2374224642',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 荀彧',
        url: 'https://zh.wikipedia.org/wiki/荀彧',
      },
    ],
  },
  q197183: {
    summary: '刘备部将，参与汉末战争与蜀汉建立。',
    biography:
      '张飞长期追随刘备，在荆州、益州与汉中等方向承担军事任务，曾以作战和勇力获得声名。军队内部的纪律与对部属的严酷，又成为传记中的重要问题。刘备准备东征孙吴时，他被部下杀害，个人威势与部属关系的失衡改变了其结局。',
    sources: [
      {
        title: 'Wikidata · 张飞 (Q197183)',
        url: 'https://www.wikidata.org/w/index.php?title=Q197183&oldid=2520156703',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 张飞',
        url: 'https://zh.wikipedia.org/wiki/张飞',
      },
    ],
  },
  q1207750: {
    summary: '曹操谋士，参与北方扩张时期的军事判断。',
    biography:
      '郭嘉在曹操集团中讨论对手、联盟和行动时机，参与攻吕布、对袁氏及北征等时期的筹划。传记强调他能判断敌方组织的弱点，具体战争则仍依靠统帅、军队与资源。郭嘉早逝，曹操的悼念又强化了其后世谋士形象。',
    sources: [
      {
        title: 'Wikidata · 郭嘉 (Q1207750)',
        url: 'https://www.wikidata.org/w/index.php?title=Q1207750&oldid=2515898993',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 郭嘉',
        url: 'https://zh.wikipedia.org/wiki/郭嘉',
      },
    ],
  },
  q380598: {
    summary: '汉末江东军事领袖，为孙吴建立地方基础。',
    biography:
      '孙策利用父亲孙坚留下的军队关系，在袁术支持下起步，随后独立经营江东，攻取城邑并吸纳地方人员。军事征服与地方合作同时进行，也引起旧势力反抗。他遇刺去世后，孙权继承事业，将短期扩张转向更长期的统治。',
    sources: [
      {
        title: 'Wikidata · 孙策 (Q380598)',
        url: 'https://www.wikidata.org/w/index.php?title=Q380598&oldid=2515864327',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 孙策',
        url: 'https://zh.wikipedia.org/wiki/孙策',
      },
    ],
  },
  q298052: {
    summary: '汉末女诗人蔡琰，经历战乱与离散。',
    biography:
      '蔡琰字文姬，是蔡邕之女，汉末战乱中流落匈奴，后来由曹操赎回。归汉意味着与当地子女分离，传统上归于她的诗作由此将战争、亲情与个人命运联系起来。部分作品归属与生平细节仍有讨论，传记和诗歌各自保存了不同层次的记忆。',
    sources: [
      {
        title: 'Wikidata · 蔡文姬 (Q298052)',
        url: 'https://www.wikidata.org/w/index.php?title=Q298052&oldid=2535682693',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 蔡文姬',
        url: 'https://zh.wikipedia.org/wiki/蔡文姬',
      },
    ],
  },
  q702166: {
    summary: '西晋将领与经学家，参与灭吴并注释《左传》。',
    biography:
      '杜预在魏晋官僚体系中任职，经营荆州军政，为晋灭吴战争作准备，重视水利、军需和进攻路线。他也长期研究《左传》，以注释梳理史事、历法与制度。军政实践与经学著述并存，使其影响同时进入统一战争史和经典解释传统。',
    sources: [
      {
        title: 'Wikidata · 杜预 (Q702166)',
        url: 'https://www.wikidata.org/w/index.php?title=Q702166&oldid=2516113931',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 杜预',
        url: 'https://zh.wikipedia.org/wiki/杜预',
      },
    ],
  },
  q706887: {
    summary: '魏晋官员与地图学人物。',
    biography:
      '裴秀在曹魏至西晋任职，参与制度与地理整理，以《禹贡地域图》等工作著称。传统记载将制图六体归于他，讨论比例、方向、距离和地形等关系，试图使图与实际空间更有规律地对应。其地图原作已不存，认识主要依靠传记和后世文献。',
    sources: [
      {
        title: 'Wikidata · 裴秀 (Q706887)',
        url: 'https://www.wikidata.org/w/index.php?title=Q706887&oldid=2516213979',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 裴秀',
        url: 'https://zh.wikipedia.org/wiki/裴秀',
      },
    ],
  },
  q1282657: {
    summary: '西晋文学家，以《三都赋》著名。',
    biography:
      '左思长期搜集材料写作《三都赋》，描写蜀、吴、魏三地的物产、城市与风俗，将地域知识纳入辞赋。他的《咏史》诗又借古人抒写门第与才能之间的不平。文学声望与仕途限制相互映照，体现西晋士人面对社会等级时的处境。',
    sources: [
      {
        title: 'Wikidata · 左思 (Q1282657)',
        url: 'https://www.wikidata.org/w/index.php?title=Q1282657&oldid=2516019630',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 左思',
        url: 'https://zh.wikipedia.org/wiki/左思',
      },
    ],
  },
  q712318: {
    summary: '晋惠帝皇后，西晋宫廷权力斗争的重要人物。',
    biography:
      '贾南风在晋惠帝时期依靠宫廷、亲属和大臣合作取得权力，参与清除杨氏辅政集团，后来又卷入太子废立。宫廷政变不断引入诸王与军队，最终她也在政变中被杀。个人权力斗争与宗室军事化相互推动，成为八王之乱的重要背景。',
    sources: [
      {
        title: 'Wikidata · 贾南风 (Q712318)',
        url: 'https://www.wikidata.org/w/index.php?title=Q712318&oldid=2544158766',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 賈南風',
        url: 'https://zh.wikipedia.org/wiki/賈南風',
      },
    ],
  },
  q2326363: {
    summary: '西晋文学家，经历孙吴覆亡与入晋仕宦。',
    biography:
      '陆机出身吴郡陆氏，孙吴灭亡后与弟陆云入洛，文学才华使其进入西晋士人网络。《文赋》讨论构思、语言与文体，是重要文学理论作品。后来卷入诸王军事争夺，战败后被杀，南方士族入晋与中央政治危机共同塑造其生平。',
    sources: [
      {
        title: 'Wikidata · 陆机 (Q2326363)',
        url: 'https://www.wikidata.org/w/index.php?title=Q2326363&oldid=2516021037',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 陆机',
        url: 'https://zh.wikipedia.org/wiki/陆机',
      },
    ],
  },
  q6150539: {
    summary: '西晋文学家，常与兄陆机并称二陆。',
    biography:
      '陆云出身吴郡陆氏，孙吴灭亡后进入西晋官场，与兄陆机共同建立文学声誉。他的书信保存文章讨论和士人交往，仕途又使他卷入宗王政治。最后在八王之乱中被杀，文学活动与乱世官员的政治风险紧密交织。',
    sources: [
      {
        title: 'Wikidata · 陆云 (Q6150539)',
        url: 'https://www.wikidata.org/w/index.php?title=Q6150539&oldid=2515947488',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 陆云',
        url: 'https://zh.wikipedia.org/wiki/陆云',
      },
    ],
  },
  q3278132: {
    summary: '东晋将领，组织北伐并经营黄河以南地区。',
    biography:
      '祖逖在西晋崩溃后渡江，取得东晋支持北上，依靠流民、地方武装与农业恢复逐步扩大控制。他的军事行动也重视与地方势力协调，北伐受朝廷资源和内部政治限制。其去世后，所经营地区难以保持，显示前线成果对持续组织的依赖。',
    sources: [
      {
        title: 'Wikidata · 祖逖 (Q3278132)',
        url: 'https://www.wikidata.org/w/index.php?title=Q3278132&oldid=2515929993',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 祖逖',
        url: 'https://zh.wikipedia.org/wiki/祖逖',
      },
    ],
  },
  q857067: {
    summary: '西晋政治军事人物与诗人，长期经营并州。',
    biography:
      '刘琨在西晋末年担任并州职任，在人口流离和北方战争中维持据点，依靠地方与鲜卑等力量合作。他的诗歌表达忧患、责任和失意。联盟关系后来破裂，刘琨遭杀害，北方经营与个人抱负都受到乱世资源和政治关系的限制。',
    sources: [
      {
        title: 'Wikidata · 刘琨 (Q857067)',
        url: 'https://www.wikidata.org/w/index.php?title=Q857067&oldid=2550671658',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 刘琨',
        url: 'https://zh.wikipedia.org/wiki/刘琨',
      },
    ],
  },
  q1196190: {
    summary: '后赵建立者，从战乱流民中崛起的军事领袖。',
    biography:
      '石勒在西晋末年的战争中由被掠卖的处境进入武装集团，逐渐组织军队并控制北方地区，建立后赵。他吸纳不同族群与士人处理行政，统治仍依靠强大军权和征发。其经历反映西晋秩序崩溃后人口流动、军事组织与新政权形成的关系。',
    sources: [
      {
        title: 'Wikidata · 石勒 (Q1196190)',
        url: 'https://www.wikidata.org/w/index.php?title=Q1196190&oldid=2551659775',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 石勒',
        url: 'https://zh.wikipedia.org/wiki/石勒',
      },
    ],
  },
  q7392: {
    summary: '东晋建立者，以建康为中心重建晋室。',
    biography:
      '司马睿在西晋末年前往江南，依靠王导等南渡士族与当地力量逐步建立统治，后来即帝位，史称晋元帝。皇室名义需要门阀与军队支持，地方实力也限制君权。东晋的成立由此既延续晋室，又形成新的江南政治格局。',
    sources: [
      {
        title: 'Wikidata · 司马睿 (Q7392)',
        url: 'https://www.wikidata.org/w/index.php?title=Q7392&oldid=2521278017',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 晉元帝',
        url: 'https://zh.wikipedia.org/wiki/晉元帝',
      },
    ],
  },
  q3274914: {
    summary: '东晋政治人物，参与协调南渡士族与江南力量。',
    biography:
      '王导辅佐司马睿在江南建立政治基础，利用士族声望与交往网络，协调皇室、北来官员及地方社会。王敦军事势力又使家族与皇权的关系发生危机。他的政务强调维持合作，在强大门阀与皇帝之间寻找能够继续运转的平衡。',
    sources: [
      {
        title: 'Wikidata · 王导 (Q3274914)',
        url: 'https://www.wikidata.org/w/index.php?title=Q3274914&oldid=2515929862',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 王導',
        url: 'https://zh.wikipedia.org/wiki/王導',
      },
    ],
  },
  q765572: {
    summary: '两晋文学家、训诂学者，兼以方术见称。',
    biography:
      '郭璞为《尔雅》《方言》《山海经》等作注，结合词义、物产和传闻整理古代知识，也以游仙诗等文学作品著称。史传又保存占筮与方术叙事，体现当时知识世界的多种层次。后来卷入王敦政治危机并被杀，学术生涯与乱世权力相交。',
    sources: [
      {
        title: 'Wikidata · 郭璞 (Q765572)',
        url: 'https://www.wikidata.org/w/index.php?title=Q765572&oldid=2516024484',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 郭璞',
        url: 'https://zh.wikipedia.org/wiki/郭璞',
      },
    ],
  },
  q553678: {
    summary: '东晋道教与医药著述人物，《抱朴子》作者。',
    biography:
      '葛洪在《抱朴子》中讨论神仙、炼丹、修养及社会政治，试图为不同知识建立论证。他也整理医药与急救经验，著述连接道教实践和日常救治。炼丹理想与技术观察并存，古代药方和自然认识须放在当时条件中理解。',
    sources: [
      {
        title: 'Wikidata · 葛洪 (Q553678)',
        url: 'https://www.wikidata.org/w/index.php?title=Q553678&oldid=2520032427',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 葛洪',
        url: 'https://zh.wikipedia.org/wiki/葛洪',
      },
    ],
  },
  q2496512: {
    summary: '东晋将领与权臣，多次北伐并控制朝政。',
    biography:
      '桓温经营荆州军政，灭成汉后声望上升，又多次北伐，希望扩大控制与政治地位。军事成果受补给、地方势力和战局限制，枋头失败后更转向朝廷权力运作。他废立皇帝却未最终代晋，家族军权此后仍影响东晋政治。',
    sources: [
      {
        title: 'Wikidata · 桓温 (Q2496512)',
        url: 'https://www.wikidata.org/w/index.php?title=Q2496512&oldid=2533296496',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 桓温',
        url: 'https://zh.wikipedia.org/wiki/桓温',
      },
    ],
  },
  q1285752: {
    summary: '东晋将领，组织北府兵并参与淝水之战。',
    biography:
      '谢玄在东晋招募、训练北方流民等组成的军队，形成北府兵的重要基础。前秦南下时，他与谢石、刘牢之等共同迎敌，在淝水取得关键胜利。前线军队的训练、指挥与朝廷协调相互配合，使这场胜利超出个人勇略的范围。',
    sources: [
      {
        title: 'Wikidata · 谢玄 (Q1285752)',
        url: 'https://www.wikidata.org/w/index.php?title=Q1285752&oldid=2523963607',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 谢玄',
        url: 'https://zh.wikipedia.org/wiki/谢玄',
      },
    ],
  },
  q559425: {
    summary: '东晋书法家，王羲之之子。',
    biography:
      '王献之在家学与士族交游环境中学习书法，又发展自己的笔势和章法，与王羲之并称二王。他的行草强调连贯与变化，作品通过摹本、刻帖和收藏不断传播。今存面貌含有后人复制与鉴赏的层次，书法声誉也在长期学习传统中形成。',
    sources: [
      {
        title: 'Wikidata · 王献之 (Q559425)',
        url: 'https://www.wikidata.org/w/index.php?title=Q559425&oldid=2516109028',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 王献之',
        url: 'https://zh.wikipedia.org/wiki/王献之',
      },
    ],
  },
  q335293: {
    summary: '佛经翻译家，在长安组织重要译经活动。',
    biography:
      '鸠摩罗什出身龟兹，经历中亚佛教学习与政权战争，后来到长安主持译经。他与僧众共同处理义理、术语和汉文表达，所译经典对汉传佛教影响深远。译场既依赖学术讨论，也依赖统治者提供组织与资源。',
    sources: [
      {
        title: 'Wikidata · 鸠摩罗什 (Q335293)',
        url: 'https://www.wikidata.org/w/index.php?title=Q335293&oldid=2523052545',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 鸠摩罗什',
        url: 'https://zh.wikipedia.org/wiki/鸠摩罗什',
      },
    ],
  },
  q49699: {
    summary: '南朝宋建立者，凭东晋末军事功业掌握权力。',
    biography:
      '刘裕在东晋末年军队中上升，击败桓玄，又征讨其他势力并组织北伐，逐步控制朝廷。420年代晋建宋，以建康为政治中心。军功、地方资源与皇帝名义的转换，构成南朝新政权建立的过程，北方成果却未能全部长期保持。',
    sources: [
      {
        title: 'Wikidata · 刘裕 (Q49699)',
        url: 'https://www.wikidata.org/w/index.php?title=Q49699&oldid=2540855767',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 刘裕',
        url: 'https://zh.wikipedia.org/wiki/刘裕',
      },
    ],
  },
  q704558: {
    summary: '南朝文学理论家，《文心雕龙》作者。',
    biography:
      '刘勰在《文心雕龙》中系统讨论文章的来源、文体、构思和批评，把经典传统与写作实践联系起来。他关注语言形式，也关注情感、时代和作家才能。著作通过细密比较建立文学理论，对后世理解文章如何形成产生长期影响。',
    sources: [
      {
        title: 'Wikidata · 刘勰 (Q704558)',
        url: 'https://www.wikidata.org/w/index.php?title=Q704558&oldid=2516023935',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 刘勰',
        url: 'https://zh.wikipedia.org/wiki/刘勰',
      },
    ],
  },
  q627442: {
    summary: '南朝诗人，山水诗的重要作者。',
    biography:
      '谢灵运出身东晋士族，在南朝宋的政治环境中经历任官与失意，常通过旅行和山水描写表达感受。他的诗细写地形、景色与游览过程，使山水成为独立而复杂的文学对象。政治冲突最终导致其被杀，家世地位与新朝秩序的矛盾贯穿生平。',
    sources: [
      {
        title: 'Wikidata · 谢灵运 (Q627442)',
        url: 'https://www.wikidata.org/w/index.php?title=Q627442&oldid=2553368386',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 谢灵运',
        url: 'https://zh.wikipedia.org/wiki/谢灵运',
      },
    ],
  },
  q1194963: {
    summary: '北魏太武帝，统一北方主要地区。',
    biography:
      '拓跋焘依靠骑兵、地方合作与连续战争，先后击败北方竞争政权，439年完成北方主要地区的统一。他同时处理柔然威胁和行政整合，统治中发生严厉宗教压制与政治清洗。军事扩张及其社会代价，构成北魏国家形成的重要阶段。',
    sources: [
      {
        title: 'Wikidata · 拓跋焘 (Q1194963)',
        url: 'https://www.wikidata.org/w/index.php?title=Q1194963&oldid=2544525686',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 魏太武帝',
        url: 'https://zh.wikipedia.org/wiki/魏太武帝',
      },
    ],
  },
  q2032035: {
    summary: '南朝诗人，以乐府与边塞、寒士题材著称。',
    biography:
      '鲍照在南朝宋任职，诗歌重视节奏与情感，借乐府写征战、离别和社会地位带来的困境。他对寒士处境的表达与门阀社会相联系，语言和句式又影响后世七言诗发展。后来卷入宗王战争并遇害，文学声名与乱世经历相交。',
    sources: [
      {
        title: 'Wikidata · 鲍照 (Q2032035)',
        url: 'https://www.wikidata.org/w/index.php?title=Q2032035&oldid=2516031610',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 鮑照',
        url: 'https://zh.wikipedia.org/wiki/鮑照',
      },
    ],
  },
  q3276928: {
    summary: '北魏太后，参与制度改革与宫廷治理。',
    biography:
      '冯太后在北魏宫廷变动后掌握重要权力，支持整顿官僚、户籍和土地等制度，为孝文帝时期改革留下基础。她依靠宫廷与官员合作强化朝廷控制，也以严厉手段处理反对力量。其政治作用贯穿两代皇帝，改变了北魏的治理结构。',
    sources: [
      {
        title: 'Wikidata · 冯太后 (Q3276928)',
        url: 'https://www.wikidata.org/w/index.php?title=Q3276928&oldid=2508006292',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 文成文明皇后',
        url: 'https://zh.wikipedia.org/wiki/文成文明皇后',
      },
    ],
  },
  q31765: {
    summary: '南朝思想家，以《神灭论》参与形神争论。',
    biography:
      '范缜在《神灭论》中讨论精神与身体的关系，主张形体与精神不可分离，反对人死后精神独存的说法。他与佛教信仰支持者的论争涉及哲学、宗教及国家资源。其思想表达依托当时的概念与政治环境，成为南朝重要的知识争议。',
    sources: [
      {
        title: 'Wikidata · 范缜 (Q31765)',
        url: 'https://www.wikidata.org/w/index.php?title=Q31765&oldid=2549722030',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 范缜',
        url: 'https://zh.wikipedia.org/wiki/范缜',
      },
    ],
  },
  q736726: {
    summary: '南朝梁建立者，长期推动佛教与文化活动。',
    biography:
      '梁武帝萧衍在南齐末年的战争中取得权力，建立梁朝，以建康为中心治理江南。其统治支持文学与佛教，也面对财政、宗室和边防问题。侯景来归后叛乱，建康陷落，武帝死于困局，长期积累的政治矛盾由军事危机集中爆发。',
    sources: [
      {
        title: 'Wikidata · 梁武帝 (Q736726)',
        url: 'https://www.wikidata.org/w/index.php?title=Q736726&oldid=2550860876',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 萧衍',
        url: 'https://zh.wikipedia.org/wiki/萧衍',
      },
    ],
  },
  q6133576: {
    summary: '南齐诗人，永明诗风的重要作者。',
    biography:
      '谢朓出身士族，在南齐宫廷与地方任职，诗歌细写山水、都城和个人感受，重视声律与清新的语言。他的创作连接永明文学和后来唐诗的发展。宫廷权力变化使其遭到诬陷并被杀，短暂生涯留下深远的诗歌影响。',
    sources: [
      {
        title: 'Wikidata · 谢朓 (Q6133576)',
        url: 'https://www.wikidata.org/w/index.php?title=Q6133576&oldid=2520323445',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 謝朓',
        url: 'https://zh.wikipedia.org/wiki/謝朓',
      },
    ],
  },
  q6353207: {
    summary: '南朝文学批评家，《诗品》作者。',
    biography:
      '钟嵘在《诗品》中评论汉魏以来的五言诗人，以不同品第比较风格、师承和得失，强调诗歌感情与语言的力量。其判断带有个人审美，也保存了许多早期诗人的传播线索。作品使诗人之间的关系成为可以系统讨论的文学问题。',
    sources: [
      {
        title: 'Wikidata · 钟嵘 (Q6353207)',
        url: 'https://www.wikidata.org/w/index.php?title=Q6353207&oldid=2516032349',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 鍾嶸',
        url: 'https://zh.wikipedia.org/wiki/鍾嶸',
      },
    ],
  },
  q718249: {
    summary: '东魏实际掌权者，建立高氏军政基础。',
    biography:
      '高欢在北魏末年军队与地方竞争中崛起，控制河北等地区，北魏分裂后拥立东魏皇帝并掌握军政。他依靠军事集团与士人合作，长期与宇文泰经营的西魏交战。其后代最终建立北齐，延续了这套地方资源与军事组织。',
    sources: [
      {
        title: 'Wikidata · 高欢 (Q718249)',
        url: 'https://www.wikidata.org/w/index.php?title=Q718249&oldid=2515880272',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 高欢',
        url: 'https://zh.wikipedia.org/wiki/高欢',
      },
    ],
  },
  q1039198: {
    summary: '梁朝昭明太子，《文选》编纂的重要人物。',
    biography:
      '萧统是梁武帝太子，组织文士活动并参与《文选》编纂，以选篇保存诗赋文章的范例。选本将不同文体与作家纳入可学习、比较的体系，对后世文学教育影响很大。他早年去世，未能继位，文化活动则通过选本持续传播。',
    sources: [
      {
        title: 'Wikidata · 萧统 (Q1039198)',
        url: 'https://www.wikidata.org/w/index.php?title=Q1039198&oldid=2499166289',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 萧统',
        url: 'https://zh.wikipedia.org/wiki/萧统',
      },
    ],
  },
  q718217: {
    summary: '南朝陈建立者，从梁末战争中取得权力。',
    biography:
      '陈霸先在梁末平定侯景等战争中建立地位，随后与其他军事集团竞争，最终建立陈朝。新政权依靠江南人口、农业和军队维持统治，控制范围比部分前代南朝缩小。建国与稳定地方的任务相接，使军事联盟逐步转为皇朝组织。',
    sources: [
      {
        title: 'Wikidata · 陈霸先 (Q718217)',
        url: 'https://www.wikidata.org/w/index.php?title=Q718217&oldid=2522080811',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 陈霸先',
        url: 'https://zh.wikipedia.org/wiki/陈霸先',
      },
    ],
  },
  q1071587: {
    summary: '西魏实际掌权者，组织关中军政与制度调整。',
    biography:
      '宇文泰在北魏分裂后控制关中，拥立西魏皇帝，与资源较强的东魏长期竞争。他联合不同军事与地方集团，调整军队、官僚和土地组织。其后代建立北周，部分制度与人员又进入隋朝，个人经营留下了跨政权的政治基础。',
    sources: [
      {
        title: 'Wikidata · 宇文泰 (Q1071587)',
        url: 'https://www.wikidata.org/w/index.php?title=Q1071587&oldid=2495961024',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 宇文泰',
        url: 'https://zh.wikipedia.org/wiki/宇文泰',
      },
    ],
  },
  q832427: {
    summary: '南北朝文学家，晚年羁留北方。',
    biography:
      '庾信早年在梁朝宫廷从事文学，出使西魏期间遇梁朝覆亡，此后长期留在北方任职。他的诗赋将精巧文辞与故国、离乱之感结合，《哀江南赋》尤能呈现这一转变。个人漂泊使南北文学和政治经历交汇，影响后来的诗赋表达。',
    sources: [
      {
        title: 'Wikidata · 庾信 (Q832427)',
        url: 'https://www.wikidata.org/w/index.php?title=Q832427&oldid=2516033059',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 庾信',
        url: 'https://zh.wikipedia.org/wiki/庾信',
      },
    ],
  },
  q1327591: {
    summary: '北周皇帝，灭北齐并加强国家资源控制。',
    biography:
      '北周武帝宇文邕逐步摆脱权臣控制，整顿军政，限制佛道并将相关人口和资源纳入国家组织。577年灭北齐，统一北方主要地区。连续战争与制度调整为隋统一留下条件，也给宗教群体和居民带来巨大变化。',
    sources: [
      {
        title: 'Wikidata · 北周武帝 (Q1327591)',
        url: 'https://www.wikidata.org/w/index.php?title=Q1327591&oldid=2543920690',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 周武帝',
        url: 'https://zh.wikipedia.org/wiki/周武帝',
      },
    ],
  },
  q718206: {
    summary: '南朝陈末代皇帝，统治终于隋军南下。',
    biography:
      '陈后主陈叔宝即位后延续建康宫廷生活，文学活动与朝廷人事相联系，政权同时面对北方统一后的军事压力。隋军多路渡江，589年攻陷建康，陈朝结束。宫廷奢侈是后世常见评价，国家实力、军政组织和防务条件同样影响覆亡。',
    sources: [
      {
        title: 'Wikidata · 陈后主 (Q718206)',
        url: 'https://www.wikidata.org/w/index.php?title=Q718206&oldid=2516543923',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 陈后主',
        url: 'https://zh.wikipedia.org/wiki/陈后主',
      },
    ],
  },
  q7196: {
    summary: '秦末皇帝胡亥，继位后面对急剧扩大的反抗。',
    biography:
      '胡亥在秦始皇去世后的继承变动中即位，依靠赵高等控制宫廷，清除宗室与大臣。沉重征发、地方反抗与反秦战争迅速扩大，朝廷信息和军事协调又遭破坏。他最终被赵高逼死，秦的皇权组织已陷入难以维持的危机。',
    sources: [
      {
        title: 'Wikidata · 秦二世 (Q7196)',
        url: 'https://www.wikidata.org/w/index.php?title=Q7196&oldid=2515826345',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 秦二世',
        url: 'https://zh.wikipedia.org/wiki/秦二世',
      },
    ],
  },
  q706634: {
    summary: '秦末起义领袖，与陈胜共同起兵。',
    biography:
      '吴广与陈胜在戍卒队伍中组织反抗，起义后承担率军向西进攻的任务。围攻荥阳期间，队伍内部对作战和指挥发生冲突，他被部将所杀。早期动员的迅速扩张，并未带来稳定的军事协调，成为起义政权面临的重要困难。',
    sources: [
      {
        title: 'Wikidata · 吴广 (Q706634)',
        url: 'https://www.wikidata.org/w/index.php?title=Q706634&oldid=2498222412',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 吴广',
        url: 'https://zh.wikipedia.org/wiki/吴广',
      },
    ],
  },
  q7203: {
    summary: '秦末君主，在秦廷崩溃时短暂掌权。',
    biography:
      '子婴在胡亥死后被赵高推立，随后设计诛杀赵高，试图重整宫廷。此时关外战局已急剧恶化，刘邦入关后，他在轵道投降，秦朝统治结束。后来项羽进入关中，子婴被杀，其短暂掌权发生在军事失败与朝廷失序的夹缝中。',
    sources: [
      {
        title: 'Wikidata · 子婴 (Q7203)',
        url: 'https://www.wikidata.org/w/index.php?title=Q7203&oldid=2550930403',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 子婴',
        url: 'https://zh.wikipedia.org/wiki/子婴',
      },
    ],
  },
  q706855: {
    summary: '秦国将领，参与兼并赵、燕、楚等国。',
    biography:
      '王翦在秦王政时期率领大军参与统一战争，重视兵力准备与长期消耗，攻楚尤其依靠充足军队和资源。他与秦廷之间的信任需要不断维持，传记借其求田宅等叙事展示统帅面对君权的谨慎。其子王贲也继续承担兼并任务。',
    sources: [
      {
        title: 'Wikidata · 王翦 (Q706855)',
        url: 'https://www.wikidata.org/w/index.php?title=Q706855&oldid=2515879020',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 王翦',
        url: 'https://zh.wikipedia.org/wiki/王翦',
      },
    ],
  },
  q10417152: {
    summary: '秦国将领，参与兼并魏、燕、齐等国。',
    biography:
      '王贲是王翦之子，在秦统一战争中多次统军，攻取魏都大梁，并参与燕、齐方向的最后进攻。不同战线需要利用地形、交通与对手内部处境，胜利建立在秦长期资源组织上。统一后的具体个人经历记载较少，其主要事迹集中在兼并战争。',
    sources: [
      {
        title: 'Wikidata · 王贲 (Q10417152)',
        url: 'https://www.wikidata.org/w/index.php?title=Q10417152&oldid=2507299564',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 王賁',
        url: 'https://zh.wikipedia.org/wiki/王賁',
      },
    ],
  },
  q1336683: {
    summary: '秦末将领，镇压反秦军后转入诸侯竞争。',
    biography:
      '章邯在秦末组织军队反击起义力量，曾取得重要胜利，后来在巨鹿一带遭遇项羽。朝廷猜疑与前线压力使其投降，秦亡后又受封雍王，参与关中争夺。刘邦回师后将其击败，个人命运随秦帝国崩溃和新联盟重组不断改变。',
    sources: [
      {
        title: 'Wikidata · 章邯 (Q1336683)',
        url: 'https://www.wikidata.org/w/index.php?title=Q1336683&oldid=2516492874',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 章邯',
        url: 'https://zh.wikipedia.org/wiki/章邯',
      },
    ],
  },
  q197436: {
    summary: '秦末宫廷权臣，介入继承与中枢控制。',
    biography:
      '赵高在秦始皇宫廷任职，始皇死后与李斯等参与改变继承安排，扶立胡亥。此后他逐步排除李斯并控制朝政，宫廷追责与信息阻隔加重秦末危机。胡亥被杀后，他又推立子婴，最终被子婴诛杀，权势建立在不稳定的近臣政治之上。',
    sources: [
      {
        title: 'Wikidata · 赵高 (Q197436)',
        url: 'https://www.wikidata.org/w/index.php?title=Q197436&oldid=2538215362',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 赵高',
        url: 'https://zh.wikipedia.org/wiki/赵高',
      },
    ],
  },
  q740867: {
    summary: '蜀汉官员与外交人物，参与维持政务和联盟。',
    biography:
      '费祎在蜀汉出使孙吴，参与外交与朝廷事务，诸葛亮去世后逐步进入主要决策层。他重视维持国力和政务，限制过度用兵，与蒋琬、姜维等的角色有所不同。其遇刺去世改变了朝廷协调格局，后续军事活动在新的条件下展开。',
    sources: [
      {
        title: 'Wikidata · 费祎 (Q740867)',
        url: 'https://www.wikidata.org/w/index.php?title=Q740867&oldid=2515881257',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 費禕',
        url: 'https://zh.wikipedia.org/wiki/費禕',
      },
    ],
  },
  q197481: {
    summary: '刘备部将，参与汉末战争与蜀汉经营。',
    biography:
      '赵云长期追随刘备，承担战斗、护卫和军政任务，传记保存长坂等危机中的行动。其生平与刘备从荆州转向益州的过程相连。后世小说显著扩展了个人武勇故事，真实履历则还涉及军队组织、纪律与朝廷用人。',
    sources: [
      {
        title: 'Wikidata · 赵云 (Q197481)',
        url: 'https://www.wikidata.org/w/index.php?title=Q197481&oldid=2550861268',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 赵云',
        url: 'https://zh.wikipedia.org/wiki/赵云',
      },
    ],
  },
  q378547: {
    summary: '刘备将领，在汉中战争中建立重要战功。',
    biography:
      '黄忠原在荆州军政环境中任职，后来归入刘备集团，随军进入益州并参与汉中战争。定军山作战中，他率部进击，夏侯渊战死，成为汉中战局的转折之一。后世老将形象广为流传，实际生平记载则主要集中在这些军事阶段。',
    sources: [
      {
        title: 'Wikidata · 黄忠 (Q378547)',
        url: 'https://www.wikidata.org/w/index.php?title=Q378547&oldid=2550041131',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 黄忠',
        url: 'https://zh.wikipedia.org/wiki/黄忠',
      },
    ],
  },
  q559744: {
    summary: '孙权重要顾问，推动孙刘合作与荆州交涉。',
    biography:
      '鲁肃在孙权集团中讨论江东发展与长江战略，曹操南下时支持抵抗，并与刘备建立联系，推动赤壁联盟。此后荆州利益不断引发争议，他又承担协商与防务。其作用在于把地区资源、共同威胁和政治合作联系起来。',
    sources: [
      {
        title: 'Wikidata · 鲁肃 (Q559744)',
        url: 'https://www.wikidata.org/w/index.php?title=Q559744&oldid=2516358584',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 鲁肃',
        url: 'https://zh.wikipedia.org/wiki/鲁肃',
      },
    ],
  },
  q736665: {
    summary: '刘备谋士，参与取益州和汉中战争。',
    biography:
      '法正原在刘璋麾下任职，后来转而支持刘备入蜀，参与益州政权重组。他又为汉中方向的作战提供谋划，受到刘备信任。个人恩怨与地方政治影响其处事，军事功业与权力使用并存，早逝后未能继续参与蜀汉建立后的治理。',
    sources: [
      {
        title: 'Wikidata · 法正 (Q736665)',
        url: 'https://www.wikidata.org/w/index.php?title=Q736665&oldid=2550335837',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 法正',
        url: 'https://zh.wikipedia.org/wiki/法正',
      },
    ],
  },
  q468743: {
    summary: '汉末西北将领，后来归入刘备集团。',
    biography:
      '马超在关中与西北军事集团中成长，曾联合其他力量对抗曹操，战败后失去原有基础。后来经汉中进入刘备集团，成为蜀汉将领。其家族、地方武装和羌胡关系构成早期资源，连续战争与归附则不断改变他的政治地位。',
    sources: [
      {
        title: 'Wikidata · 马超 (Q468743)',
        url: 'https://www.wikidata.org/w/index.php?title=Q468743&oldid=2515868835',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 马超',
        url: 'https://zh.wikipedia.org/wiki/马超',
      },
    ],
  },
  q470080: {
    summary: '孙吴将领，参与长江防务与夺取荆州。',
    biography:
      '吕蒙从军伍中成长，学习政务与战略，逐渐承担孙吴重要指挥职任。他判断关羽北攻时的后方条件，组织进取荆州，改变吴蜀力量关系。军事行动也包含接收城邑和稳定居民的安排，夺地的直接成果随后又引出新的联盟与战争问题。',
    sources: [
      {
        title: 'Wikidata · 吕蒙 (Q470080)',
        url: 'https://www.wikidata.org/w/index.php?title=Q470080&oldid=2515868974',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 吕蒙',
        url: 'https://zh.wikipedia.org/wiki/吕蒙',
      },
    ],
  },
  q381904: {
    summary: '刘备谋士，参与进入益州后的军事谋划。',
    biography:
      '庞统早年在荆州士人网络中活动，后来受到刘备重用，协助讨论益州的进取与控制。军事行动中，他与刘备一方逐步转向攻取刘璋，围攻雒城时战死。生涯短暂，具体作用主要保存在入蜀谋划中，后世小说又赋予其更丰富的传奇情节。',
    sources: [
      {
        title: 'Wikidata · 庞统 (Q381904)',
        url: 'https://www.wikidata.org/w/index.php?title=Q381904&oldid=2515864510',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 庞统',
        url: 'https://zh.wikipedia.org/wiki/庞统',
      },
    ],
  },
  q698890: {
    summary: '曹魏宗室诗人，作品兼有抱负与失意。',
    biography:
      '曹植是曹操之子，早年文学才华受到重视，也卷入继承竞争。曹丕即位后，他的政治空间受到限制，封地与待遇多次变化。诗赋在华美语言中表达友情、志向和忧惧，《洛神赋》等又发展了富有想象的文学世界。',
    sources: [
      {
        title: 'Wikidata · 曹植 (Q698890)',
        url: 'https://www.wikidata.org/w/index.php?title=Q698890&oldid=2515878330',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 曹植',
        url: 'https://zh.wikipedia.org/wiki/曹植',
      },
    ],
  },
  q954093: {
    summary: '蜀汉重臣，诸葛亮之后主持重要政务。',
    biography:
      '蒋琬长期参与蜀汉行政，诸葛亮去世后接续组织军政，重视地方秩序、人员协调与国力维持。他也讨论新的进攻方向，计划受到地理与朝廷判断限制。相比传奇战事，其作用更多体现在让资源有限的国家继续运转。',
    sources: [
      {
        title: 'Wikidata · 蒋琬 (Q954093)',
        url: 'https://www.wikidata.org/w/index.php?title=Q954093&oldid=2547792344',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 蔣琬',
        url: 'https://zh.wikipedia.org/wiki/蔣琬',
      },
    ],
  },
  q280866: {
    summary: '蜀汉将领，长期组织北向战争。',
    biography:
      '姜维原为曹魏军职人员，转入蜀汉后受到诸葛亮重用，后来持续经营北伐。战争需要在兵力、粮食与国内负担间取舍，朝廷也存在不同意见。蜀亡后，他试图借钟会的权力冲突恢复局势，最终在兵变中死亡，长期军事追求以政治冒险告终。',
    sources: [
      {
        title: 'Wikidata · 姜维 (Q280866)',
        url: 'https://www.wikidata.org/w/index.php?title=Q280866&oldid=2515857893',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 姜维',
        url: 'https://zh.wikipedia.org/wiki/姜维',
      },
    ],
  },
  q378470: {
    summary: '曹魏明帝，面对蜀吴战争与辅政继承问题。',
    biography:
      '曹叡在曹丕之后继位，组织对蜀、吴防御并经营辽东战线，军政依靠司马懿等将领与官僚。宫室营建和财政需求也带来批评。其去世时继承者年幼，辅政安排将曹爽与司马懿并置，留下后来权力冲突的条件。',
    sources: [
      {
        title: 'Wikidata · 曹叡 (Q378470)',
        url: 'https://www.wikidata.org/w/index.php?title=Q378470&oldid=2542973485',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 曹叡',
        url: 'https://zh.wikipedia.org/wiki/曹叡',
      },
    ],
  },
  q707808: {
    summary: '曹魏权臣，继续扩大司马氏控制。',
    biography:
      '司马师继承司马懿的军政资源，掌握曹魏中枢，处理宗室、官员与地方军事反抗。他曾废黜皇帝曹芳，显示魏帝名义与实际权力的分离。出征毌丘俭、文钦反抗期间病重去世，司马昭随后接掌其权力。',
    sources: [
      {
        title: 'Wikidata · 司马师 (Q707808)',
        url: 'https://www.wikidata.org/w/index.php?title=Q707808&oldid=2515879180',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 司馬師',
        url: 'https://zh.wikipedia.org/wiki/司馬師',
      },
    ],
  },
  q142683: {
    summary: '魏晋诗人与思想人物，竹林七贤之一。',
    biography:
      '阮籍生活于魏晋权力转换时期，以《咏怀》诗写忧惧、孤独和对现实的思考，表达往往含蓄曲折。他与名士交游，以饮酒和疏离礼法的姿态留下声名。政治压力与自我保护，使文学形式和个人处世发生紧密联系。',
    sources: [
      {
        title: 'Wikidata · 阮籍 (Q142683)',
        url: 'https://www.wikidata.org/w/index.php?title=Q142683&oldid=2551673356',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 阮籍',
        url: 'https://zh.wikipedia.org/wiki/阮籍',
      },
    ],
  },
  q532884: {
    summary: '曹魏实际掌权者，司马炎代魏前的关键人物。',
    biography:
      '司马昭接续司马师控制曹魏军政，镇压地方反抗，进一步削弱皇帝权力。曹髦反抗中被杀，使司马氏与魏室的冲突公开化。263年灭蜀扩大其政治资本，其去世后，司马炎继承资源并建立晋朝，王朝更替由多代权力积累完成。',
    sources: [
      {
        title: 'Wikidata · 司马昭 (Q532884)',
        url: 'https://www.wikidata.org/w/index.php?title=Q532884&oldid=2515871827',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 司马昭',
        url: 'https://zh.wikipedia.org/wiki/司马昭',
      },
    ],
  },
  q468712: {
    summary: '魏晋文学与思想人物，兼长音乐。',
    biography:
      '嵇康以文章、诗歌和琴学讨论自然、养生与个人自由，批评受功名束缚的生活。竹林交游与其思想声名相连，实际处境又受到魏晋权力变化影响。他后来在政治追究中被杀，著述与身后纪念持续表达名士对权力和社会规范的复杂态度。',
    sources: [
      {
        title: 'Wikidata · 嵇康 (Q468712)',
        url: 'https://www.wikidata.org/w/index.php?title=Q468712&oldid=2551654245',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 嵇康',
        url: 'https://zh.wikipedia.org/wiki/嵇康',
      },
    ],
  },
  q197813: {
    summary: '曹魏将领与政治人物，参与灭蜀后发动兵变。',
    biography:
      '钟会凭才学与朝廷关系进入魏国军政，受司马昭重用，在伐蜀时率大军由汉中方向推进。蜀汉投降后，他试图凭新取得的军队和地区发动反抗，军中却缺乏稳定支持，兵变中被杀。军事成功迅速转为权力冒险，显示统帅与朝廷关系的脆弱。',
    sources: [
      {
        title: 'Wikidata · 钟会 (Q197813)',
        url: 'https://www.wikidata.org/w/index.php?title=Q197813&oldid=2494490246',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 鍾會',
        url: 'https://zh.wikipedia.org/wiki/鍾會',
      },
    ],
  },
  q470030: {
    summary: '孙吴末代皇帝，统治终于西晋灭吴。',
    biography:
      '孙皓在孙吴宫廷继承变化后即位，统治中严厉用刑、频繁动员，引起官员与地方不满。西晋逐步准备渡江进攻，280年多路军队突破防线，孙皓投降。个人暴政加剧危机，吴晋之间的资源差距和军事准备也共同影响了覆亡。',
    sources: [
      {
        title: 'Wikidata · 孙皓 (Q470030)',
        url: 'https://www.wikidata.org/w/index.php?title=Q470030&oldid=2515868965',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 孙皓',
        url: 'https://zh.wikipedia.org/wiki/孙皓',
      },
    ],
  },
  q698899: {
    summary: '战国军事与改革人物，先后在鲁、魏、楚活动。',
    biography:
      '吴起以统军和改革著称，在魏经营西河军事，又到楚国参与政治调整，试图削弱贵族特权、增强君主对资源的控制。改革依靠楚悼王支持，君主去世后他遭贵族杀害。其经历将诸侯竞争、军队组织与改革者的政治风险连接起来。',
    sources: [
      {
        title: 'Wikidata · 吴起 (Q698899)',
        url: 'https://www.wikidata.org/w/index.php?title=Q698899&oldid=2523253145',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 吴起',
        url: 'https://zh.wikipedia.org/wiki/吴起',
      },
    ],
  },
  q943012: {
    summary: '战国思想与政治人物，以辩论著称。',
    biography:
      '惠施曾参与魏国政治，与庄周的交往和论辩保存于《庄子》等材料。他讨论事物大小、同异与相对关系，试图通过语言推论挑战日常判断。其著作多已不存，今日认识主要依靠他人记载，思想与实际政治经历的细节仍较有限。',
    sources: [
      {
        title: 'Wikidata · 惠施 (Q943012)',
        url: 'https://www.wikidata.org/w/index.php?title=Q943012&oldid=2525550874',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 惠施',
        url: 'https://zh.wikipedia.org/wiki/惠施',
      },
    ],
  },
  q744827: {
    summary: '战国赵国将领，长期参与对外战争。',
    biography:
      '廉颇在赵国与齐、秦等国的战争中统军，长平前期采取持守策略，后来被赵括替换。其政治地位随君主与朝廷关系变化，晚年离赵到魏、楚。与蔺相如的故事呈现将相协调的重要性，也使其个人形象进入后世文学记忆。',
    sources: [
      {
        title: 'Wikidata · 廉颇 (Q744827)',
        url: 'https://www.wikidata.org/w/index.php?title=Q744827&oldid=2526785838',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 廉颇',
        url: 'https://zh.wikipedia.org/wiki/廉颇',
      },
    ],
  },
  q1362266: {
    summary: '战国名辩人物，以白马论等命题著称。',
    biography:
      '公孙龙讨论名称与对象、同异和分类，白马非马的命题借具体例子追问语言如何指称事物。他的论辩与战国士人交游有关，传世《公孙龙子》则存在成书和篇章层次问题。个人履历材料有限，其重要性主要通过保存下来的逻辑与语言讨论呈现。',
    sources: [
      {
        title: 'Wikidata · 公孙龙 (Q1362266)',
        url: 'https://www.wikidata.org/w/index.php?title=Q1362266&oldid=2521622705',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 公孙龙',
        url: 'https://zh.wikipedia.org/wiki/公孙龙',
      },
    ],
  },
  q366120: {
    summary: '秦国丞相，《吕氏春秋》编纂的组织者。',
    biography:
      '吕不韦由商人参与秦国继承政治，支持异人即位，后来担任丞相，聚集宾客编纂《吕氏春秋》，综合不同学说讨论治理。秦王政逐步亲政后，他因宫廷事件失去权势，最终自杀。商业资源、宾客网络与王权之间的关系决定了其升降。',
    sources: [
      {
        title: 'Wikidata · 吕不韦 (Q366120)',
        url: 'https://www.wikidata.org/w/index.php?title=Q366120&oldid=2544297435',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 吕不韦',
        url: 'https://zh.wikipedia.org/wiki/吕不韦',
      },
    ],
  },
  q912239: {
    summary: '战国燕国将领，率诸侯联军攻齐。',
    biography:
      '乐毅受到燕昭王任用，联合多国攻齐，率军取得大片地区，齐国仅余少数据点。燕王更替后，君臣信任和战略判断发生变化，他离开燕国，齐军随后收复失地。军事胜利需要持续政治支持，其经历清楚呈现统帅与朝廷之间的依赖。',
    sources: [
      {
        title: 'Wikidata · 乐毅 (Q912239)',
        url: 'https://www.wikidata.org/w/index.php?title=Q912239&oldid=2516449880',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 乐毅',
        url: 'https://zh.wikipedia.org/wiki/乐毅',
      },
    ],
  },
  q6853502: {
    summary: '战国外交与军事人物，参与秦魏及诸侯竞争。',
    biography:
      '公孙衍在秦、魏等国活动，既有军事职任，也参与诸侯结盟。他与张仪等人的竞争，反映列国围绕合纵、连横不断调整关系。士人的才能依赖君主采纳与现实实力，外交方案又随各国利益变化，个人履历的一些细节仍须结合不同记载理解。',
    sources: [
      {
        title: 'Wikidata · 公孙衍 (Q6853502)',
        url: 'https://www.wikidata.org/w/index.php?title=Q6853502&oldid=2500418128',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 公孫衍',
        url: 'https://zh.wikipedia.org/wiki/公孫衍',
      },
    ],
  },
  q197323: {
    summary: '战国外交人物，以连横活动著称。',
    biography:
      '张仪在秦国及其他诸侯间游说，利用各国矛盾推动有利于秦的合作与离间。他的活动将军事压力、土地利益与政治承诺结合，使外交成为列国竞争的重要手段。史书保存许多生动言辞，具体对话带有整理与叙事层次，不能逐字当作现场记录。',
    sources: [
      {
        title: 'Wikidata · 张仪 (Q197323)',
        url: 'https://www.wikidata.org/w/index.php?title=Q197323&oldid=2516449821',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 张仪',
        url: 'https://zh.wikipedia.org/wiki/张仪',
      },
    ],
  },
  q855326: {
    summary: '古代医学传统中的重要人物，生平与传说交织。',
    biography:
      '扁鹊常与秦越人联系，史书通过诊病、判断病势等故事呈现其医术，后世又将不同医家经验归入其名下。有关活动跨越的年代存在困难，难以拼成确定履历。其历史影响主要体现于诊察传统和医者形象的传播，传说中的疗效须保留材料性质。',
    sources: [
      {
        title: 'Wikidata · 扁鹊 (Q855326)',
        url: 'https://www.wikidata.org/w/index.php?title=Q855326&oldid=2549129527',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 扁鹊',
        url: 'https://zh.wikipedia.org/wiki/扁鹊',
      },
    ],
  },
  q696721: {
    summary: '战国秦国水利人物，与都江堰工程相联系。',
    biography:
      '李冰任蜀地官员的传统记载，将他与岷江分水、灌溉和防洪工程联系起来。都江堰利用河流与地形组织水量，长期效益依靠持续维护和地方劳动。有关父子、神话和祭祀的后世纪念不断发展，具体生平材料则仍有限。',
    sources: [
      {
        title: 'Wikidata · 李冰 (Q696721)',
        url: 'https://www.wikidata.org/w/index.php?title=Q696721&oldid=2520094530',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 李冰',
        url: 'https://zh.wikipedia.org/wiki/李冰',
      },
    ],
  },
  q714415: {
    summary: '战国赵国将领，先后经营北方边防与抗秦。',
    biography:
      '李牧在赵国北方训练军队、积蓄资源，利用防御与时机对抗匈奴，后来转向与秦军作战。秦的进攻压力与赵廷内部猜疑交织，他被撤换并遭杀害，赵国随后迅速失败。边防经验、军事组织与君臣信任共同决定了其作用和结局。',
    sources: [
      {
        title: 'Wikidata · 李牧 (Q714415)',
        url: 'https://www.wikidata.org/w/index.php?title=Q714415&oldid=2498821687',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 李牧',
        url: 'https://zh.wikipedia.org/wiki/李牧',
      },
    ],
  },
  q403757: {
    summary: '战国天文知识传统中的人物。',
    biography:
      '甘德与石申常被并称，后世天文学记载将星官、行星观测等知识与其联系。原著多已散佚，现存认识主要依靠后人引用和整理，相关成果的具体归属仍需审慎。其地位体现早期观测和星空分类的积累，可靠个人履历则很有限。',
    sources: [
      {
        title: 'Wikidata · 甘德 (Q403757)',
        url: 'https://www.wikidata.org/w/index.php?title=Q403757&oldid=2522581461',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 甘德 (天文学家)',
        url: 'https://zh.wikipedia.org/wiki/甘德 (天文学家)',
      },
    ],
  },
  q3274709: {
    summary: '战国齐国将领，组织即墨抵抗并收复失地。',
    biography:
      '田单在燕军占领齐国大部时经营即墨防御，利用城内组织、敌方政治变化和战术出击，推动齐军反攻。史书以火牛阵等叙事表现转折，战争也依靠地方居民与军队合作。复国后，他的声望又进入君臣关系与政治安排之中。',
    sources: [
      {
        title: 'Wikidata · 田单 (Q3274709)',
        url: 'https://www.wikidata.org/w/index.php?title=Q3274709&oldid=2515929845',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 田單',
        url: 'https://zh.wikipedia.org/wiki/田單',
      },
    ],
  },
  q1061351: {
    summary: '战国孟尝君，以养士与跨国政治活动著称。',
    biography:
      '田文出身齐国贵族，依靠封邑和宾客网络参与齐、秦、魏之间的政治。他招纳不同才能者，宾客既提供谋划，也协助渡过政治风险。孟尝君的声望来自这一组织方式，后世故事则进一步强调礼贤下士与门客智慧，具体事迹仍带有传记叙述层次。',
    sources: [
      {
        title: 'Wikidata · 田文 (Q1061351)',
        url: 'https://www.wikidata.org/w/index.php?title=Q1061351&oldid=2515892614',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 孟尝君',
        url: 'https://zh.wikipedia.org/wiki/孟尝君',
      },
    ],
  },
  q218900: {
    summary: '战国天文传统中的人物，与星空观测整理相联系。',
    biography:
      '石申的名字与早期星官和天文著述相联系，后人通过引文、目录和合编保存相关知识，常与甘德并称。原始著作的传承存在缺口，个人活动年代和成果归属难以全部确定。其影响主要在观测分类传统，不能由后世星表反推一份精确生平。',
    sources: [
      {
        title: 'Wikidata · 石申 (Q218900)',
        url: 'https://www.wikidata.org/w/index.php?title=Q218900&oldid=2516187536',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 石申',
        url: 'https://zh.wikipedia.org/wiki/石申',
      },
    ],
  },
  q716543: {
    summary: '战国游说人物，参与诸侯间的合纵与外交。',
    biography:
      '苏秦在列国间寻求任用，传统叙事以联合诸侯对抗秦国表现其外交才能。出土文献和传世记载对其活动次序提供不同线索，具体年代与事迹存在讨论。游说需要信息、君主信任与各国利益配合，著名说辞则保存了战国外交的叙事方式。',
    sources: [
      {
        title: 'Wikidata · 苏秦 (Q716543)',
        url: 'https://www.wikidata.org/w/index.php?title=Q716543&oldid=2525244559',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 苏秦',
        url: 'https://zh.wikipedia.org/wiki/苏秦',
      },
    ],
  },
  q845535: {
    summary: '秦国丞相，以远交近攻和加强君权著称。',
    biography:
      '范雎由魏入秦，得到秦昭襄王任用，主张调整对外战略，也推动君主削弱外戚与贵族权力。他在朝廷取得高位，个人恩怨与政治举荐又影响处事。其经历体现外来士人如何依靠政策与君主信任上升，也显示举荐责任和权力安全的限制。',
    sources: [
      {
        title: 'Wikidata · 范雎 (Q845535)',
        url: 'https://www.wikidata.org/w/index.php?title=Q845535&oldid=2518925169',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 范雎',
        url: 'https://zh.wikipedia.org/wiki/范雎',
      },
    ],
  },
  q532410: {
    summary: '战国末年刺客，受燕太子丹委托入秦。',
    biography:
      '荆轲在秦国不断扩张、燕国受到压力时，接受太子丹的安排，携地图与樊於期首级入秦，试图刺杀秦王，失败后被杀。此举发生于实力悬殊的战争背景，未能阻止秦继续进攻。史书与后世文学不断书写其选择，使政治行动又成为勇气和悲剧的象征。',
    sources: [
      {
        title: 'Wikidata · 荆轲 (Q532410)',
        url: 'https://www.wikidata.org/w/index.php?title=Q532410&oldid=2515871790',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 荆轲',
        url: 'https://zh.wikipedia.org/wiki/荆轲',
      },
    ],
  },
  q3051517: {
    summary: '战国赵国政治人物，以外交与将相协调著称。',
    biography:
      '蔺相如通过奉璧入秦、渑池会见等活动进入赵国高层，传记突出他在军事压力下维护国君与国家利益的判断。他与廉颇由冲突转向合作的故事，又将个人地位让位于共同防御。具体言辞经史家叙述整理，外交活动则反映赵秦竞争中的力量约束。',
    sources: [
      {
        title: 'Wikidata · 蔺相如 (Q3051517)',
        url: 'https://www.wikidata.org/w/index.php?title=Q3051517&oldid=2516117572',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 藺相如',
        url: 'https://zh.wikipedia.org/wiki/藺相如',
      },
    ],
  },
  q1038423: {
    summary: '战国信陵君，组织宾客并参与救赵抗秦。',
    biography:
      '魏无忌出身魏国王室，以招纳宾客建立声望。邯郸受秦围攻时，他借侯嬴、朱亥等协助夺取军权，率军救赵，后来又组织诸侯抗秦。军功与宾客力量使君主产生猜疑，其政治空间逐渐缩小，养士、联盟和王室权力之间的矛盾贯穿生平。',
    sources: [
      {
        title: 'Wikidata · 魏无忌 (Q1038423)',
        url: 'https://www.wikidata.org/w/index.php?title=Q1038423&oldid=2515891668',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 信陵君',
        url: 'https://zh.wikipedia.org/wiki/信陵君',
      },
    ],
  },
  q10835094: {
    summary: '战国春申君，楚国政治人物。',
    biography:
      '黄歇参与楚秦交涉，帮助楚太子返回并继位，随后在楚国长期任相，依靠封邑与宾客经营政治资源。其地位紧系君主与继承关系，晚年卷入宫廷争夺并被杀。传记将外交功业、养士声望与权力风险集中在这段经历中。',
    sources: [
      {
        title: 'Wikidata · 黄歇 (Q10835094)',
        url: 'https://www.wikidata.org/w/index.php?title=Q10835094&oldid=2538562631',
        note: 'CC0 结构化基础资料；简介采用中文身份描述或职业字段。未知或有多种纪年的生卒年不填单一值。',
      },
      {
        title: '维基百科 · 春申君',
        url: 'https://zh.wikipedia.org/wiki/春申君',
      },
    ],
  },
}
