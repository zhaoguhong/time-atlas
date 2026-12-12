import type { Source } from '../types'
import type { RouteCoordinate, TopicRoute } from './topic-routes'

const tabletUrl = 'https://zh.wikisource.org/wiki/天妃之神靈應記'
const tablet = (note: string): Source => ({
  title: '《天妃之神灵应记》· 长乐碑',
  url: tabletUrl,
  note,
})
const museum: Source = {
  title: '中国航海博物馆 · 郑和航行与海上丝绸之路',
  url: 'https://www.wti.ac.cn/wti/zhls/7351.jhtml',
  note: '交通运输部水运科学研究院转载。对照第五、六次下西洋两段中的港名及船队所到海域。',
}
const sixth: Source = {
  title: '南京大学 · 世界航海史上的壮举：郑和下西洋',
  url: 'https://xiaobao.nju.edu.cn/dc/1d/c18185a318493/page.htm',
  note: '第六次下西洋一节，参见周满到过苏门答剌与阿丹的材料，及洪保、杨庆领敕的区别。',
}
type Port = [key: string, name: string, position: RouteCoordinate, text: string, basis: Source]

function portRecords(
  id: string,
  number: string,
  period: string,
  note: string,
  ports: Port[],
): TopicRoute {
  return {
    id: 'zheng-' + id,
    name: '郑和船队第' + number + '次下西洋',
    period,
    note,
    portsOnly: true,
    stops: ports.map(([key, name, coordinates, text, basis]) => ({
      id: 'zheng-' + id + '-' + key,
      name,
      coordinates,
      dateLabel: period + '年间',
      text,
      sources: [basis],
    })),
    sources: [...new Map(ports.map(([, , , , source]) => [source.url, source])).values()],
  }
}

const second = tablet('永乐五年条，列爪哇、古里、柯枝、暹罗，至永乐七年回还。')
export const zhengRecordedPorts = [
  portRecords(
    'second',
    '二',
    '1407—1409',
    '长乐碑列出第二次航行到访的多地。图中选出可定位的港市与海岸，停靠次序仍待考。',
    [
      [
        'java',
        '爪哇 · 北岸区域',
        [110.42, -6.95],
        '长乐碑把爪哇列入第二次下西洋。此处标示爪哇北岸的沿海区域，具体泊地待考。',
        second,
      ],
      [
        'calicut',
        '古里 · 今科泽科德',
        [75.78, 11.26],
        '古里再次见于远航记载。它在印度西岸，商船可由此前往阿拉伯海。',
        second,
      ],
      [
        'cochin',
        '柯枝 · 今科钦',
        [76.24, 9.97],
        '柯枝与古里同见于碑文。图上标出今科钦的港区。',
        second,
      ],
    ],
  ),
  portRecords(
    'third',
    '三',
    '1409—1411',
    '长乐碑将第三次航行经过之地分写为此前到过的诸国与锡兰山。图中标出这一航次明确点名的岛屿。',
    [
      [
        'ceylon',
        '锡兰山 · 今斯里兰卡',
        [79.94, 6.96],
        '第三次航行经过锡兰山，船队在岛上与当地统治者发生冲突。地图以岛西岸为参照，碑文没有交代确切泊位。',
        tablet('永乐七年条，记行经锡兰山、与亚烈苦奈儿冲突及永乐九年归献。'),
      ],
    ],
  ),
  portRecords(
    'fourth',
    '四',
    '1413—1415',
    '长乐碑列出忽鲁谟斯和苏门答剌的两项活动。图上先标可靠地点，保留两地之间的具体走法与时序。',
    [
      [
        'hormuz',
        '忽鲁谟斯',
        [56.47, 27.06],
        '此次船队已远至波斯湾口。忽鲁谟斯港市所在的岛屿是这一航次的一个已知地点。',
        tablet('永乐十一年条，记舟师往忽鲁谟斯等国，永乐十三年回献。'),
      ],
      [
        'samudera',
        '苏门答剌 · 今苏门答腊北部',
        [97.2, 5.15],
        '当地的王位冲突牵涉船队。长乐碑记郑和派兵应对，图上标示苏门答剌政权所在的岛北海岸。',
        tablet('永乐十一年条麾兵擒苏干剌一段。'),
      ],
    ],
  ),
  portRecords(
    'fifth',
    '五',
    '1417—1419',
    '航海博物馆的航次整理将船队活动追至阿拉伯半岛和东非沿岸。图中列代表港口，各处可由不同船只到达。',
    [
      [
        'aden',
        '阿丹 · 今亚丁',
        [45.04, 12.79],
        '亚丁位于红海南口以东。航次整理将它列为第五次船队到访的港口。',
        { ...museum, note: '第五次下西洋段，参照阿丹的到访与地名比定。' },
      ],
      [
        'mogadishu',
        '木骨都束 · 今摩加迪沙',
        [45.34, 2.03],
        '木骨都束是本次活动延伸到东非海岸的地点之一。',
        { ...museum, note: '第五次下西洋段，海岸由木骨都束列及卜剌哇、麻林。' },
      ],
      [
        'barawa',
        '卜剌哇 · 今布拉瓦',
        [44.03, 1.11],
        '布拉瓦在摩加迪沙西南，航次整理另列此港。',
        { ...museum, note: '第五次下西洋段中的卜剌哇。' },
      ],
    ],
  ),
  portRecords(
    'sixth',
    '六',
    '1421—1422',
    '使节分头出访。这里列出周满一支有到访依据的两地，其余船只的走法留待逐项核对。',
    [
      [
        'samudera',
        '苏门答剌 · 今苏门答腊北部',
        [97.2, 5.15],
        '南京大学刊载的史料研究指出，周满一支先抵苏门答剌，后到过阿丹。',
        sixth,
      ],
      [
        'aden',
        '阿丹 · 今亚丁',
        [45.04, 12.79],
        '周满一支到过亚丁，航海博物馆整理的第六次航行也列出此港。',
        sixth,
      ],
    ],
  ),
]
