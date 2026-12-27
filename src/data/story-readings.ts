import { stories } from '../stories/chapters'
import type { ReadingArticle } from '../types'
import { storyLinks, type StoryId } from './topic-stories'

// Match stable phrases during the reading build. Both paragraph offsets and
// source order can change whenever the essay or its bibliography is revised.
type Pair = [heading: string, reference: string]
function choice(field: string, ...options: Pair[]) {
  return { field, options }
}
const plan: Record<StoryId, (Pair | ReturnType<typeof choice>)[]> = {
  xiangyang: [
    ['汉水拐弯', '襄阳城墙'],
    ['先拆掉汉水上的浮桥', '《阿术传》'],
    choice('campaign', ['关羽在北面', '《关羽传》'], ['岳飞拿回襄阳', '《岳飞传》']),
    ['围城的人', '《阿术传》'],
    ['张贵走了两次', '《忠义传》'],
    choice(
      'fall',
      ['先拆掉汉水上的浮桥', '《阿术传》'],
      ['先拆掉汉水上的浮桥', '《阿术传》'],
      ['先拆掉汉水上的浮桥', '《忠义传》'],
      ['先拆掉汉水上的浮桥', '《世祖纪》'],
    ),
    ['从襄阳出发', '《阿里海牙传》'],
  ],
  southward: [
    ['从洛阳往东走', '《中国地貌》'],
    choice(
      'district',
      ...['卷十四', '卷十五', '卷十五', '卷十五', '卷十四', '卷十五'].map((volume): Pair => [
        '从户籍到军粮',
        volume + '《地理志》',
      ]),
    ),
    choice(
      'base',
      ...['卷一《武帝纪》', '《羊祜传》', '《后主传》', '《王濬传》'].map((source): Pair => [
        '为什么还要拿襄阳',
        source,
      ]),
    ),
    ['马要一程一程', '《魏书》'],
    choice(
      'campaign',
      ['长江究竟', '《周瑜传》'],
      ['长江究竟', '《王濬传》'],
      ['长江究竟', '《韩擒虎传》'],
    ),
    choice(
      'north',
      ['刘裕打到了长安', '卷一百一十八'],
      ['刘裕打到了长安', '卷一百一十八'],
      ['徐达为什么', '《太祖本纪一》'],
      ['徐达为什么', '《徐达传》'],
      ['徐达为什么', '《徐达传》'],
    ),
  ],
  sichuan: [
    ['沿着岷江', '《四川盆地》'],
    ['刘璋派了', '《先主传》'],
    choice(
      'wei',
      ['姜维要等', '《姜维传》'],
      ['邓艾的粮', '《邓艾传》'],
      ['邓艾的粮', '《邓艾传》'],
      ['邓艾的粮', '《后主传》'],
    ),
    ['过了剑门', '卷二百七十七'],
    ['有个降兵', '《王全斌传》'],
    choice(
      'contest',
      ['姜维要等', '《邓艾传》'],
      ['过了剑门', '卷二百七十七'],
      ['有个降兵', '《王全斌传》'],
    ),
  ],
  'marching-army': [
    ['把米提前', '《后主传》'],
    ['顺着两条河', '现地研究'],
    ['一名运夫', '居延汉简'],
    ['下雨时', '《曹真传》'],
    ['五丈原上', '《诸葛亮传》'],
    ['下雨时', '《李严传》'],
  ],
  'silk-road': [
    ['打通河西', '长安至天山廊道'],
    ['为什么运丝绸', '汉简中的敦煌郡'],
    ['打通河西', '汉简中的敦煌郡'],
    ['塔里木绿洲', '《西域传》'],
    ['为什么运丝绸', '长安至天山廊道'],
    ['信任从哪里来', '粟特古信札'],
  ],
  'tang-turning-point': [
    ['一名守京城的兵', '卷二百一十六'],
    ['潼关的守将', '卷二百一十七'],
    ['潼关的守将', '卷二百一十八'],
    ['潼关的守将', '卷二百一十八'],
    ['从邺城退下', '卷二百二十（收复两京）'],
    choice(
      'siege',
      ['从邺城退下', '卷二百二十一'],
      ['从邺城退下', '卷二百二十一'],
      ['从邺城退下', '卷二百二十一'],
      ['从邺城退下', '杜甫《石壕吏》'],
    ),
    choice(
      'peace',
      ['战事平了', '卷二百二十一'],
      ['战事平了', '《旧唐书》'],
      ['战事平了', '卷二百二十三'],
    ),
    ['一袋江南米', '《食货志》'],
  ],
  'grand-canal': [
    ['粮在河上', '乾隆南巡图'],
    ['元代大都', '食货一·海运'],
    ['元代大都', '河渠一·通惠河'],
    ['南旺分水', '中国大运河'],
    ['元代大都', '食货一·海运'],
    ['黄河改道', '《食货三》'],
  ],
  'tax-money-markets': [
    ['官办银行', '《食货志》'],
    ['官办银行', '《王安石传》'],
    ['到了收获季', '《食货志》'],
    ['到了收获季', '《王安石传》'],
    choice(
      'debate',
      ['抑配摊派', '《续资治通鉴长编》'],
      ['抑配摊派', '《续资治通鉴长编》'],
      ['到了收获季', '《食货志》'],
    ),
  ],
  'xinhai-revolution': [
    ['一纸铁路合同', '《共和之基》'],
    ['成都血案', '《辛亥革命年表》'],
    ['武昌枪响后', '《辛亥革命年表》'],
    ['武昌枪响后', '《辛亥革命年表》'],
    ['从南京临时政府', '《辛亥革命年表》'],
    ['从南京临时政府', '《宣统皇帝本纪》'],
  ],
  'nanhai-shipwreck': [
    ['打开南宋福船', '十五个横隔舱'],
    ['打开南宋福船', '船载铁器初探'],
    ['从深山窑火', '大事记'],
    ['瓷罐和铜钱', '“癸卯”墨书'],
    ['海泥里的网坠', '扰动层与石网坠'],
  ],
}

export function compileStoryReadings(articles: ReadingArticle[]) {
  return Object.fromEntries(
    (Object.keys(stories) as StoryId[]).map((id) => {
      const article = articles.find((article) => article.id === id)
      const { sources, scenes } = stories[id]
      if (
        !article ||
        scenes.length !== plan[id].length ||
        scenes.length !== storyLinks[id].sceneCount
      )
        throw new Error('Check the scene count and essay for ' + id)
      return [
        id,
        plan[id].map((target, index) => {
          const { field, options } = Array.isArray(target) ? choice('', target) : target
          return {
            field,
            options: options.map(([heading, reference]) => {
              const chapters = Object.entries(article.article.headings ?? {}).filter(([, title]) =>
                title.includes(heading),
              )
              const matches = sources.filter((source) => source.label.includes(reference))
              const refs = matches.length
                ? matches
                : sources.filter((source) => source.detail.includes(reference))
              if (chapters.length !== 1 || refs.length !== 1)
                throw new Error(
                  `Check reading link for ${id} #${index + 1} (${heading}, ${reference}): ${chapters.length} chapters, ${refs.length} references`,
                )
              const [paragraph, title] = chapters[0]
              return { paragraph: Number(paragraph), title, source: sources.indexOf(refs[0]) }
            }),
          }
        }),
      ]
    }),
  )
}
