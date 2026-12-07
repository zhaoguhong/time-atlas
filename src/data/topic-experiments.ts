import { articleSlug } from './article-slugs'

export type TopicExperimentKind = 'grain' | 'shipwreck'

function topicPath(id: string) {
  return `topics/${articleSlug(id)}/`
}

const grainTopic = topicPath('grand-canal')
const shipwreckTopic = topicPath('nanhai-shipwreck')

export const topicExperiments = {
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
