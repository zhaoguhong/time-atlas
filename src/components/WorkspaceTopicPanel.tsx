import { useEffect, useState, type ComponentProps } from 'react'
import type { ReadingArticle } from '../types'
import type { ArticleDirectoryEntry } from '../data/article-runtime'
import { articleUrl } from '../lib/article-url'
import { fetchRecordHtml } from '../lib/record-html'
import type TopicPanel from './TopicPanel'

type TopicPage = Pick<ComponentProps<typeof TopicPanel>, 'topic' | 'routes'>
type LoadedTopic = TopicPage & { Panel: typeof TopicPanel }
const loaded = new Map<string, LoadedTopic>()
const pending = new Map<string, Promise<LoadedTopic>>()

function valid(page: TopicPage | undefined, id: string) {
  return (
    page?.topic?.id === id &&
    Array.isArray(page.topic.article?.paragraphs) &&
    Array.isArray(page.routes)
  )
}
async function readTopic(id: string): Promise<TopicPage> {
  if (import.meta.env.DEV) {
    const [{ articleById }, { topicRouteById }] = await Promise.all([
      import('../data/articles'),
      import('../data/topic-routes'),
    ])
    const topic = articleById.get(id)
    if (!topic) throw new Error('Unknown topic')
    return { topic, routes: (topic.routeIds ?? []).flatMap((key) => topicRouteById.get(key) ?? []) }
  }
  const embedded = document.getElementById('reading-topic')
  if (embedded) {
    try {
      const { article: topic, routes } = JSON.parse(embedded.textContent ?? '{}')
      if (valid({ topic, routes }, id)) return { topic, routes }
    } catch {
      // A truncated embed can be recovered from the canonical reading page.
    }
  }
  const { article: topic, routes } = await fetchRecordHtml<{
    article: ReadingArticle
    routes: TopicPage['routes']
  }>(articleUrl(id), 'topic')
  if (!valid({ topic, routes }, id)) throw new Error('Missing topic article')
  return { topic, routes }
}

async function loadTopic(id: string) {
  const [page, { default: Panel }] = await Promise.all([readTopic(id), import('./TopicPanel')])
  const result = { ...page, Panel }
  loaded.set(id, result)
  if (loaded.size > 6) loaded.delete(loaded.keys().next().value!)
  return result
}

export default function WorkspaceTopicPanel({
  topic,
  ...props
}: Omit<ComponentProps<typeof TopicPanel>, 'topic' | 'routes'> & { topic: ArticleDirectoryEntry }) {
  const [article, setArticle] = useState(() => loaded.get(topic.id))
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    if (article) return
    let current = true
    let request = pending.get(topic.id)
    if (!request) {
      request = loadTopic(topic.id).finally(() => pending.delete(topic.id))
      pending.set(topic.id, request)
    }
    void request.then(
      (next) => current && setArticle(next),
      () => current && setFailed(true),
    )
    return () => {
      current = false
    }
  }, [topic.id, attempt, article])
  if (article) return <article.Panel {...props} topic={article.topic} routes={article.routes} />
  return (
    <article className="reading-status">
      <h2>{topic.name}</h2>
      <p>{topic.description}</p>
      <p role="status">{failed ? '专题正文暂时未能载入。' : '正在载入专题正文…'}</p>
      {failed && (
        <button
          className="outline-action"
          onClick={() => {
            setFailed(false)
            setAttempt(attempt + 1)
          }}
        >
          重试
        </button>
      )}
      <button className="outline-action" onClick={props.onLibrary}>
        返回专题目录
      </button>
    </article>
  )
}
