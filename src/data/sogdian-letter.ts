export const sogdianActivity = {
  topicId: 'silk-road',
  heading: '在陌生地方交易，信任从哪里来',
  title: '撒马尔罕写在信封上，洛阳写在信里',
  prompt:
    '约公元四世纪初，粟特商人 Nanai-vandak 写信给远方的伙伴。把信封、出土记录和正文分别摊在地图上，看每条材料究竟把我们带到哪里。',
  fallback:
    '信封指定送往撒马尔罕，纸本却在敦煌以西的烽燧出土。商人在正文里报了酒泉和姑臧两位熟人的平安，又转述洛阳的消息。地名在信里各有来由，把它们连线会画出一条缺少凭据的邮路。',
} as const

export const letterCollection = 'https://idp.bl.uk/collection/A141F9841B0B4BE1BDDA4FE6E2265948/'
export const letterTranslation = 'https://depts.washington.edu/silkroad/texts/sogdlet.html'
export const letterContext =
  'https://idp.bl.uk/blog/a-few-of-our-favourite-things-14-nicholas-sims-williams/'

export const letterLayers = [
  {
    id: 'paper',
    title: '信封与出土地',
    note: '封套交代了目的地。1907 年的出土记录留下了这张纸实际所在的位置。它为何停在途中，仍无定论。',
  },
  {
    id: 'news',
    title: '正文里的消息',
    note: '信里能传来问候，也会留下音讯中断的痕迹。写信人说，先前派往内地的人已有三年没有给他回信。',
  },
] as const
export type LetterLayer = (typeof letterLayers)[number]['id']

export const letterPlaces = [
  {
    id: 'samarkand',
    layer: 'paper',
    name: '撒马尔罕',
    source: '封套 · 投递嘱咐',
    coordinates: [66.97, 39.65],
    note: '外封请人把信送到撒马尔罕。信末还托伙伴照看存款。这两处文字交代了他盼谁收到信、替他做什么；这里没有收信人的回执。',
  },
  {
    id: 'find',
    layer: 'paper',
    name: '敦煌以西',
    source: '发掘记录 · 烽燧 T.XII.a',
    coordinates: [93.85, 40.35],
    note: '斯坦因在敦煌以西约九十公里的一处烽燧遗址发现了这封信。同批还有一位困在敦煌的妇人写给家人的信。图上标的是出土的大致方位。',
  },
  {
    id: 'jiuquan',
    layer: 'news',
    name: '酒泉',
    source: '正文开头 · 报平安',
    coordinates: [98.5, 39.74],
    note: '问候过收信人，商人先报了 Armat-sach 在酒泉平安。对于远在中亚的伙伴，知道某个具体的人尚能联系，本身就是值得传递的消息。',
  },
  {
    id: 'guzang',
    layer: 'news',
    name: '姑臧',
    source: '正文开头 · 第二位熟人',
    coordinates: [102.64, 37.93],
    note: '同一句又提到 Arsach 在姑臧（今甘肃武威）平安。信中写出两个人各在何地，却没有说写信人先后登门探访了他们。',
  },
  {
    id: 'luoyang',
    layer: 'news',
    name: '洛阳',
    source: '正文 · 内地传闻',
    coordinates: [112.45, 34.63],
    note: '写到皇帝因饥荒离开洛阳时，商人特意说明这是听来的消息。由此可以追问战乱的消息怎样传到河西；亲眼见到皇帝离开的证人，信里没有指名。',
  },
] as const
