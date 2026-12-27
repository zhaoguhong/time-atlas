export const inquiryActivities = [
  {
    topicId: 'tax-money-markets',
    heading: '到了收获季，借户要卖多少粮',
    title: '借了一千文，要卖几斗粮才能还？',
    prompt: '改一改收获时的粮价和可卖的余粮，看这户人家能否凑齐本息。',
    sources: [
      {
        label: '《宋史》卷三百二十七《王安石传》',
        href: 'https://zh.wikisource.org/wiki/宋史/卷327',
      },
    ],
    fallback:
      '按一次借一千文、取息二分的算例，应还一千二百文。假设每斗卖四十文，需要三十斗；每斗只卖二十文，就要六十斗。两种粮价均为演算假设。',
  },
  {
    topicId: 'chinese-literature-and-performance',
    heading: '换一个季节，再到同一处',
    title: '苏轼笔下的赤壁，能和哪些记载对读？',
    prompt:
      '把写到赤壁的文字并排读。前后两赋写的江面有何不同？换读苏轼的信和《周瑜传》，再看两位作者怎样记下战地。',
    sources: [
      { label: '《前赤壁赋》', href: 'https://zh.wikisource.org/zh-hans/前赤壁賦' },
      { label: '《后赤壁赋》', href: 'https://zh.wikisource.org/zh-hans/後赤壁賦' },
      {
        label: '《三国志》卷五十四《周瑜传》',
        href: 'https://zh.wikisource.org/zh-hans/三國志/卷54',
      },
      {
        label: '《与范子丰二首》之一',
        href: 'https://zh.wikisource.org/zh-hans/與范子豐二首（之一）',
      },
    ],
    fallback:
      '同在 1082 年，前赋写七月江面无波，后赋到十月已是水落石出。前赋的客人吹洞箫，次年书信中的李委吹笛，是两次相聚。《周瑜传》记两军遇于赤壁，苏轼在信里仍拿不准战场的位置。',
  },
  {
    topicId: 'observing-sky-measuring-position',
    heading: '同一轮太阳，两地的正午',
    title: '船上正午，你离港口多少经度？',
    prompt: '拨动港口时间，看看船在东边还是西边。再让钟快四分钟，换一条纬线，看看船位会偏多远。',
    sources: [
      {
        label: '格林尼治皇家博物馆 · 航海钟与经度问题',
        href: 'https://www.rmg.co.uk/stories/time/harrisons-clocks-longitude-problem',
      },
      {
        label: '美国国家海洋和大气管理局 · 一度经度有多远',
        href: 'https://oceanservice.noaa.gov/facts/longitude.html',
      },
    ],
    fallback:
      '船上正午，港口若是十四点，船在港口以西三十度。钟快四分钟，会算成向西三十一度。位置向西偏了一度，赤道上约合111公里，北纬六十度约合56公里。',
  },
] as const
