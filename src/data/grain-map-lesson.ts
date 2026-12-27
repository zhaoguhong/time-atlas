export const grainTransferRoutes = [
  {
    id: 'bahe',
    label: '坝河转船',
    period: '通惠河开通以前已有',
    stages: ['粮船驶到坝下', '坝夫搬粮过坝', '另一条船接粮'],
    handling:
      '船户分别行驶在两坝之间。到了坝下，粮离开原船，由坝夫搬到坝的另一边，再装上下一程的船。',
    condition:
      '各段要蓄得住水，沿途也要有人守坝、搬粮。通惠河开通后，坝河仍在用。《元史》记下了 1302 年船夫、坝夫运粮和修堤的事。',
  },
  {
    id: 'road',
    label: '陆路车运',
    period: '通惠河开通以前已有',
    stages: ['粮船抵达通州', '卸粮装上车', '粮车运往大都'],
    handling: '在通州码头，运粮的人把粮从船上搬到车上。粮袋随车往西，送粮到通州的船留在水边。',
    condition:
      '朝廷征调百姓承担这段陆运。《元史》记载，通惠河可以行船以后，这项运送官粮的陆差随之停罢。',
  },
  {
    id: 'tonghui',
    label: '通惠河过闸',
    period: '1293 年通航以后',
    stages: ['粮船由通州入河', '粮留船上过闸', '抵达城内积水潭'],
    handling:
      '闸上有人调节水位。河水足时，适合河道的粮船可以一段段驶到大都，船上的粮不必在每道闸前卸下重装。',
    condition:
      '闸门能节水，上游仍得有水来。通惠河靠白浮等处泉水补给，《元史》记有上游分水灌田、河道变浅而妨碍漕运的事。',
  },
] as const

export const grainLessonSources = [
  {
    label: '《元史》卷六十四《河渠一·通惠河》',
    href: 'https://zh.wikisource.org/wiki/元史/卷064#通惠河',
    detail: '记载通州至大都的陆运、至元三十年通惠河建成，以及泉水、闸门和水浅妨漕的情形。',
  },
  {
    label: '《元史》卷六十四《河渠一·坝河》',
    href: 'https://zh.wikisource.org/wiki/元史/卷064#壩河',
    detail: '大德六年（1302 年）三月，京畿漕运司报告坝河船夫、坝夫的运粮和修堤差役。',
  },
  {
    label: '《京华水韵——北京水文化遗产》第一章《河渠故道》',
    href: 'https://www.tup.tsinghua.edu.cn/upload/books/yz/074583-01.pdf#page=9',
    detail: '“通惠河”一节记述开河以前，坝河已有船户、坝夫逐坝倒运漕粮。',
  },
  {
    label: '北京市文物局《近年来北京大运河文化带的重要考古发现》',
    href: 'https://www.beijing.gov.cn/renwen/zt/2021sdwhd/bjdyh/jcdy/zlzs/202110/t20211009_2508714.html',
    detail: '“玉河通惠河”一节把 1293 年通航的记载和元代河道、闸址的考古发现放在一起。',
  },
  {
    label: '《元史》卷九十三《食货一·海运》',
    href: 'https://zh.wikisource.org/wiki/元史/卷093#海運',
    detail: '海运条记下从江南出海、绕过山东半岛、粮船抵达直沽的经过。',
  },
  {
    label: '《大元海运记》卷下',
    href: 'https://www.shidianguji.com/book/NGJ892412000000373150809/chapter/1lqidr8p0r0nn',
    detail: '分别记下直沽、河西务、通州的运粮损耗，并记有沿通惠河入大都交粮的办法。',
  },
] as const

type Coordinates = [number, number]
export const dadu: Coordinates = [116.4, 39.92] // Atlas event "tonghui"
export const tongzhou: Coordinates = [116.67, 39.91]
export const zhigu: Coordinates = [117.24, 39.1] // Approximate Dazhigu area on the Hai River
export const jiangnan: Coordinates = [121.27, 31.51] // Jiangnan represented at the Liujiagang outlet

// Editorial direction diagram, not one of the three historical sailing tracks.
// The last few positions take the estuary inland to the Zhigu transfer point.
export const seaDirection: Coordinates[] = [
  jiangnan,
  [121.64, 31.46],
  [121.91, 31.28],
  [122.51, 31.31],
  [122.78, 32.26],
  [122.68, 34.45],
  [123.07, 36.5],
  [123.03, 37.52],
  [122.66, 37.74],
  [120.94, 37.95],
  [119.96, 38.42],
  [118.77, 38.73],
  [117.9, 38.98],
  [117.73, 38.98],
  [117.62, 39.04],
  [117.46, 38.98],
  zhigu,
]
