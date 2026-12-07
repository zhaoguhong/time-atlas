import { lazy, Suspense } from 'react'
import { topicExperiments, type TopicExperimentKind } from '../data/topic-experiments'

function unavailable(kind: TopicExperimentKind) {
  return {
    default: () => (
      <p role="alert">
        互动暂未载入。{' '}
        <a href={import.meta.env.BASE_URL + topicExperiments[kind].path}>重新打开互动</a>
      </p>
    ),
  }
}

const activities = {
  grain: lazy(() => import('./GrainTransfer').catch(() => unavailable('grain'))),
  shipwreck: lazy(() => import('./ShipwreckDating').catch(() => unavailable('shipwreck'))),
}

export default function TopicExperimentBody({ kind }: { kind: TopicExperimentKind }) {
  const Activity = activities[kind]
  return (
    <Suspense fallback={<p role="status">正在载入互动…</p>}>
      <Activity />
    </Suspense>
  )
}
