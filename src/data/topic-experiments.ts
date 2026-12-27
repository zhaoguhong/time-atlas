import { clockPath } from './relocated-readings'
import { articleSlug } from './article-slugs'

export type TopicExperimentKind = 'grain' | 'shipwreck' | 'clock'

function topicPath(id: string) {
  return `topics/${articleSlug(id)}/`
}

const grainTopic = topicPath('grand-canal')
const shipwreckTopic = topicPath('nanhai-shipwreck')

export const topicExperiments = {
  clock: {
    kind: 'clock',
    topicId: 'age-of-exploration',
    topicPath: topicPath('age-of-exploration'),
    path: clockPath,
    heading: '三条跨洋航线：风带、船损与世界版图',
    title: '船上正午，港口几点？',
    description:
      '把船上的太阳当作一只钟。太阳走到最高处时，拨动港口的钟，看看船在港口以东还是以西。再让钟快四分钟，换一条纬线，船位会偏多远？',
    entryLabel: '用航海钟测经度',
  },
  grain: {
    kind: 'grain',
    topicId: 'grand-canal',
    topicPath: grainTopic,
    path: `${grainTopic}lesson/`,
    heading: '元代大都为什么同时需要海运和内河',
    title: '粮到通州，怎样运进大都？',
    description:
      '把坝河转船、陆路车运分别与通惠河过闸并排看。通州到大都这一程，粮袋在哪里离开船，又由谁接过去？',
    entryLabel: '比较三种进京运法',
  },
  shipwreck: {
    kind: 'shipwreck',
    topicId: 'nanhai-shipwreck',
    topicPath: shipwreckTopic,
    path: `${shipwreckTopic}dating/`,
    heading: '瓷罐和铜钱把年代夹到哪里',
    title: '南海Ⅰ号，最早何时出航？',
    description: '查看瓷罐上的字、铜钱的年号和船上的瓷器，在时间轴上标出这艘船最早可能出航的年份。',
    entryLabel: '动手给南海Ⅰ号断代',
  },
} as const

export type TopicExperiment = (typeof topicExperiments)[TopicExperimentKind]
