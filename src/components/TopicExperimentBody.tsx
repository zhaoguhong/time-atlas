import { lazy, Suspense, useLayoutEffect, useRef } from 'react'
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
  clock: lazy(() => import('./ClockExperiment').catch(() => unavailable('clock'))),
  grain: lazy(() => import('./GrainTransfer').catch(() => unavailable('grain'))),
  shipwreck: lazy(() => import('./ShipwreckDating').catch(() => unavailable('shipwreck'))),
}

/** The same fallback is used for full-page tools and inline activities. */
export function ActivityLoading() {
  const message = useRef<HTMLParagraphElement>(null)
  useLayoutEffect(() => {
    const activity = message.current?.closest<HTMLElement>('.topic-experiment')
    const panel = activity?.closest<HTMLElement>('.panel-scroll')
    if (!activity || !panel) return
    return () => {
      // Suspense removes the placeholder before mounting the lazy controls.
      // Someone may already be reading (or clicking) much further down.
      const bottom = activity.getBoundingClientRect().bottom
      if (bottom > panel.getBoundingClientRect().top || !activity.offsetHeight) return
      queueMicrotask(() => {
        if (
          !activity.isConnected ||
          !activity.offsetHeight ||
          !activity.querySelector('[aria-expanded="true"]')
        )
          return
        // Native scroll anchoring may have covered all or part of the change.
        const remaining = activity.getBoundingClientRect().bottom - bottom
        if (Math.abs(remaining) > 1) panel.scrollTop += remaining
      })
    }
  }, [])
  return (
    <p ref={message} role="status">
      正在载入互动…
    </p>
  )
}

export default function TopicExperimentBody({ kind }: { kind: TopicExperimentKind }) {
  const Activity = activities[kind]
  return (
    <Suspense fallback={<ActivityLoading />}>
      <Activity />
    </Suspense>
  )
}
