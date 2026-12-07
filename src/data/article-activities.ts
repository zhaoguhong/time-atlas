import { civicActivities } from './civic-activities'
import { historyLabs } from './history-labs'
import { inquiryActivities } from './inquiry-activities'
import { sogdianActivity } from './sogdian-letter'
import { topicExperiments, type TopicExperiment } from './topic-experiments'

export interface ArticleActivity {
  topicId: string
  heading: string
  title: string
  prompt: string
  fallback: string
  group: 'civic' | 'inquiry' | 'experiment' | 'letter' | 'lab'
  experiment?: TopicExperiment
}

const existingFindings = {
  grain:
    '开通通惠河以前，陆运要卸粮装车，走坝河也要在坝间倒载。通惠河水量充足时，适合进河的粮船可以过闸入城。',
  shipwreck:
    '淳熙钱说明船最早也要到 1174 年才可能出航。研究者将罐上“癸卯”推定为淳熙十年，据此把出航界线推到 1183 年。实际出航和沉没年份仍待考。',
}

export const articleActivities: ArticleActivity[] = [
  { ...sogdianActivity, group: 'letter' },
  ...Object.values(topicExperiments).map((experiment) => ({
    ...experiment,
    prompt: experiment.description,
    fallback: existingFindings[experiment.kind],
    group: 'experiment' as const,
    experiment,
  })),
  ...civicActivities.map((activity) => ({ ...activity, group: 'civic' as const })),
  ...inquiryActivities.map((activity) => ({ ...activity, group: 'inquiry' as const })),
  ...historyLabs.map((lab) => ({
    topicId: lab.topicId,
    heading: lab.heading,
    title: lab.title,
    prompt: lab.prompt,
    fallback: lab.fallback,
    group: 'lab' as const,
  })),
]

export const activityByTopic = new Map(
  articleActivities.map((activity) => [activity.topicId, activity]),
)

// All formerly retired exercises now carry dedicated interactive labs in articleActivities.
export const formerActivityHeading: Record<string, string> = {}
