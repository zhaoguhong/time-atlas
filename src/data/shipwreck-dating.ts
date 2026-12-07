export const shipwreckDatingClues = [
  {
    id: 'jar',
    label: '德化瓷罐',
    observation: '罐上用墨写着“癸卯”。干支每六十年一轮，同样的两个字可以指好几个年份。',
  },
  {
    id: 'coin',
    label: '淳熙元宝',
    observation:
      '船上铜钱能认出的最晚年号是淳熙。这个年号从 1174 年用到 1189 年，旧钱以后仍可流通。',
  },
  {
    id: 'pottery',
    label: '同船瓷器',
    observation:
      '把船上青白瓷碗的纹饰、足底和烧制痕迹与别处出土的瓷器对照，年代大致落在十二世纪末到十三世纪初。',
  },
] as const

export const shipwreckDatingFinding =
  '陈靖云、肖达顺把罐上“癸卯”推定为淳熙十年。依这项考订，出航不早于 1183 年。旧罐可以后来装船，旧钱也能继续流通。实际出航年和沉没年仍待考。'

export const shipwreckDatingSources = [
  {
    label: '陈靖云、肖达顺《“南海Ⅰ号”沉船遗址形成过程的考古学观察》',
    href: 'https://www.dpm.org.cn/journal/370562.html?_list=1',
    detail:
      '《故宫博物院院刊》2025 年第 3 期，正文开篇。作者并读“癸卯”墨书和船中最晚的钱币年号，推定出航的年代下限。',
  },
  {
    label: '刘未《中亚及东欧地区出土宋元陶瓷研究》',
    href: 'https://img.dpm.org.cn/Uploads/File/2022/06/23/u62b3e8d92348b.pdf#page=5',
    detail:
      '《故宫博物院院刊》2022 年第 6 期，第 34 页及注三。刘未比较了青白瓷的纹饰与工艺，也说明自己先前对这船瓷器年代的估计。',
  },
] as const
