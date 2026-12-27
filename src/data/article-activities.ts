import { guanzhongActivity } from './guanzhong-activity'
import { civicActivities } from './civic-activities'
import labSummaries from './generated/lab-summaries.json' with { type: 'json' }
import { inquiryActivities } from './inquiry-activities'
import { sogdianActivity } from './sogdian-letter'
import { topicExperiments, type TopicExperiment } from './topic-experiments'

export interface ArticleActivity {
  topicId: string
  heading: string
  title: string
  prompt: string
  fallback: string
  group:
    | 'civic'
    | 'inquiry'
    | 'experiment'
    | 'letter'
    | 'lab'
    | 'expedition'
    | 'xiangyang'
    | 'guanzhong'
    | 'sichuan'
    | 'southward'
  experiment?: TopicExperiment
}

const existingFindings = {
  grain:
    '开通通惠河以前，陆运要卸粮装车，走坝河也要在坝间倒载。通惠河水量充足时，适合进河的粮船可以过闸入城。',
  shipwreck:
    '淳熙钱说明船最早也要到 1174 年才可能出航。研究者将罐上“癸卯”推定为淳熙十年，据此把出航界线推到 1183 年。实际出航和沉没年份仍待考。',
}

const allActivities: ArticleActivity[] = [
  guanzhongActivity,
  {
    topicId: 'southward',
    group: 'southward',
    heading: '长江究竟是屏障，还是水路',
    title: '长江上的船，朝哪边开？',
    prompt: '先找两军的位置，再看船从哪边来，谁能在岸上接应。',
    fallback:
      '208年，黄盖的火船从南岸逼近曹军。280年，王濬的楼船从上游直下建业。589年，建康东西两面都有隋军渡江，上游杨素的船队也闯过了铁链。',
  },
  {
    topicId: 'sichuan',
    group: 'sichuan',
    heading: '有个降兵知道一条小路',
    title: '剑门易手，成都也会换主人吗？',
    prompt: '在同一张图上换三次年份。先看攻方到了哪里，再找守方调得动的兵。',
    fallback:
      '263年姜维守住剑阁，邓艾从西边绕过去，刘禅降魏。930年后唐军攻入剑门，遂州的援兵赶回剑州，石敬瑭撤走。965年宋军从来苏绕到关南，主力破关先到成都。',
  },
  {
    topicId: 'xiangyang',
    group: 'xiangyang',
    heading: '先拆掉汉水上的浮桥',
    title: '断一座桥，还是拦一条河？',
    prompt: '船沿着汉水送货，桥横过汉水送兵。试试哪一路被截断，谁就得不到接应。',
    fallback:
      '沿河的运道被截断，两城仍可过桥互助。浮桥被毁，宋军即便能从上游送来一批物资，南岸的守军也很难成队增援樊城。',
  },
  {
    topicId: 'marching-army',
    group: 'expedition',
    heading: '一名运夫能送出多少米',
    title: '算一算随军粮能吃几天',
    prompt: '假定每人每天吃八百克干粮。改变士卒和运夫人数，再把这支队伍带上褒斜道。',
    fallback:
      '若十万名士卒各带八公斤、两万名运夫各带三十公斤，共有一千四百吨粮。每天消耗九十六吨，能吃十四个整天，余下五十六吨。这里的负重和口粮都是推演假设。',
  },
  { ...sogdianActivity, group: 'letter' },
  ...[topicExperiments.grain, topicExperiments.shipwreck].map((experiment) => ({
    ...experiment,
    prompt: experiment.description,
    fallback: existingFindings[experiment.kind],
    group: 'experiment' as const,
    experiment,
  })),
  ...civicActivities.map((activity) => ({ ...activity, group: 'civic' as const })),
  ...inquiryActivities.map((activity) => ({ ...activity, group: 'inquiry' as const })),
  ...labSummaries.map((lab) => ({ ...lab, group: 'lab' as const })),
]

import { clockId, scrollId, recordActivities } from './relocated-readings'
const supplementalIds = new Set<string>([clockId, scrollId, ...Object.values(recordActivities)])
export const supplementaryActivities = new Map(
  allActivities.filter((a) => supplementalIds.has(a.topicId)).map((a) => [a.topicId, a]),
)
export const articleActivities = allActivities.filter((a) => !supplementalIds.has(a.topicId))
export const activityByTopic = new Map(
  articleActivities.map((activity) => [activity.topicId, activity]),
)

// All formerly retired exercises now carry dedicated interactive labs in articleActivities.
export const formerActivityHeading: Record<string, string> = {}
