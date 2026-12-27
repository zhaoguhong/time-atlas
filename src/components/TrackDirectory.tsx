import PersonTrackComparison, { readPair } from './PersonTrackComparison'
import { lastTrackStop } from '../lib/track-progress'
import {
  ArrowRight,
  GitCompareArrows,
  Compass,
  History,
  ChevronRight,
  MapPin,
  Search,
  X,
} from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from 'react'
import {
  searchTracks,
  trackCategoryLabels,
  trackCollections,
  trackCountLabel,
  trackResultScope,
  type TrackResult,
  type TrackCategory,
} from '../lib/track-atlas'
import { trackHref } from '../lib/track-links'
import { TrackThumbnail } from './TrackThumbnail'
import '../track-directory.css'

const directoryUrl = `${import.meta.env.BASE_URL}tracks/`
const categories: TrackCategory[] = ['people', 'voyages', 'trade']
const periods = [
  { id: 'bce', label: '公元前', from: -Infinity, to: -1 },
  { id: '1-500', label: '1—5世纪', from: 1, to: 500 },
  { id: '501-1000', label: '6—10世纪', from: 501, to: 1000 },
  { id: '1001-1500', label: '11—15世纪', from: 1001, to: 1500 },
  { id: '1501-2000', label: '16—20世纪', from: 1501, to: 2000 },
]
const allRegions = [...new Set(trackCollections.flatMap(({ regions }) => regions))]
const previewSizes = { people: 3, voyages: 4, trade: 3 }
const categoryCounts = Object.fromEntries(
  categories.map((category) => [
    category,
    trackCollections.filter((collection) => collection.category === category).length,
  ]),
)

type Filters = {
  category: TrackCategory | 'all'
  q: string
  period: string
  region: string
  theme: string
  pair?: string[]
  matchCity?: boolean
}
const themes = [
  { name: '求学', ids: ['person-xuanzang', 'person-simaqian', 'person-wangyangming'] },
  { name: '贬谪', ids: ['person-sushi', 'person-q318998', 'person-q313324', 'person-linzexu'] },
  { name: '出使', ids: ['person-zhangqian', 'person-zhenghe', 'zheng-he-voyages'] },
  {
    name: '航海',
    ids: ['zheng-he-voyages', 'age-of-exploration', 'ganjin-crossing', 'manila-galleons'],
  },
  { name: '贸易', ids: ['silk-road', 'tea-horse-road', 'manila-galleons'] },
  { name: '考察', ids: ['person-xuxiake', 'person-category-person-darwin', 'person-simaqian'] },
]
const initialFilters: Filters = { category: 'all', q: '', period: '', region: '', theme: '' }

function readFilters(): Filters {
  const params = new URLSearchParams(location.search)
  const category = categories.find((item) => item === params.get('category')) ?? 'all'
  return {
    category,
    pair: readPair(params.get('pair')),
    matchCity: params.get('match') === 'city',
    theme: themes.find((t) => t.name === params.get('theme'))?.name ?? '',
    q: params.get('q') ?? '',
    period: periods.find((item) => item.id === params.get('period'))?.id ?? '',
    region: allRegions.find((item) => item === params.get('region')) ?? '',
  }
}

function filterUrl(filters: Filters) {
  const params = new URLSearchParams()
  if (filters.category !== 'all') params.set('category', filters.category)
  if (filters.pair) params.set('pair', filters.pair.join(','))
  if (filters.pair && filters.matchCity) params.set('match', 'city')
  if (filters.theme) params.set('theme', filters.theme)
  if (filters.q) params.set('q', filters.q)
  if (filters.period) params.set('period', filters.period)
  if (filters.region) params.set('region', filters.region)
  return directoryUrl + (params.size ? `?${params}` : '')
}

function matchesPeriod(result: TrackResult, period: (typeof periods)[number]) {
  const { years } = trackResultScope(result)
  return years[0] <= period.to && years[1] >= period.from
}

function TrackCard({ collection, route, stop }: TrackResult) {
  const { category, routes } = collection
  const title = stop?.activity ?? stop?.name ?? route?.name ?? collection.title
  const places = stop
    ? [stop.name]
    : route
      ? [...new Set(route.stops.map((stop) => stop.name.split(/[·（(]/u)[0].trim()))].slice(0, 3)
      : collection.places
  const size = stop
    ? '地点记录'
    : route
      ? `${route.stops.length} ${route.portsOnly ? '处到访' : '站'}`
      : trackCountLabel(collection)
  const voyages =
    category === 'voyages' && !route
      ? routes
          .filter((item) => !item.parentRouteId)
          .map((item) => item.name.replace(/^郑和船队/, '').split('：')[0])
      : []
  const href = trackHref(collection.id, import.meta.env.BASE_URL, route?.id, stop?.id)
  const context = stop
    ? route?.name
    : route
      ? collection.title
      : (collection.description ?? voyages.join(' · '))

  return (
    <a className="track-card" data-category={category} href={href} aria-label={title}>
      <div aria-hidden="true" className="track-card-map">
        <TrackThumbnail collection={collection} route={route} />
      </div>
      <div className="track-card-copy">
        <div className="track-card-meta">
          <span>{stop?.dateLabel ?? route?.period ?? collection.period}</span>
          <span>{size}</span>
        </div>
        <h3>{title}</h3>
        {context && <p className="track-card-context">{context}</p>}
        <p className="track-card-places">
          <MapPin size={13} aria-hidden="true" />
          <span>{places.join(' · ')}</span>
        </p>
        <span className="track-card-arrow" aria-hidden="true">
          <ArrowRight size={18} />
        </span>
      </div>
    </a>
  )
}

function Suggestions({ choose }: { choose: (filters: Filters) => void }) {
  const [recent] = useState(() => lastTrackStop(trackCollections))
  return (
    <section className="track-discovery" aria-label="探索路线">
      <div className="track-picks">
        {recent && (
          <a
            className="track-resume"
            href={trackHref(
              recent.collection.id,
              import.meta.env.BASE_URL,
              recent.route.id,
              recent.stop.id,
            )}
          >
            <span>
              <History size={15} />
              继续探索
            </span>
            <strong>
              {recent.collection.title} · {recent.stop.name}
            </strong>
            <small>
              {recent.stop.dateLabel} · {recent.index + 1} / {recent.route.stops.length}
            </small>
            <ChevronRight size={17} />
          </a>
        )}
        <a
          className="track-feature"
          href={trackHref('zheng-he-voyages', import.meta.env.BASE_URL, 'zheng-seventh')}
        >
          <span>
            <Compass size={15} />
            精选旅程
          </span>
          <strong>跟随郑和船队第七次远航</strong>
          <small>1431—1433 年 · 南京龙湾至忽鲁谟斯，往返 16 站</small>
          <img alt="" src={import.meta.env.BASE_URL + 'data/track-previews/zheng-seventh.svg'} />
        </a>
      </div>
      <div className="track-shortcuts">
        <div>
          <strong>地点</strong>
          {['长安', '敦煌', '扬州', '黄州'].map((q) => (
            <button key={q} onClick={() => choose({ ...initialFilters, q })}>
              {q}
            </button>
          ))}
        </div>
        <div>
          <strong>主题</strong>
          {themes.map(({ name }) => (
            <button key={name} onClick={() => choose({ ...initialFilters, theme: name })}>
              {name}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}

// Keep every citation reachable, including multiple visits to the same place.
function PlaceResults({ matches, query }: { matches: TrackResult[]; query: string }) {
  const groups = new Map<TrackResult['collection'], TrackResult[]>()
  for (const result of matches) {
    const group = groups.get(result.collection) ?? []
    group.push(result)
    groups.set(result.collection, group)
  }
  return (
    <section className="track-place-results">
      <h3>
        <MapPin size={18} />
        {query} <small>涉及 {groups.size} 组轨迹</small>
      </h3>
      {[...groups].map(([collection, items]) => (
        <section key={collection.id}>
          <h4>{collection.title}</h4>
          {items.map(
            ({ route, stop }) =>
              route &&
              stop && (
                <a
                  key={route.id + ':' + stop.id}
                  href={trackHref(collection.id, import.meta.env.BASE_URL, route.id, stop.id)}
                >
                  <span>{stop.activity ?? route.name}</span>
                  <small>
                    {stop.name} · {stop.dateLabel}
                  </small>
                  <ChevronRight size={16} />
                </a>
              ),
          )}
        </section>
      ))}
    </section>
  )
}

export default function TrackDirectory() {
  const [filters, setFilters] = useState(readFilters)
  const directory = useRef<HTMLElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const results = useRef<HTMLHeadingElement>(null)
  const { category, q, period, region } = filters
  const theme = themes.find((t) => t.name === filters.theme)
  const isHome = !theme && category === 'all' && !q.trim() && !period && !region
  const found = isHome
    ? []
    : searchTracks(q, category === 'all' ? undefined : category, !!(period || region)).filter(
        (item) => !theme || theme.ids.includes(item.collection.id),
      )
  const activePeriod = periods.find((item) => item.id === period)
  const matches = found.filter(
    (result) =>
      (!region || trackResultScope(result).regions.includes(region)) &&
      (!activePeriod || matchesPeriod(result, activePeriod)),
  )
  const availablePeriods = periods.filter(
    (item) => found.some((result) => matchesPeriod(result, item)) || item.id === period,
  )
  const availableRegions = allRegions.filter(
    (item) =>
      found.some((result) => trackResultScope(result).regions.includes(item)) || item === region,
  )

  useLayoutEffect(() => {
    document.title = '历史轨迹 · 山河纪'
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (canonical) canonical.href = new URL(directoryUrl, canonical.href).href
    if (directory.current && history.state?.trackDirectory === location.pathname + location.search)
      directory.current.scrollTop = history.state.trackDirectoryScroll ?? 0
  }, [])

  useEffect(() => {
    const restore = () => setFilters(readFilters())
    window.addEventListener('popstate', restore)
    return () => window.removeEventListener('popstate', restore)
  }, [])

  function update(next: Filters, replace = false) {
    const url = filterUrl(next)
    if (url !== location.pathname + location.search) {
      if (replace) history.replaceState(history.state, '', url)
      else history.pushState(history.state, '', url)
    }
    setFilters(next)
  }

  function chooseCategory(event: MouseEvent<HTMLAnchorElement>, next: Filters, fromShelf = false) {
    if (event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
    event.preventDefault()
    update(next)
    if (fromShelf) requestAnimationFrame(() => results.current?.focus())
  }

  return (
    <main className="track-directory" ref={directory}>
      <div className="track-directory-inner">
        <header className="track-directory-head">
          <h1>历史轨迹</h1>
          <form
            className="track-search"
            role="search"
            aria-label="轨迹搜索"
            onSubmit={(event) => event.preventDefault()}
          >
            <Search size={19} aria-hidden="true" />
            <input
              type="search"
              aria-label="搜索轨迹"
              placeholder="搜人物、航行或地点，如郑和、敦煌"
              ref={input}
              value={q}
              onChange={(event) =>
                update({ ...filters, pair: undefined, q: event.target.value }, true)
              }
            />
            {q && (
              <button
                type="button"
                aria-label="清除轨迹搜索"
                onClick={() => {
                  update({ ...filters, q: '' }, true)
                  input.current?.focus()
                }}
              >
                <X size={17} />
              </button>
            )}
          </form>
        </header>
        <nav className="track-categories" aria-label="轨迹分类">
          {(['all', ...categories] as const).map((item) => {
            const next = {
              ...filters,
              category: item,
              period: '',
              region: '',
              theme: '',
              pair: undefined,
            }
            return (
              <a
                key={item}
                href={filterUrl(next)}
                aria-current={!filters.pair && !theme && category === item ? 'page' : undefined}
                onClick={(event) => chooseCategory(event, next)}
              >
                {item === 'all' ? '全部' : trackCategoryLabels[item]}
                {item !== 'all' && (
                  <small>
                    {categoryCounts[item]}
                    {item === 'people' ? '人' : '组'}
                  </small>
                )}
              </a>
            )
          })}
        </nav>

        {filters.pair ? (
          <PersonTrackComparison
            pair={filters.pair}
            matchCity={filters.matchCity}
            onChange={(pair, matchCity) => {
              update({ ...initialFilters, pair, matchCity }, !!pair)
              if (pair !== filters.pair) directory.current?.scrollTo({ top: 0 })
            }}
          />
        ) : isHome ? (
          <>
            <Suggestions
              choose={(next) => {
                update(next)
                requestAnimationFrame(() => results.current?.focus())
              }}
            />
            <div className="track-shelves">
              {categories.map((item) => {
                const collections = trackCollections.filter((entry) => entry.category === item)
                const next = { ...initialFilters, category: item }
                return (
                  <section
                    key={item}
                    className="track-shelf"
                    data-category={item}
                    aria-labelledby={`shelf-${item}`}
                  >
                    <div className="track-shelf-heading">
                      <h2 id={`shelf-${item}`}>{trackCategoryLabels[item]}</h2>
                      {item === 'people' && (
                        <button
                          className="pair-start"
                          onClick={() => {
                            update({ ...initialFilters, pair: ['sushi', 'libai'] })
                            directory.current?.scrollTo({ top: 0 })
                          }}
                        >
                          <GitCompareArrows size={15} />
                          行迹对读
                        </button>
                      )}
                      <a
                        href={filterUrl(next)}
                        onClick={(event) => chooseCategory(event, next, true)}
                        aria-label={`查看全部${trackCategoryLabels[item]}`}
                      >
                        查看全部 <ChevronRight size={15} aria-hidden="true" />
                      </a>
                    </div>
                    <div className="track-card-grid">
                      {collections.slice(0, previewSizes[item]).map((collection) => (
                        <TrackCard key={collection.id} collection={collection} />
                      ))}
                    </div>
                  </section>
                )
              })}
            </div>
          </>
        ) : (
          <section className="track-results" aria-labelledby="track-results-title">
            <div className="track-results-heading">
              <h2 id="track-results-title" tabIndex={-1} ref={results}>
                {theme
                  ? '主题 · ' + theme.name
                  : q.trim()
                    ? '搜索结果'
                    : category === 'all'
                      ? '全部轨迹'
                      : trackCategoryLabels[category]}
                <small aria-live="polite">{matches.length} 项</small>
              </h2>
              <div className="track-facets">
                {theme && (
                  <button
                    className="track-clear-theme"
                    onClick={() => update({ ...initialFilters, q })}
                  >
                    退出主题
                    <X size={14} />
                  </button>
                )}
                {(availablePeriods.length > 1 || period) && (
                  <label>
                    <span>年代</span>
                    <select
                      aria-label="年代"
                      value={period}
                      onChange={(event) => update({ ...filters, period: event.target.value })}
                    >
                      <option value="">全部年代</option>
                      {availablePeriods.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.label}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                {(availableRegions.length > 1 || region) && (
                  <label>
                    <span>地区</span>
                    <select
                      aria-label="地区"
                      value={region}
                      onChange={(event) => update({ ...filters, region: event.target.value })}
                    >
                      <option value="">全部地区</option>
                      {availableRegions.map((name) => (
                        <option key={name}>{name}</option>
                      ))}
                    </select>
                  </label>
                )}
              </div>
            </div>
            {q.trim() && matches.length > 1 && matches.every((item) => item.stop && item.route) ? (
              <PlaceResults matches={matches} query={q.trim()} />
            ) : matches.length ? (
              <div className="track-card-grid">
                {matches.map((result) => (
                  <TrackCard
                    key={[result.collection.id, result.route?.id, result.stop?.id].join(':')}
                    {...result}
                  />
                ))}
              </div>
            ) : (
              <div className="track-empty">
                <Search size={26} strokeWidth={1.45} aria-hidden="true" />
                <p>没有找到符合条件的轨迹</p>
                <button
                  onClick={() => {
                    update(initialFilters)
                    input.current?.focus()
                  }}
                >
                  浏览全部轨迹 <ArrowRight size={15} />
                </button>
              </div>
            )}
          </section>
        )}
      </div>
    </main>
  )
}
