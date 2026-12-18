import { ArrowRight } from 'lucide-react'
import { useMemo } from 'react'
import { useReadingCatalog } from '../data/catalog-context'
import { cityGuides } from '../data/city-guides'
import { eventAtPlace } from '../lib/exploration'
import { placeUrl } from '../lib/record-url'
import { placeNames } from '../lib/search-places'
import { matchesFields, prepareQuery } from '../lib/search-text'
import ReadingLink from './ReadingLink'

export default function PlaceDirectory({
  query,
  onQuery,
  onPlace,
}: {
  query: string
  onQuery: (query: string) => void
  onPlace: (id: string) => void
}) {
  const { events } = useReadingCatalog()
  const entries = useMemo(
    () =>
      placeNames.map(({ record, names }) => ({
        place: record,
        names,
        count: events.filter((event) => eventAtPlace(event, record)).length,
      })),
    [events],
  )
  const prepared = prepareQuery(query)
  const result = entries.filter(({ names }) => matchesFields(names, prepared))
  return (
    <section className="places-panel">
      <span className="eyebrow">从熟悉的地方开始</span>
      <h2>沿着地点读历史</h2>
      <p>从一座城的几段往事读起，或查找这里发生过的事件和有记载的人物行迹。</p>
      <input
        type="search"
        value={query}
        onChange={(event) => onQuery(event.target.value)}
        placeholder="查找古今地名，如汴京、开封"
        aria-label="查找地点档案"
      />
      {!prepared.text && (
        <>
          <h3 id="place-guides-title">城市导读</h3>
          <nav className="place-sections" aria-labelledby="place-guides-title">
            {Object.entries(cityGuides).map(([id, guide]) => (
              <a key={id} href={placeUrl(id) + '#city-guide'}>
                {guide.city}
                <small>{guide.stops.length} 站</small>
              </a>
            ))}
          </nav>
        </>
      )}
      <h3>
        <span role="status">
          {prepared.text ? '匹配地点' : '全部地点'} · {result.length}
        </span>
      </h3>
      {!result.length && <p>暂无匹配的地点档案。可以试试另一个地名，或用顶栏搜索相关史事。</p>}
      <div className="place-directory">
        {result.map(({ place, count }) => (
          <ReadingLink
            href={placeUrl(place.id)}
            key={place.id}
            onNavigate={() => onPlace(place.id)}
          >
            <strong>{place.name}</strong>
            <small>{place.modern}</small>
            <span>{count} 件相关事件</span>
            <ArrowRight size={15} />
          </ReadingLink>
        ))}
      </div>
    </section>
  )
}
