import { useEffect, useLayoutEffect, useRef } from 'react'
import { ChevronDown, ChevronRight, X } from 'lucide-react'
import type { TopicRouteStop } from '../data/topic-routes'
import { comparePersonTracks } from '../lib/person-track-comparison'
import { trackCollections } from '../lib/track-atlas'
import { trackHref } from '../lib/track-links'
import '../person-track-comparison.css'

const people = trackCollections.filter((c) => c.personId)
export function readPair(value: string | null) {
  const ids = value?.split(',')
  return ids?.length === 2 &&
    ids[0] !== ids[1] &&
    ids.every((id) => people.some((c) => c.personId === id))
    ? ids
    : undefined
}

export default function PersonTrackComparison({
  pair,
  matchCity = false,
  onChange,
}: {
  pair: string[]
  matchCity?: boolean
  onChange: (pair?: string[], matchCity?: boolean) => void
}) {
  const title = useRef<HTMLHeadingElement>(null)
  useLayoutEffect(() => {
    const heading = title.current!
    const directory = heading.closest('.track-directory')
    const results = heading.closest('.person-track-comparison')?.querySelector('h3')
    if (
      directory &&
      results &&
      results.getBoundingClientRect().bottom > directory.getBoundingClientRect().bottom
    )
      heading.scrollIntoView({ block: 'start' })
  }, [pair])
  useEffect(() => {
    title.current?.focus({ preventScroll: true })
  }, [])
  const routes = pair.map((id) => people.find((c) => c.personId === id)!.routes[0])
  const { cities, available, names, other } = comparePersonTracks(routes, matchCity)
  function records(columns: TopicRouteStop[][], grouped = false) {
    return (
      <div className="pair-row">
        {routes.map((route, i) => (
          <div key={route.id} role="group" aria-label={route.name}>
            <b className="pair-person">{grouped ? route.name.replace(/行迹$/, '') : route.name}</b>
            {columns[i].map((stop) => (
              <a
                key={stop.id}
                href={trackHref('person-' + pair[i], import.meta.env.BASE_URL, route.id, stop.id)}
              >
                <small>
                  <span className="pair-year">
                    {stop.dateLabel}
                    <i> · </i>
                  </span>
                  {stop.name}
                </small>
                <span className="pair-activity">
                  {stop.activity}
                  <ChevronRight size={14} aria-hidden="true" />
                </span>
              </a>
            ))}
          </div>
        ))}
      </div>
    )
  }
  function group({ name, columns }: (typeof names)[number]) {
    return (
      <div className="pair-group" key={name} role="group" aria-label={name}>
        <strong>{name}</strong>
        {records(columns, true)}
      </div>
    )
  }
  return (
    <section className="person-track-comparison">
      <header>
        <h2 ref={title} tabIndex={-1}>
          人物行迹对读
        </h2>
        <button onClick={() => onChange()}>
          结束对读
          <X size={14} />
        </button>
      </header>
      <div className="pair-row">
        {routes.map((route, i) => (
          <label key={i}>
            <span className="pair-select">
              <select
                value={pair[i]}
                aria-label={i ? '人物二' : '人物一'}
                onChange={(e) =>
                  onChange(
                    pair.map((id, j) => (i === j ? e.target.value : id)),
                    matchCity,
                  )
                }
              >
                {people
                  .filter((c) => c.personId !== pair[1 - i])
                  .map((c) => (
                    <option key={c.id} value={c.personId}>
                      {c.routes[0].name.replace(/行迹$/, '')}
                    </option>
                  ))}
              </select>
              <ChevronDown size={16} aria-hidden="true" />
            </span>
            <small className="pair-period">
              {route.period}
              <i> · </i>
              <span>{route.stops.length} 条记录</span>
            </small>
          </label>
        ))}
      </div>
      <div className="pair-options">
        <div role="group" aria-label="对读方式" className="pair-match">
          <button aria-pressed={!matchCity} onClick={() => onChange(pair, false)}>
            同名地点
          </button>
          <button aria-pressed={matchCity} onClick={() => onChange(pair, true)}>
            同城异名
            {!!available && <span aria-hidden="true">{available}</span>}
          </button>
        </div>
        {!available && (
          <button
            onClick={() => {
              onChange(['sushi', 'liqingzhao'], true)
              title.current?.focus({ preventScroll: true })
            }}
          >
            试读苏轼与李清照
            <ChevronRight size={14} aria-hidden="true" />
          </button>
        )}
      </div>
      <p role="status">
        {matchCity
          ? available
            ? '按今天的城市归组，各站保留年谱里的原名。'
            : '这两份年谱中暂未找到可对照的同城异名。'
          : '按年谱里相同的地名对读。'}
        同名或同城，年代和位置可能不同，不能据此推断两人相遇。点开各站查出处。
      </p>
      {cities.length > 0 && (
        <>
          <h3>同一城市的不同地名 · {cities.length}</h3>
          {cities.map(group)}
        </>
      )}
      {(!cities.length || names.length > 0) && (
        <>
          <h3>两人年谱中都出现的地名 · {names.length}</h3>
          {!names.length && <p>当前收录的两份年谱中没有同名地点。</p>}
          {names.map(group)}
        </>
      )}
      <h3>各自年谱中的其他地点</h3>
      {records(other)}
    </section>
  )
}
