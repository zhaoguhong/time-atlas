import { questionFor, topicQuestions, returnChallenge } from '../data/topic-questions'
import { placeUrl } from '../lib/record-url'
import { cityGuides } from '../data/city-guides'
import { useEffect, useState, type Dispatch, type SetStateAction, type MouseEvent } from 'react'
import {
  ArrowRight,
  BookOpen,
  Bookmark,
  ChevronDown,
  Clock3,
  LayoutGrid,
  LibraryBig,
  List,
  ListTree,
  Play,
  RefreshCw,
  Search,
  X,
} from 'lucide-react'
import type { ArticleDirectoryEntry } from '../data/article-runtime'
import {
  featureGroups,
  highlights,
  portraitCovers,
  topicSeries,
  topicSubjects,
} from '../data/topic-highlights'
import { clockPath } from '../data/relocated-readings'
import { activityAnchor, articleUrl, type ArticleTarget } from '../lib/article-url'
import { isStory, storyLinks, storyPath, storyUrl } from '../data/topic-stories'
import { TopicSeriesGuide } from './TopicSeriesGuide'
import {
  forgetStory,
  savedStories,
  storyPositionKey,
  type StoryPosition,
} from '../lib/story-position'
import { prepareQuery } from '../lib/search-text'
import type { ReadingProgress } from '../lib/reading-progress'
import {
  topicDirectoryLayouts,
  directoryFormats,
  standaloneFormat,
  findTopicMatch,
  seriesForQuery,
  type TopicMatch,
  writeTopicDirectoryPreferences,
  type TopicDirectoryPreferences,
} from '../lib/topic-directory'
import '../topic-directory.css'

const layoutIcons = { cards: LayoutGrid, list: List, directory: ListTree }

export default function TopicDirectory({
  topics,
  preferences,
  setPreferences,
  progress,
  onOpen,
  onResume,
}: {
  preferences: TopicDirectoryPreferences
  setPreferences: Dispatch<SetStateAction<TopicDirectoryPreferences>>
  topics: ArticleDirectoryEntry[]
  progress: ReadingProgress
  onOpen: (id: string, target?: ArticleTarget, returnLink?: string) => void
  onResume: (id: string) => void
}) {
  const group = preferences.feature ?? 0
  const featuredTopics = featureGroups[group]
  const [positions, setPositions] = useState(savedStories)
  const [resume] = positions
  function removePosition(entry: StoryPosition) {
    setPositions(forgetStory(entry.id, entry.hash, entry.freeHash))
  }
  useEffect(() => {
    const read = () => setPositions(savedStories())
    const sync = (event: StorageEvent) => {
      if (event.key === storyPositionKey || !event.key) read()
    }
    window.addEventListener('pageshow', read)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener('pageshow', read)
      window.removeEventListener('storage', sync)
    }
  }, [])
  const { layout, query, format, series } = preferences
  const subjects = topicSubjects.filter((name) => topics.some((topic) => topic.subject === name))
  const subject = subjects.includes(preferences.subject) ? preferences.subject : '全部'
  const selection = topicSeries.find((item) => item.name === series)
  const lookup = prepareQuery(query)
  const question = questionFor(lookup.text)
  const order = selection ?? seriesForQuery(lookup)
  const matches = new Map<string, TopicMatch>()
  const matching = topics.filter((topic) => {
    if (
      format === standaloneFormat
        ? !isStory(topic.id)
        : format && !highlights[topic.id]?.formats.some((f) => f === format)
    )
      return false
    if (selection && !selection.topics.includes(topic.id)) return false
    const hit = findTopicMatch(topic, lookup)
    if (!hit) return false
    matches.set(topic.id, hit)
    return true
  })
  matching.sort(
    (a, b) =>
      matches.get(a.id)!.rank - matches.get(b.id)!.rank ||
      (order ? order.topics.indexOf(a.id) - order.topics.indexOf(b.id) : 0),
  )
  const available = matching.filter((topic) => subject === '全部' || topic.subject === subject)
  const outside =
    !available.length && lookup.text && (selection || format || subject !== '全部')
      ? topics.filter((topic) => findTopicMatch(topic, lookup)).length
      : 0
  const alternatives =
    !available.length && !outside && lookup.text
      ? (question?.suggestions ?? lookup.terms)
          .filter((t) => t !== lookup.text && topics.some((topic) => findTopicMatch(topic, t)))
          .slice(0, 3)
      : []
  const filtered = Boolean(query.trim() || subject !== '全部' || format || series)
  const showFeatures = layout === 'cards' && !filtered
  const latest = progress.recent
    .filter((entry) => entry.key.startsWith('topic:'))
    .map((entry) => topics.find((topic) => `topic:${topic.id}` === entry.key))
    .find((topic) => topic !== undefined)

  const sameTopic = !filtered && latest && latest.id === resume?.id

  useEffect(() => writeTopicDirectoryPreferences(preferences), [preferences])
  function update(changes: Partial<TopicDirectoryPreferences>) {
    setPreferences((old) => ({ ...old, ...changes }))
  }
  function reset() {
    setPreferences({ layout, query: '', subject: '全部', feature: preferences.feature })
  }
  function searchAll(event: MouseEvent<HTMLButtonElement>, text: string) {
    const directory = event.currentTarget.closest('.topic-directory')
    update({ query: text, subject: '全部', series: undefined, format: undefined })
    requestAnimationFrame(() => {
      // The button is gone. Keep keyboard users with the answer, or the
      // first matching title for an ordinary keyword.
      const result = directory?.querySelector<HTMLElement>(
        '.topic-answer, .topic-directory-item .tour-card',
      )
      result?.focus({ preventScroll: true })
      result?.scrollIntoView({ block: 'nearest' })
    })
  }
  function openLink(event: MouseEvent<HTMLAnchorElement>, id: string, target?: ArticleTarget) {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    const link = event.currentTarget
    onOpen(id, target, event.detail === 0 ? link.id || link.href : undefined)
  }

  function renderTopic(topic: ArticleDirectoryEntry) {
    const reading = topic.readingStats
    const position = positions.find((p) => p.id === topic.id)
    const hit = matches.get(topic.id)!
    const section =
      hit.section && hit.section.paragraph === topic.directorySection?.paragraph
        ? topic.directorySection
        : hit.section
          ? {
              paragraph: hit.section.paragraph,
              question: hit.event
                ? '相关史事 · ' + hit.event
                : (hit.section.supplement ? '选读 · ' : '读这一节 · ') + hit.section.title,
            }
          : !lookup.text
            ? topic.directorySection
            : undefined
    const entry = highlights[topic.id]
    const portrait = portraitCovers[topic.id]
    const cover =
      (showFeatures && featuredTopics.find((f) => f.id === topic.id)?.pairedCover) ||
      topic.cover?.src
    const saved = progress.topics[topic.guideId ?? topic.id]
    const readCount = new Set(
      saved?.read.filter((step) => step >= 0 && step < (topic.relatedEventIds?.length ?? 0)),
    ).size
    return (
      <article className="topic-directory-item" key={topic.id}>
        <div className="topic-directory-summary">
          {layout !== 'directory' && (
            <picture className="topic-directory-cover" data-topic={topic.id} aria-hidden="true">
              {portrait && (
                <source
                  media={layout === 'list' ? '(max-width: 700px)' : '(max-width: 570px)'}
                  srcSet={import.meta.env.BASE_URL + 'images/topic-films/' + portrait}
                />
              )}
              {topic.cover && cover && (
                <img
                  className="topic-cover-image"
                  onError={
                    portrait
                      ? (event) =>
                          event.currentTarget.previousElementSibling?.removeAttribute('srcset')
                      : undefined
                  }
                  src={
                    /^(https?:|data:|blob:|\/)/.test(cover)
                      ? cover
                      : `${import.meta.env.BASE_URL}${cover}`
                  }
                  alt=""
                  width={topic.cover.width}
                  height={topic.cover.height}
                  loading="lazy"
                  decoding="async"
                />
              )}
            </picture>
          )}
          <span className="topic-directory-card-body">
            <span className="topic-directory-meta">
              <span>
                {order && (
                  <b className="topic-ordinal">
                    {String(order.topics.indexOf(topic.id) + 1).padStart(2, '0')}
                  </b>
                )}
                {topic.subject} · {format || entry.formats[0]}
              </span>
              <span className="topic-directory-duration">
                <Clock3 size={13} />
                {reading.minutes} 分钟
              </span>
            </span>
            <a
              href={articleUrl(topic.id)}
              className="tour-card"
              aria-label={`阅读专题：${topic.name}${topic.question && !topic.name.includes(topic.question) ? ' · ' + topic.question : ''}`}
              aria-describedby={`topic-description-${topic.id}`}
              onClick={(event) => openLink(event, topic.id)}
            >
              <strong className="topic-directory-title">
                {topic.name.endsWith('？') || entry.formats[0] === '人文故事'
                  ? topic.name
                  : (topic.question ?? topic.name)}
              </strong>
            </a>
            <span className="topic-directory-description" id={`topic-description-${topic.id}`}>
              {topic.description}
            </span>
          </span>
        </div>
        <div className="topic-directory-actions">
          <a
            className="story-action"
            id={'topic-action-' + topic.id}
            href={
              isStory(topic.id)
                ? storyUrl(topic.id, hit.scene?.number, hit.scene?.preset)
                : articleUrl(topic.id) + '#' + activityAnchor(topic.id)
            }
            onClick={
              isStory(topic.id) ? undefined : (event) => openLink(event, topic.id, 'activity')
            }
          >
            <span>
              {hit.scene?.preset === returnChallenge
                ? '挑战百日撤军'
                : hit.scene
                  ? '第' + hit.scene.number + '幕 · ' + hit.scene.title
                  : entry.action}
            </span>
            <ArrowRight size={15} />
            {!!readCount && (
              <span className="topic-directory-progress">
                史事已读 {readCount} / {topic.relatedEventIds?.length}
              </span>
            )}
          </a>
          {topic.id === 'age-of-exploration' && (
            <a className="topic-inline-action" href={import.meta.env.BASE_URL + clockPath}>
              试着测出经度
            </a>
          )}
          {topic.id === 'buddhist-texts-and-networks' && (
            <a className="topic-inline-action" href={articleUrl(topic.id) + '#diamond-scroll'}>
              展开《金刚经》
            </a>
          )}
          {topic.id === 'marching-army' && !hit.scene && (
            <a className="topic-inline-action" href={storyUrl('marching-army', 5, returnChallenge)}>
              挑战百日撤军
            </a>
          )}
          {entry.inlineAction && format !== standaloneFormat && (
            <a
              className="topic-inline-action"
              href={articleUrl(topic.id) + '#' + activityAnchor(topic.id)}
              onClick={(event) => openLink(event, topic.id, 'activity')}
            >
              {entry.inlineAction}
            </a>
          )}
        </div>
        {position && (
          <div className="topic-saved-scene">
            <a href={import.meta.env.BASE_URL + storyPath(position.id) + '#' + position.hash}>
              <Play size={13} />
              从第{position.scene}幕继续
              <span>{topic.storyScenes?.[position.scene - 1]?.title}</span>
            </a>
            <button
              type="button"
              aria-label={'清除《' + storyLinks[position.id].title + '》的互动进度'}
              title="清除本篇互动进度"
              onClick={() => removePosition(position)}
            >
              <X size={15} />
            </button>
          </div>
        )}
        {section && (
          <a
            className="topic-directory-section-link"
            onClick={(event) => openLink(event, topic.id, section.paragraph)}
            href={articleUrl(topic.id) + '#topic-paragraph-' + section.paragraph}
          >
            <Bookmark size={14} />
            {section.question}
          </a>
        )}
        {hit.formerTitle && (
          <span className="topic-former-title">收录旧题 · {hit.formerTitle}</span>
        )}
      </article>
    )
  }

  return (
    <div
      className="tours-panel topic-directory"
      data-topic-layout={layout}
      data-single-result={!!lookup.text && available.length === 1}
    >
      <div className="topic-directory-heading">
        <h1>历史专题</h1>
        <button
          type="button"
          className="topic-show-stories"
          aria-pressed={format === standaloneFormat}
          onClick={() =>
            update({ format: format === standaloneFormat ? undefined : standaloneFormat })
          }
        >
          <Play size={14} />
          {standaloneFormat}
          <span>{topics.filter((topic) => isStory(topic.id)).length}</span>
        </button>
        <label className="topic-series">
          <LibraryBig size={17} />
          <span>{series || '浏览系列'}</span>
          <ChevronDown size={14} />
          <select
            aria-label="专题系列"
            value={series ?? ''}
            onChange={(event) => {
              const series = event.target.value
              update(
                series
                  ? { series, subject: '全部', query: '', format: undefined }
                  : { series: undefined },
              )
            }}
          >
            <option value="">全部系列</option>
            {topicSeries.map((item) => (
              <option key={item.name} value={item.name}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      {showFeatures && (
        <section className="topic-directory-selection" aria-label="精选专题">
          {featuredTopics.map(({ id, image, art, title, label }) => (
            <a
              key={id}
              className="topic-feature"
              id={'topic-feature-' + id}
              aria-label={
                title.join('') +
                ' · ' +
                label +
                ' · ' +
                highlights[id].formats[0] +
                ' · ' +
                highlights[id].action
              }
              data-topic={id}
              href={
                isStory(id)
                  ? import.meta.env.BASE_URL + storyPath(id)
                  : articleUrl(id) + '#' + activityAnchor(id)
              }
              onClick={isStory(id) ? undefined : (event) => openLink(event, id, 'activity')}
            >
              <img
                alt=""
                src={import.meta.env.BASE_URL + 'images/topic-films/' + (art ?? image)}
                onError={
                  art
                    ? (event) => {
                        if (event.currentTarget.getAttribute('src')?.endsWith(art))
                          event.currentTarget.src =
                            import.meta.env.BASE_URL + 'images/topic-films/' + image
                      }
                    : undefined
                }
              />
              <span className="topic-feature-meta">
                {label} <i /> {highlights[id].formats[0]}
              </span>
              <strong>
                {title.map((line) => (
                  <span key={line}>{line}</span>
                ))}
              </strong>
              <span className="topic-feature-action">
                {highlights[id].action}
                <ArrowRight size={16} />
              </span>
            </a>
          ))}
          <div className="topic-next-group">
            <button
              type="button"
              onClick={() => update({ feature: (group + 1) % featureGroups.length })}
              aria-label="换一组精选专题"
              title="换一组精选专题"
            >
              <RefreshCw size={15} aria-hidden="true" />
              <span>换一组</span>
            </button>
            <span role="status">
              第 {group + 1} 组，共 {featureGroups.length} 组。
              {featuredTopics.map((t) => t.title.join('')).join('、')}
            </span>
          </div>
        </section>
      )}

      {resume && available.some((entry) => entry.id === resume.id) && (
        <section
          className="topic-directory-resume story-resume"
          data-combined={!!sameTopic}
          aria-label="上次的互动专题"
        >
          <Play size={17} />
          <strong>{storyLinks[resume.id].title}</strong>
          <a href={import.meta.env.BASE_URL + storyPath(resume.id) + '#' + resume.hash}>
            {storyLinks[resume.id].format === '互动推演' ? '继续推演' : '继续观看'} · 第
            {resume.scene}幕 <ArrowRight size={15} />
          </a>
          {sameTopic && (
            <button className="story-resume-reading" onClick={() => onResume(latest.id)}>
              继续阅读 <ArrowRight size={15} />
            </button>
          )}
          <button
            aria-label="清除上次的互动进度"
            title="清除上次的互动进度"
            onClick={() => removePosition(resume)}
          >
            <X size={15} />
          </button>
        </section>
      )}
      {latest && !filtered && !sameTopic && (
        <section className="topic-directory-resume" aria-label="继续上次的专题">
          <BookOpen size={20} strokeWidth={1.5} />
          <strong>{latest.name}</strong>
          <button onClick={() => onResume(latest.id)}>
            继续阅读 <ArrowRight size={15} />
          </button>
        </section>
      )}

      <div className="topic-directory-search-row">
        <div className="topic-directory-subjects" role="group" aria-label="按分类浏览专题">
          {['全部', ...subjects].map((name) => (
            <button
              key={name}
              aria-pressed={subject === name}
              onClick={() => update({ subject: name })}
            >
              {name === '全部' ? '全部专题' : name}
              <span aria-hidden="true">
                {matching.filter((topic) => name === '全部' || topic.subject === name).length}
              </span>
            </button>
          ))}
        </div>
        <label className="topic-directory-search">
          <Search size={17} />
          <input
            type="search"
            aria-label="搜索历史专题"
            placeholder="搜问题、人物或地点"
            value={query}
            onChange={(event) => update({ query: event.target.value })}
          />
          {query && (
            <button aria-label="清除专题搜索" onClick={() => update({ query: '' })}>
              <X size={16} />
            </button>
          )}
        </label>
        <select
          aria-label="专题分类"
          className="topic-directory-subject"
          value={subject}
          onChange={(event) => update({ subject: event.target.value })}
        >
          <option value="全部">全部专题</option>
          {subjects.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </div>
      <div className="topic-directory-toolbar">
        <select
          aria-label="体验形式"
          value={format ?? ''}
          onChange={(event) => update({ format: event.target.value || undefined })}
        >
          <option value="">全部形式</option>
          {directoryFormats.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
        <p role="status" aria-live="polite">
          {filtered ? '找到 ' : '共 '}
          <strong>{available.length}</strong> 篇
        </p>
        {filtered && (
          <button className="topic-directory-reset" onClick={reset} aria-label="清除全部筛选">
            <X size={14} />
            <span>清除全部筛选</span>
          </button>
        )}
        <div className="topic-directory-layouts" role="group" aria-label="专题展示方式">
          {topicDirectoryLayouts.map((item) => {
            const Icon = layoutIcons[item.id]
            return (
              <button
                key={item.id}
                aria-label={item.label}
                title={item.label}
                aria-pressed={layout === item.id}
                onClick={() => update({ layout: item.id })}
              >
                <Icon size={16} />
                <span>{item.label}</span>
              </button>
            )
          })}
        </div>
      </div>
      {!filtered && (
        <details className="topic-ask">
          <summary>
            从问题出发 <span>长江是屏障，还是水路？</span>
            <ChevronDown size={15} />
          </summary>
          <div>
            {topicQuestions
              .filter((q) => q.topic)
              .map((q) => (
                <button type="button" key={q.title} onClick={(event) => searchAll(event, q.title)}>
                  {q.title}
                </button>
              ))}
          </div>
        </details>
      )}
      {question && question.scope !== '待补' && (
        <div className="topic-answer" role="status" tabIndex={-1}>
          <h2>{question.title}</h2>
          {question.scope && <strong>相关案例</strong>}
          {question.note}
          {question.places?.map((id) => (
            <a key={id} href={placeUrl(id)}>
              读{cityGuides[id].city} <ArrowRight size={13} />
            </a>
          ))}
        </div>
      )}
      {order && available.length === order.topics.length && (
        <TopicSeriesGuide
          key={order.slug}
          series={order}
          image={'images/topic-films/previews/' + available[0].id + '-2.webp'}
        />
      )}
      {available.length ? (
        layout === 'directory' && !order ? (
          <div className="topic-directory-groups">
            {subjects.map((name) => {
              const entries = available.filter((topic) => topic.subject === name)
              return entries.length ? (
                <section key={name} className="topic-directory-group" aria-label={name}>
                  <h2>
                    {name}
                    <span>{entries.length} 篇</span>
                  </h2>
                  <div className="topic-directory-entries">{entries.map(renderTopic)}</div>
                </section>
              ) : null
            })}
          </div>
        ) : (
          <div className="topic-directory-entries">{available.map(renderTopic)}</div>
        )
      ) : (
        <div className="topic-directory-empty">
          <BookOpen size={27} strokeWidth={1.2} />
          <p>
            {question?.scope === '待补'
              ? question.note
              : outside
                ? '当前筛选范围内没有匹配项。全部专题中有 ' + outside + ' 篇符合搜索条件。'
                : '没有找到匹配的专题。'}
          </p>
          {outside > 0 && (
            <button onClick={(event) => searchAll(event, query)}>在全部专题中搜索</button>
          )}
          {alternatives.map((t) => (
            <button key={t} onClick={(event) => searchAll(event, t)}>
              只查“{t}”
            </button>
          ))}
          <button onClick={reset}>
            查看全部专题 <ArrowRight size={15} />
          </button>
        </div>
      )}
    </div>
  )
}
