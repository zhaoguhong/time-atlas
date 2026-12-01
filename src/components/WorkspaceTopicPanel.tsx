import { useEffect, useState, type ComponentProps } from 'react'
import type { ReadingArticle } from '../types'
import type { ArticleDirectoryEntry } from '../data/article-runtime'
import { articleUrl } from '../lib/article-url'
import { fetchRecordHtml } from '../lib/record-html'
import TopicPanel from './TopicPanel'

const loaded = new Map<string, ReadingArticle>()
const pending = new Map<string, Promise<ReadingArticle>>()

async function readTopic(id: string) {
  let article: ReadingArticle | undefined
  if (import.meta.env.DEV) {
    article = (await import('../data/articles')).articleById.get(id)
  } else {
    const embedded = document.getElementById('reading-topic')
    if (embedded) {
      try {
        const current = JSON.parse(embedded.textContent ?? '{}').article
        if (current?.id === id) article = current
      } catch {
        // A truncated embed can be recovered from the canonical reading page.
      }
    }
    if (!article)
      article = (await fetchRecordHtml<{ article: ReadingArticle }>(articleUrl(id), 'topic'))
        .article
  }
  if (article?.id !== id || !Array.isArray(article.article?.paragraphs))
    throw new Error('Missing topic article')
  loaded.set(id, article)
  if (loaded.size > 6) loaded.delete(loaded.keys().next().value!)
  return article
}

export default function WorkspaceTopicPanel({
  topic,
  ...props
}: Omit<ComponentProps<typeof TopicPanel>, 'topic'> & { topic: ArticleDirectoryEntry }) {
  const [article, setArticle] = useState(() => loaded.get(topic.id))
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    if (article) return
    let current = true
    let request = pending.get(topic.id)
    if (!request) {
      request = readTopic(topic.id).finally(() => pending.delete(topic.id))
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
  if (article) return <TopicPanel {...props} topic={article} />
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
