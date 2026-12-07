import { lazy, Suspense } from 'react'
import { ArrowUpRight, ChevronDown } from 'lucide-react'
import { articleSlug } from '../data/article-slugs'
import { activityByTopic, type ArticleActivity } from '../data/article-activities'
import TopicExperimentBody from './TopicExperimentBody'

function MissingActivity({ topicId }: { topicId: string }) {
  return (
    <div role="alert">
      <p>{activityByTopic.get(topicId)?.fallback}</p>
      <a href={import.meta.env.BASE_URL + 'topics/' + articleSlug(topicId) + '/'}>重新载入专题</a>
    </div>
  )
}

const groups = {
  letter: lazy(() => import('./SogdianLetter').catch(() => ({ default: MissingActivity }))),
  civic: lazy(() => import('./CivicActivity').catch(() => ({ default: MissingActivity }))),
  inquiry: lazy(() => import('./InquiryActivity').catch(() => ({ default: MissingActivity }))),
  lab: lazy(() => import('./HistoryLab').catch(() => ({ default: MissingActivity }))),
}

export default function ArticleActivityFigure({
  activity,
  opened,
  mounted,
  onToggle,
  sectionId = 'topic-activity',
}: {
  activity: ArticleActivity
  opened: boolean
  mounted: boolean
  onToggle: () => void
  sectionId?: string
}) {
  const { experiment } = activity
  const Activity = activity.group !== 'experiment' && groups[activity.group]
  const toggleId = sectionId === 'topic-activity' ? 'topic-activity-toggle' : `${sectionId}-toggle`
  const bodyId = sectionId === 'topic-activity' ? 'topic-activity-body' : `${sectionId}-body`
  return (
    <section
      id={sectionId}
      tabIndex={-1}
      className="topic-experiment"
      data-article-block={
        experiment ? 'experiment-' + experiment.kind : 'activity-' + activity.topicId
      }
      aria-label={activity.title}
    >
      <div className="topic-experiment-actions">
        <button
          type="button"
          id={toggleId}
          aria-controls={bodyId}
          aria-expanded={opened}
          onClick={onToggle}
        >
          <ChevronDown size={17} aria-hidden="true" />
          {experiment?.entryLabel ?? activity.title}
        </button>
        {experiment && (
          <a
            href={import.meta.env.BASE_URL + experiment.path}
            aria-label={'单独打开：' + experiment.title}
          >
            单独打开 <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        )}
      </div>
      <div id={bodyId} hidden={!opened}>
        {mounted && (
          <>
            <p className="topic-activity-prompt">{activity.prompt}</p>
            {experiment && <TopicExperimentBody kind={experiment.kind} />}
            {Activity && (
              <Suspense fallback={<p role="status">正在载入互动…</p>}>
                <Activity topicId={activity.topicId} />
              </Suspense>
            )}
          </>
        )}
      </div>
    </section>
  )
}
