import { useEffect, useRef } from 'react'
import { ChevronRight, X } from 'lucide-react'
import { trackCollections } from '../lib/track-atlas'
import { trackHref } from '../lib/track-links'
import { shortMapLabel } from '../lib/map-labels'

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
  onChange,
}: {
  pair: string[]
  onChange: (pair?: string[]) => void
}) {
  const title = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    title.current?.focus({ preventScroll: true })
  }, [])
  const routes = pair.map((id) => people.find((c) => c.personId === id)!.routes[0])
  const labels = routes.map((route) => new Set(route.stops.map((stop) => shortMapLabel(stop.name))))
  const shared = [...labels[0]].filter((place) => labels[1].has(place))
  function records(place?: string) {
    return (
      <div className="pair-row">
        {routes.map((route, i) => (
          <div key={route.id}>
            {!place && <strong>{route.name}</strong>}
            {route.stops
              .filter((stop) => {
                const name = shortMapLabel(stop.name)
                return place ? name === place : !shared.includes(name)
              })
              .map((stop) => (
                <a
                  key={stop.id}
                  href={trackHref('person-' + pair[i], import.meta.env.BASE_URL, route.id, stop.id)}
                >
                  <small>
                    {stop.dateLabel} · {stop.name}
                  </small>
                  <span>
                    {stop.activity}
                    <ChevronRight size={14} />
                  </span>
                </a>
              ))}
          </div>
        ))}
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
            <select
              value={pair[i]}
              aria-label={i ? '人物二' : '人物一'}
              onChange={(e) => onChange(pair.map((id, j) => (i === j ? e.target.value : id)))}
            >
              {people
                .filter((c) => c.personId !== pair[1 - i])
                .map((c) => (
                  <option key={c.id} value={c.personId}>
                    {c.routes[0].name.replace(/行迹$/, '')}
                  </option>
                ))}
            </select>
            <small>
              {route.period} · {route.stops.length} 条记录
            </small>
          </label>
        ))}
      </div>
      <p>按年谱中的地名对读，同名地点的具体位置和年代可能不同。各站可点开查看出处。</p>
      <h3>两人年谱中都出现的地名 · {shared.length}</h3>
      {!shared.length && <p>当前收录的两份年谱中没有同名地点。</p>}
      {shared.map((place) => (
        <div className="pair-group" key={place}>
          <strong>{place}</strong>
          {records(place)}
        </div>
      ))}
      <h3>各自年谱中的其他地点</h3>
      {records()}
    </section>
  )
}
