import { normalizeSearchText } from '../lib/search-text'

export interface TopicQuestion {
  title: string
  variants?: string[]
  pattern?: RegExp
  topic?: string
  section?: string
  scene?: number
  /** These are curated control presets, never text copied from a query. */
  preset?: string
  places?: string[]
  note: string
  scope?: '案例' | '待补'
  suggestions?: string[]
}

export const returnChallenge = 'challenge=return'
export const canalClosure = 'closure=2&transfer=12&months=3&month=3'
export const harvestExtension = 'harvest=75&market=20&debate=2&defer=1'

// Match complete questions only. In particular a year, person, negation or
// direction cannot be stripped off to obtain a superficially similar question.
export const topicQuestions: TopicQuestion[] = [
  {
    title: '十万大军一天要吃多少粮？',
    pattern:
      /^(?:古代|古时候)?(?:的)?(?:十万|10万|100000)(?:人|名)?(?:的)?(?:大军|军队|士兵|士卒|人马)(?:一日|一天|每天|每日)(?:需要|要|得|能)?(?:消耗|吃掉|吃|用|耗费|耗)?多少(?:吨|斤)?(?:粮食|粮草|军粮|粮|米)$/,
    variants: [
      '十万人一天要吃多少粮',
      '十万大军的每日粮耗',
      '十万大军日耗多少粮草',
      '十万人的军队每天需要多少粮食',
    ],
    topic: 'marching-army',
    scene: 3,
    note: '按每人每天 800 克试算，十万士卒一天吃 80 吨粮。若另有两万名运夫，还得多备 16 吨。人数和口粮都可以改。',
  },
  {
    title: '五丈原驻守百日，还能全军返回吗？',
    variants: [
      '驻守百日还能回来吗',
      '北伐百日挑战',
      '百日撤军',
      '十万大军能在五丈原守一百天吗',
      '五丈原百日挑战',
    ],
    topic: 'marching-army',
    scene: 5,
    preset: returnChallenge,
    note: '粮食固定，先选运夫人数。驻营满百日，当晚收齐队伍，次日动身回汉中。',
  },
  {
    title: '过江口后耽搁三天，还能在五丈原守满百日吗？',
    variants: ['江口受阻三天怎么办', '五丈原雨天挑战', '百日挑战下雨怎么办'],
    topic: 'marching-army',
    scene: 5,
    preset: 'challenge=rain',
    note: '假设去程过了江口，大军得停下三天等路修好。重新安排运夫，试试能否守满百日，还留够全军返回汉中的粮。',
  },
  {
    title: '长江究竟是一道屏障，还是一条高速公路？',
    pattern:
      /^长江(?:到底|究竟)?是(?:一道|一条)?(?:屏障|天险)还是(?:一道|一条)?(?:水路|通道|高速公路|交通要道)$/,
    variants: [
      '长江有多难渡',
      '长江为什么是天险',
      '长江为什么挡不住北方的军队',
      '长江为什么有时守不住',
      '长江的天险能守住吗',
    ],
    topic: 'southward',
    scene: 5,
    note: '把三支船队放回长江。沿江东下和从北岸渡江，守军看见的对手从哪里来？',
  },
  {
    title: '如果没有京杭大运河，北京能否长期成为都城？',
    pattern:
      /^(?:如果|假如|要是)?没有(?:了)?(?:京杭)?(?:大)?运河北京(?:还能不能|还能够|能不能|能否|还能|还可以|可以|能)(?:长期)?(?:作为|做|当|成为)?(?:首都|都城|国都|建都)(?:吗)?$/,
    variants: [
      '如果没有大运河',
      '没有大运河北京还能做首都吗',
      '为什么北京离不开大运河',
      '大运河停航三个月',
      '运河断三个月北京的粮够吃吗',
    ],
    topic: 'grand-canal',
    scene: 5,
    preset: canalClosure,
    scope: '案例',
    note: '先试运河停航三个月，看看海船能补上多少粮。短期粮账只能解释建都条件中的一项。',
  },
  {
    title: '为什么四川容易形成割据政权？',
    variants: [
      '为什么四川容易割据',
      '四川为什么容易割据',
      '四川为什么容易形成割据政权',
      '四川为什么易守难攻',
      '四川易守难攻的原因',
    ],
    topic: 'sichuan',
    note: '先看盆地和山口，再看三支军队如何过剑门。',
  },
  {
    title: '为什么襄阳如此重要？',
    variants: [
      '襄阳为什么这么重要',
      '为什么襄阳这么重要',
      '襄阳为什么重要',
      '为什么要争夺襄阳',
      '襄阳为何如此重要',
      '襄阳为何是兵家必争之地',
    ],
    topic: 'xiangyang',
    note: '沿汉水找到襄阳和樊城，再看浮桥如何把两座城连在一起。',
  },
  {
    title: '襄阳和樊城之间的浮桥断了，两城还能互援吗？',
    variants: ['元军为什么要烧掉襄樊浮桥', '襄樊浮桥断了会怎样', '襄阳和樊城怎么失守的'],
    topic: 'xiangyang',
    scene: 6,
    preset: 'fall=1',
    note: '从元军断桥看到两城相继失守。再往前拨一格，看看浮桥还在时，援兵从哪里过河。',
  },
  {
    title: '为什么中国历史上北方政权经常能够南下统一？',
    pattern:
      /^(?:(?:为什么|为何)?(?:在)?(?:中国)?(?:历史上)?(?:的)?北方(?:政权|王朝)?(?:为什么|为何)?(?:更容易|经常能够|经常能|经常|往往能|常常能|常能|容易|能|可以)?南下统一(?:全国|中国|天下|南方)?)$/,
    variants: [
      '为什么北方统一南方比较容易',
      '为什么北方更容易统一中国',
      '从北方南下',
      '为什么中国多由北向南统一',
    ],
    topic: 'southward',
    note: '从地形、户籍和前线粮食开始，最后看从南方出发的两次北伐。',
  },
  {
    title: '南方什么时候能北伐成功？',
    variants: [
      '从南方北伐',
      '南方为什么难以北伐成功',
      '为什么北伐难',
      '为什么北伐很难成功',
      '为什么南方统一北方更难',
      '南方政权怎样才能北伐成功',
      '南方有没有北伐成功的例子',
    ],
    topic: 'southward',
    scene: 6,
    note: '看刘裕与徐达北伐。夺下一座城以后，援军和粮食从哪里来？',
  },
  {
    title: '为什么历代王朝要争夺河西走廊？',
    variants: [
      '为什么要争夺河西走廊',
      '河西走廊为什么重要',
      '河西走廊为什么如此重要',
      '为什么河西走廊这么重要',
      '河西走廊为何是兵家必争之地',
    ],
    topic: 'silk-road',
    section: '打通河西',
    scope: '案例',
    places: ['dunhuang'],
    note: '从汉代的屯田与补给看河西的分量。这里着重讲丝路交通，未逐朝比较战事。',
  },
  {
    title: '从长安向西域派遣一支军队有多困难？',
    variants: [
      '从长安派兵到西域有多难',
      '从长安到西域有多远',
      '从长安到西域有多难',
      '从长安到西域要走多久',
      '长安到西域的军队怎么补给',
    ],
    topic: 'silk-road',
    scene: 3,
    scope: '案例',
    places: ['changan', 'dunhuang'],
    note: '可先看河西绿洲间的水源和距离。推演只计算商队的用水，西域驻军的军粮另需史料。',
  },
  {
    title: '为什么中国的经济重心逐渐南移？',
    pattern:
      /^(?:为什么|为何)?(?:中国|古代|中国古代)?的?经济重心(?:为什么|为何|如何|是怎样|怎么)?(?:会)?(?:逐渐|逐步)?(?:南移|向南转移)(?:的|了)?$/,
    topic: 'tang-turning-point',
    section: '一袋江南米',
    scope: '案例',
    note: '从唐朝运往长安的江南米入手。要看完整的南移过程，还需比较各时代的人口、生产和税收。',
  },
  {
    title: '为什么关中曾经如此重要，后来政治中心却东移了？',
    variants: [
      '关中为什么重要',
      '为什么关中如此重要',
      '关中为什么衰落了',
      '为什么政治中心东移',
      '古代都城为什么东移',
      '为什么从长安迁都洛阳',
      '长安和洛阳的粮食从哪来',
    ],
    topic: 'guanzhong',
    section: '张良看中的',
    scope: '案例',
    places: ['changan', 'luoyang'],
    note: '从张良谈建都读到唐末迁都，沿两京粮路看关中的地势怎样影响用兵和运粮。',
  },
  {
    title: '为什么有的城市繁荣千年，有的城市迅速衰落？',
    variants: [
      '城市为什么会衰落',
      '古代城市为什么会衰落',
      '为什么有的城市繁荣有的城市衰落',
      '城市兴衰的原因',
    ],
    topic: 'grand-canal',
    section: '轮船进港',
    scope: '案例',
    places: ['kaifeng', 'hangzhou'],
    note: '先看改道怎样改变漕运生意，再到开封、杭州各走几站。两座城的故事只解释一部分原因。',
  },
  {
    title: '为什么杭州能够成为一座重要的城市？',
    variants: [
      '杭州为什么重要',
      '杭州为何繁荣',
      '杭州为什么这么重要',
      '为什么杭州能成为重要城市',
      '杭州为何成为一座重要城市',
      '杭州为什么能成为大城市',
      '杭州是怎么发展起来的',
    ],
    topic: 'grand-canal',
    section: '谁靠它谋生',
    places: ['hangzhou'],
    scope: '案例',
    note: '先读杭州城的水源、街市和临安旧事，再看沿河商业。',
  },
  {
    title: '海岸线的变化如何改变中国历史？',
    variants: [
      '中国海岸线的变化',
      '海岸线如何影响中国历史',
      '海岸线变化如何影响中国历史',
      '海岸线变迁',
      '古代海岸线如何变化',
      '盐城的盐场为什么离海越来越远',
      '为什么盐城的盐场变成了农田',
    ],
    topic: 'grand-canal',
    section: '盐城的灶户',
    scope: '案例',
    note: '看苏北一段海岸。范公堤边的盐场渐渐离海远了，灶户开始垦田。往北到黄河故口，有些岸段却往陆地退。',
  },
  {
    title: '哪里能看历代海岸线对比图？',
    variants: ['中国历代海岸线地图', '古代海岸线对比图', '古今海岸线对比', '历代海岸线对比图'],
    scope: '待补',
    suggestions: ['盐城', '海运', '泉州'],
    note: '目前缺少可对照的历代海岸线地图。可先读盐城的案例。图上的现代岸线不能用来判断古代海岸的位置。',
  },
  {
    title: '北宋农户遇到灾年，能缓一年还钱吗？',
    variants: [
      '青苗钱遇上灾年怎么办',
      '青苗钱灾年展期',
      '青苗钱可以延期吗',
      '灾年还不上青苗钱怎么办',
    ],
    topic: 'tax-money-markets',
    scene: 5,
    preset: harvestExtension,
    note: '先看灾年能卖掉多少粮，再比一比按期还钱和缓到下一年各有什么代价。',
  },
]

const key = (s: string) => normalizeSearchText(s).replace(/[，,。！？?！、.《》“”‘’]/gu, '')
const byQuestion = new Map(
  topicQuestions.flatMap((q) =>
    [q.title, ...(q.variants ?? [])].map((label) => [key(label), q] as const),
  ),
)
const patterns = topicQuestions.filter((q) => q.pattern)

export function questionFor(text: string) {
  if (text.length < 4 || text.length > 128) return
  const term = key(text)
  return byQuestion.get(term) ?? patterns.find((q) => q.pattern!.test(term))
}
