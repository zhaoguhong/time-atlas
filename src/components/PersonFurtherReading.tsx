import { BookOpen, ExternalLink } from 'lucide-react'
import type { Person } from '../types'
import wikiUrl from '../data/generated/person-reading-links.json?url'
import { createReadingIndex } from '../hooks/use-reading-index'
import { personReadingLinks, type EncyclopediaIndex } from '../lib/person-reading-links'
import { readingSourceUrl } from '../lib/source-links'

const useEncyclopedia = createReadingIndex(
  wikiUrl,
  (data): data is EncyclopediaIndex =>
    !!data &&
    typeof data === 'object' &&
    !Array.isArray(data) &&
    Object.values(data).every(
      (value) => value && typeof value.title === 'string' && Number.isInteger(value.revision),
    ),
)

export default function PersonFurtherReading({ person }: { person: Person }) {
  const { index, failed, retry } = useEncyclopedia(!!person.wikidata && !!person.revision)
  const links = personReadingLinks(person, index)
  if (!links.length && !failed) return null
  return (
    <section className="person-further-reading" aria-label={`${person.name}的延伸阅读`}>
      <div className="further-reading-heading">
        <h3>
          <BookOpen size={15} aria-hidden="true" /> 延伸阅读
        </h3>
        <span>在新标签页打开</span>
      </div>
      {failed && !links.some((link) => link.kind === '百科介绍') && (
        <button type="button" className="outline-action" onClick={retry}>
          重试加载人物百科链接
        </button>
      )}
      <div className="further-reading-links">
        {links.map((link) => (
          <a
            key={link.url}
            href={readingSourceUrl(link.url)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="further-reading-label">
              <span className="further-reading-kind">{link.kind}</span>
              <span>{link.provider}</span>
            </span>
            <strong>{link.title}</strong>
            <ExternalLink size={15} aria-hidden="true" />
          </a>
        ))}
      </div>
    </section>
  )
}
