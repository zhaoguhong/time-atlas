import QuestionTrail from './QuestionTrail'
import { useEffect, useMemo, useLayoutEffect, useCallback, useState, type ReactNode } from 'react'
import { useTrackPlayback } from '../hooks/use-track-playback'
import { canReadInOrder, compareView, type CompareView } from '../lib/track-playback'
import { rememberTrackStop } from '../lib/track-progress'
import { createPortal } from 'react-dom'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  Expand,
  GitCompareArrows,
  MapPin,
  Play,
  Pause,
  Route,
  Ship,
  Signpost,
  UserRound,
} from 'lucide-react'
import type { TopicRoute, TopicRouteStop } from '../data/topic-routes'
import type { HistoryTrackLayer } from '../hooks/use-history-track'
import { compactYear, TERRITORY_MAX_YEAR } from '../lib/history'
import {
  trackCategoryLabels,
  trackCollections,
  trackCountLabel,
  trackResultScope,
  type TrackCollection,
} from '../lib/track-atlas'
import { routeColors, routeGeometry } from '../lib/topic-routes'
import { linksFromTrack, trackHrefForPerson } from '../lib/track-links'
import { recordUrl } from '../lib/record-url'
import Sources from './Sources'
import TrackReadingLinks from './TrackReadingLinks'
import '../track-workspace.css'

const directoryUrl = `${import.meta.env.BASE_URL}tracks/`
type Bounds = [[number, number], [number, number]]
const silkAreas: { id: string; name: string; bounds: Bounds }[] = [
  {
    id: 'hexi',
    name: '河西与西域',
    bounds: [
      [74, 34],
      [108, 45],
    ],
  },
  {
    id: 'iran',
    name: '中亚与伊朗',
    bounds: [
      [46, 27],
      [76, 44],
    ],
  },
  {
    id: 'mediterranean',
    name: '地中海与罗马',
    bounds: [
      [11, 28],
      [39, 43],
    ],
  },
  {
    id: 'ocean',
    name: '印度洋与南海',
    bounds: [
      [32, 2],
      [116, 32],
    ],
  },
]
const silkPeriods = [
  { id: 'han-rome', name: '汉代至罗马帝国时期', from: -206, to: 300 },
  { id: 'sogdian', name: '5—8世纪 · 粟特商贸', from: 401, to: 800 },
  { id: 'tang-sea', name: '9世纪 · 唐代海路', from: 801, to: 900 },
]
const readingHref = (type: 'event' | 'place' | 'person', id: string) => recordUrl({ type, id })!

export interface TrackMapView {
  id: string
  category: TrackCollection['category']
  layer: HistoryTrackLayer
  year?: number
  sheetTitle: string
}

type Props = {
  slug: string
  panel: HTMLDivElement | null
  readerToggle: ReactNode
  returnLink?: ReactNode
  onLayer: (view: TrackMapView) => void
  onExplore?: (year: number, coordinates: [number, number]) => void
}

function directoryReturnUrl() {
  const from = history.state?.trackDirectory ?? document.referrer
  if (typeof from === 'string' && from && URL.canParse(from, location.href)) {
    const url = new URL(from, location.href)
    if (url.origin === location.origin && url.pathname === directoryUrl)
      return url.pathname + url.search
  }
  return directoryUrl
}

function pushTrackStep(url: URL) {
  history.pushState({ ...history.state, trackSteps: (history.state?.trackSteps ?? 0) + 1 }, '', url)
}

function samePlace(a: TopicRouteStop, b: TopicRouteStop) {
  return a.coordinates[0] === b.coordinates[0] && a.coordinates[1] === b.coordinates[1]
}

function shortPlace(stop: TopicRouteStop) {
  return stop.name.split(/[·（(]/u)[0].trim()
}

function inArea(route: TopicRoute, bounds: Bounds) {
  const [[west, south], [east, north]] = bounds
  return route.stops.some(
    ({ coordinates: [lng, lat] }) => lng >= west && lng <= east && lat >= south && lat <= north,
  )
}

function Workspace({
  track,
  panel,
  readerToggle,
  returnLink,
  onLayer,
  onExplore,
}: Omit<Props, 'slug'> & { track: TrackCollection }) {
  const [search, setSearch] = useState(location.search)
  const [focusVersion, setFocusVersion] = useState(0)
  const [returnUrl] = useState(directoryReturnUrl)
  const [listOpen, setListOpen] = useState(false)
  const params = new URLSearchParams(search)
  const trade = track.category === 'trade'
  const silk = track.id === 'silk-road'
  const canal = track.id === 'grand-canal'
  const zheng = track.id === 'zheng-he-voyages'
  const person = track.category === 'people'
  const voyage = track.category === 'voyages'
  const noun = trade ? '路段' : zheng ? '航次' : voyage ? '航线' : '行迹'
  const route =
    track.routes.find((item) => item.id === params.get('route')) ??
    (params.has('stop')
      ? track.routes.find((item) => item.stops.some((station) => station.id === params.get('stop')))
      : undefined) ??
    (person || track.routes.length === 1 ? track.routes[0] : undefined)
  const comparison =
    (voyage || canal) && route
      ? track.routes.find((item) => item.id === params.get('compare') && item.id !== route.id)
      : undefined
  const lens = comparison ? compareView(params.get('points')) : 'all'
  const area = silk ? silkAreas.find((item) => item.id === params.get('area')) : undefined
  const period = silk ? silkPeriods.find((item) => item.id === params.get('period')) : undefined
  const relatedVoyages =
    route && voyage
      ? track.routes.filter(
          (item) => item.parentRouteId === route.id || item.id === route.parentRouteId,
        )
      : []
  const index = route?.stops.findIndex((item) => item.id === params.get('stop')) ?? -1
  const stop = route?.stops[index]
  const year = stop?.year
  const datedMap = year !== undefined && !stop?.dateApproximate && year <= TERRITORY_MAX_YEAR
  const historical = datedMap && params.get('context') !== 'terrain'
  const life = person && route === track.routes[0]
  const CategoryIcon = trade ? Signpost : voyage ? Ship : UserRound
  const mapRoutes = useMemo(() => {
    if (trade) {
      if (canal && route) return comparison ? [route, comparison] : [route]
      if (!period) return track.routes
      return track.routes.filter((item) => {
        if (item === route) return true
        const [from, to] = trackResultScope({ collection: track, route: item }).years
        return from <= period.to && to >= period.from
      })
    }
    if (!route) return track.routes
    return comparison ? [route, comparison] : [route]
  }, [trade, canal, route, comparison, track, period])
  const colorOrder = useMemo(() => track.routes.map((item) => item.id), [track.routes])
  const branchBounds = useMemo<Bounds | undefined>(() => {
    if (!route || !trade || comparison) return undefined
    const line = routeGeometry(route).line
    const longitudes = line.map(([longitude]) => longitude)
    const latitudes = line.map(([, latitude]) => latitude)
    return [
      [Math.min(...longitudes), Math.min(...latitudes)],
      [Math.max(...longitudes), Math.max(...latitudes)],
    ]
  }, [route, trade, comparison])
  const returnIndex =
    route?.stops.findIndex((station) => station.id === route.returnFromStopId) ?? -1
  const routesInArea = area ? mapRoutes.filter((item) => inArea(item, area.bounds)) : mapRoutes
  const adjacent =
    (trade || life) && stop
      ? (canal ? track.routes : mapRoutes).flatMap((item) =>
          trade || item === route
            ? item.stops.flatMap((other, position) =>
                (item !== route || position !== index) && samePlace(stop, other)
                  ? [{ route: item, index: position, stop: other }]
                  : [],
              )
            : [],
        )
      : []
  const comparedRoutes = route && comparison ? [route, comparison] : []
  function overlapsPeriod(item: TopicRoute) {
    if (!route) return false
    const [a, b] = trackResultScope({ collection: track, route }).years
    const [c, d] = trackResultScope({ collection: track, route: item }).years
    return a <= d && c <= b
  }
  const sharedPorts =
    route && comparison
      ? [
          ...new Map(
            route.stops
              .filter((item) => comparison.stops.some((other) => samePlace(item, other)))
              .map((item) => [item.coordinates.join(','), item]),
          ).values(),
        ]
      : []
  const counts = comparedRoutes.map(
    (item) => new Set(item.stops.map((s) => s.coordinates.join(','))).size - sharedPorts.length,
  )
  const relatedReading = linksFromTrack(track.id, import.meta.env.BASE_URL, readingHref).filter(
    (link) => link.href !== track.readingHref,
  )

  useEffect(() => {
    const restore = () => {
      setSearch(location.search)
      setListOpen(false)
    }
    window.addEventListener('popstate', restore)
    return () => window.removeEventListener('popstate', restore)
  }, [])

  useEffect(() => {
    document.title = track.title + ' · 山河纪'
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (canonical) canonical.href = new URL(location.pathname, canonical.href).href
    // A reload or a copied station link can replace document.referrer.
    // Store the original filtered directory in this entry before the first step.
    history.replaceState({ ...history.state, trackDirectory: returnUrl }, '')
  }, [track.title, returnUrl])

  const playable = canReadInOrder(route) && !comparison
  const atEnd = !!route && index === route.stops.length - 1
  const { playing, setPlaying, pause, speed, setSpeed, motion } = useTrackPlayback(
    stop?.id,
    playable,
    atEnd,
    () => {
      change(route, index + 1, undefined, area?.id, period?.id, true)
    },
  )
  useEffect(() => {
    if (route && stop) rememberTrackStop(track.id, route.id, stop.id)
  }, [track.id, route, stop])
  useLayoutEffect(() => {
    if (panel) panel.scrollTop = 0
  }, [panel, route, stop, comparison, area, period])

  const change = useCallback(
    (
      nextRoute?: TopicRoute,
      position = -1,
      compare?: TopicRoute,
      nextArea?: string,
      nextPeriod = period?.id,
      automatic = false,
      nextLens: CompareView = 'all',
    ) => {
      if (!automatic) pause()
      const url = new URL(location.href)
      if (nextLens !== 'all') url.searchParams.set('points', nextLens)
      else url.searchParams.delete('points')
      if (nextRoute) url.searchParams.set('route', nextRoute.id)
      else url.searchParams.delete('route')
      if (nextRoute?.stops[position]) url.searchParams.set('stop', nextRoute.stops[position].id)
      else url.searchParams.delete('stop')
      if (compare && compare !== nextRoute) url.searchParams.set('compare', compare.id)
      else url.searchParams.delete('compare')
      if (nextArea) url.searchParams.set('area', nextArea)
      else url.searchParams.delete('area')
      if (nextPeriod) url.searchParams.set('period', nextPeriod)
      else url.searchParams.delete('period')
      if (!nextRoute?.stops[position]) url.searchParams.delete('context')
      if (url.search !== location.search) {
        if (automatic) history.replaceState(history.state, '', url)
        else pushTrackStep(url)
      }
      setSearch(url.search)
      setFocusVersion((n) => n + 1)
      setListOpen(false)
    },
    [period, pause],
  )

  function togglePlay() {
    if (playing) return pause()
    if (!route || !playable) return
    if (!stop || atEnd) change(route, 0, undefined, area?.id)
    setPlaying(true)
  }
  const selectStation = useCallback(
    (item: TopicRoute, position: number) => {
      change(item, position, comparison === item ? route : comparison, area?.id)
    },
    [change, comparison, route, area],
  )

  function routeColor(item: TopicRoute) {
    return routeColors[track.routes.indexOf(item) % routeColors.length]
  }

  function routePicker(label: string, value: TopicRoute | undefined, omit?: TopicRoute) {
    return (
      <label className="track-workspace-picker">
        <span>{label}</span>
        <select
          aria-label={label}
          value={value?.id ?? ''}
          onChange={(event) => {
            const selected = track.routes.find((item) => item.id === event.target.value)
            if (comparison && value === comparison) change(route, -1, selected)
            else change(selected, -1, comparison, area?.id)
          }}
        >
          {!person && !comparison && <option value="">全部{canal ? '时期' : noun}</option>}
          {track.routes
            .filter((item) => item !== omit)
            .map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
        </select>
      </label>
    )
  }

  function routeList(items: TopicRoute[]) {
    return (
      <ul className="track-workspace-routes">
        {items.map((item) => (
          <li key={item.id} data-detachment={!!item.parentRouteId}>
            <button
              type="button"
              onClick={() => change(item, -1, undefined, area?.id)}
              aria-current={item === route ? 'true' : undefined}
            >
              <i style={{ background: routeColor(item) }} />
              <span>
                <strong>{item.name}</strong>
                <small>
                  {item.parentRouteId && '分遣路线 · '}
                  {item.period} · {item.stops.length} {item.portsOnly ? '处记录' : '站'}
                </small>
                <span>
                  {item.portsOnly
                    ? item.stops.map(shortPlace).join(' · ')
                    : `${shortPlace(item.stops[0])} — ${shortPlace(item.stops.at(-1)!)}`}
                </span>
              </span>
              <ChevronRight size={16} />
            </button>
          </li>
        ))}
      </ul>
    )
  }

  useLayoutEffect(() => {
    const layer: HistoryTrackLayer = {
      title: track.title,
      routes: mapRoutes,
      lens,
      motion: playable && voyage ? motion : undefined,
      onPause: pause,
      network: trade,
      centralMeridian: track.centralMeridian,
      focusZoom: track.focusZoom,
      terrain: !person,
      activeRouteId: route?.id,
      selected: index,
      focusVersion,
      historical,
      colorOrder,
      bounds: index < 0 ? (branchBounds ?? area?.bounds) : undefined,
      onSelect: (id, position) => {
        const item = track.routes.find((candidate) => candidate.id === id)
        if (item) selectStation(item, position)
      },
    }
    onLayer({
      id: track.id,
      category: track.category,
      layer,
      year: historical ? year : undefined,
      sheetTitle: [track.title, stop?.name].filter(Boolean).join(' · '),
    })
  }, [
    track,
    mapRoutes,
    lens,
    motion,
    playable,
    voyage,
    pause,
    trade,
    person,
    route,
    index,
    focusVersion,
    historical,
    colorOrder,
    branchBounds,
    area,
    selectStation,
    year,
    stop,
    onLayer,
  ])

  const heading = life
    ? '活动年谱'
    : comparison
      ? canal
        ? '分期对照'
        : '航线对照'
      : canal && !route
        ? '运河分期'
        : trade
          ? '路网与沿线地点'
          : route
            ? route.portsOnly
              ? '收录地点'
              : '沿途各站'
            : zheng
              ? '七次航行'
              : '收录航线'
  const stationDetail = route && stop && (
    <article key={stop.id} className="track-detail-stop" aria-live="polite">
      {person ? (
        <>
          <p>
            <MapPin size={13} />
            {stop.dateLabel}
          </p>
          <h3>{stop.name}</h3>
        </>
      ) : (
        <>
          <header className="track-station-heading">
            <h2>{stop.name}</h2>
            {readerToggle}
          </header>
          <p className="track-station-context">
            {track.title} · {route.name}
          </p>
          {stop.dateLabel && (
            <p>
              <MapPin size={13} />
              {stop.dateLabel}
            </p>
          )}
        </>
      )}
      <div className="track-workspace-prose">{stop.text}</div>
      {stop.dateNote && <p className="track-workspace-date-note">{stop.dateNote}</p>}
      <TrackReadingLinks
        label="从本站接着读"
        links={linksFromTrack(track.id, import.meta.env.BASE_URL, readingHref, stop.id)}
      />
      {adjacent.length > 0 && (
        <div className="track-workspace-connections">
          <strong>{life ? '同地活动' : '从这里看其他路段'}</strong>
          {adjacent.map((link) => (
            <button key={link.stop.id} onClick={() => selectStation(link.route, link.index)}>
              {life ? (
                `第 ${link.index + 1} 站 · ${link.stop.dateLabel}`
              ) : (
                <span>
                  {link.route.name}
                  <small>
                    {overlapsPeriod(link.route) ? '相近时期' : '不同时期'} · {link.route.period}
                  </small>
                </span>
              )}
              <ArrowRight size={14} />
            </button>
          ))}
        </div>
      )}
      {onExplore && year !== undefined && (
        <button
          className="track-workspace-explore"
          onClick={() => onExplore(year, stop.coordinates)}
        >
          <Compass size={15} />
          {stop.dateApproximate ? '从此地自由探索' : '在这一年自由探索'}
        </button>
      )}
      <details>
        <summary onClick={pause}>本站出处（{stop.sources.length}）</summary>
        <Sources sources={stop.sources} title="活动与地点依据" initialLimit={2} />
      </details>
    </article>
  )
  return (
    <>
      <header className="track-workspace track-workspace-heading" data-track-kind={track.category}>
        {returnLink || (
          <a className="track-workspace-back" href={returnUrl} aria-label="返回轨迹目录">
            <ArrowLeft size={18} />
            <span>轨迹目录</span>
          </a>
        )}
        <div className="track-workspace-identity">
          <span>
            <CategoryIcon size={14} /> {trackCategoryLabels[track.category]}
          </span>
          <h1>{track.title}</h1>
        </div>
        {track.readingHref && (
          <a className="track-workspace-reading-link" href={track.readingHref}>
            <BookOpen size={16} />
            {person ? '人物档案' : '阅读专题'}
          </a>
        )}
      </header>
      <div
        className="track-workspace track-workspace-navigation"
        data-track-kind={track.category}
        data-playing={playing}
        data-station={!!stop}
      >
        <button
          className="track-fit"
          aria-label={route?.portsOnly ? '看全图' : '看全程'}
          onClick={() => change(route, -1, comparison, undefined, period?.id, false, lens)}
        >
          <Expand size={15} />
          <span>{route?.portsOnly ? '看全图' : '看全程'}</span>
        </button>
        {route ? (
          <div className="track-workspace-stepper">
            {stop && (
              <button
                aria-label={route.portsOnly ? '上一条地点记录' : '上一站'}
                disabled={index < 1}
                onClick={() => selectStation(route, index - 1)}
              >
                <ChevronLeft size={17} />
              </button>
            )}
            {stop && playable && (
              <button
                className="track-pause"
                onClick={togglePlay}
                aria-label={playing ? '暂停旅程' : atEnd ? '重新播放' : '播放旅程'}
              >
                {playing ? <Pause size={16} /> : <Play fill="currentColor" size={15} />}
              </button>
            )}
            <span aria-live="polite">
              {comparison && index < 0
                ? canal
                  ? '时期一'
                  : '航线一'
                : index < 0
                  ? `共 ${route.stops.length} ${route.portsOnly ? '处' : '站'}`
                  : `${index + 1} / ${route.stops.length}`}
            </span>
            <button
              aria-label={
                route.portsOnly
                  ? index < 0
                    ? '查看第一条地点记录'
                    : '下一条地点记录'
                  : index < 0
                    ? '从第一站开始'
                    : '下一站'
              }
              disabled={index === route.stops.length - 1}
              onClick={() => selectStation(route, index + 1)}
            >
              {!stop && <strong>{route.portsOnly ? '查看地点' : '从第一站开始'}</strong>}
              <ChevronRight size={17} />
            </button>
          </div>
        ) : (
          <span className="track-workspace-route-count">{trackCountLabel(track)}</span>
        )}
        <details className="track-workspace-legend">
          <summary>图例</summary>
          <div className="track-workspace-map-key" aria-label="轨迹图例">
            {route && !route.portsOnly && !comparison && !trade && <span>① 站点顺序</span>}
            <span>×2 同地两条记录</span>
            {stop && !trade && !route?.portsOnly && !comparison && <span>浅色线为后续行程</span>}
            {life ? (
              <span>
                <i className="track-key-stop" /> 有活动记录的地点
              </span>
            ) : trade ? (
              <>
                <span>
                  <i className="track-key-line" /> 区域联系
                </span>
                <span>
                  <i className="track-key-hub" /> 交会地点
                </span>
              </>
            ) : (
              <>
                {mapRoutes.some((item) => !item.portsOnly) && (
                  <span>
                    <ArrowRight size={14} />
                    {mapRoutes.some((item) => item.returnFromStopId) ? '去程' : '航行方向'}
                  </span>
                )}
                {mapRoutes.some((item) => item.portsOnly) && (
                  <span>
                    <i className="track-key-stop" /> 有到访记录
                  </span>
                )}
                {mapRoutes.some((item) => item.returnFromStopId) && (
                  <span>
                    <i className="track-key-return" />
                    返程
                  </span>
                )}
              </>
            )}
          </div>
        </details>
        {datedMap ? (
          <button
            className="track-workspace-map-date"
            aria-pressed={historical}
            aria-label={`显示${compactYear(year)}年疆域`}
            onClick={() => {
              const url = new URL(location.href)
              pause()
              if (historical) url.searchParams.set('context', 'terrain')
              else url.searchParams.delete('context')
              pushTrackStep(url)
              setSearch(url.search)
            }}
          >
            <Compass size={14} />
            {historical ? '疆域开启' : '疆域关闭'}
          </button>
        ) : (
          <span className="track-workspace-map-date">
            <Compass size={14} />
            {stop?.dateApproximate ? '约略年代 · 地形' : '自然地理'}
          </span>
        )}
      </div>
      {panel &&
        createPortal(
          <section
            className="track-workspace track-workspace-panel"
            data-track-kind={track.category}
            data-stop-selected={!!stop}
            aria-label={heading}
          >
            <QuestionTrail />
            {stationDetail}
            {playable && route && (
              <div className="track-playback">
                <button
                  onClick={togglePlay}
                  aria-label={
                    playing
                      ? '暂停自动阅读'
                      : atEnd
                        ? '从头播放'
                        : stop
                          ? '继续自动阅读'
                          : trade
                            ? '逐站读这段路'
                            : '开始旅程'
                  }
                >
                  {playing ? <Pause size={15} /> : <Play size={15} fill="currentColor" />}
                  {playing
                    ? '暂停'
                    : atEnd
                      ? '从头播放'
                      : stop
                        ? '继续播放'
                        : trade
                          ? '逐站读这段路'
                          : '开始旅程'}
                </button>
                <span>
                  {stop
                    ? route.stops[index + 1]
                      ? '下一站 · ' + shortPlace(route.stops[index + 1])
                      : '已到末站'
                    : shortPlace(route.stops[0]) +
                      (trade ? '起 · ' : '出发 · ') +
                      route.stops.length +
                      '站'}
                </span>
                <select
                  aria-label="旅程播放速度"
                  value={speed}
                  onChange={(event) => setSpeed(Number(event.target.value))}
                >
                  {[0.5, 1, 1.5, 2, 3].map((rate) => (
                    <option key={rate} value={rate}>
                      {rate}×
                    </option>
                  ))}
                </select>
                {trade && !stop && (
                  <small>按图中地理顺序阅读本段，沿线记载可能分属不同时期。</small>
                )}
              </div>
            )}
            <header className="track-workspace-panel-head">
              <h2>{heading}</h2>
              <span>{comparison ? track.period : (route?.period ?? track.period)}</span>
              {!person && !stop && readerToggle}
            </header>
            {silk && (
              <>
                <label className="track-workspace-picker">
                  <span>按时段看路网</span>
                  <select
                    value={period?.id ?? ''}
                    onChange={(event) =>
                      change(undefined, -1, undefined, undefined, event.target.value)
                    }
                  >
                    <option value="">各时期路段</option>
                    {silkPeriods.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="track-workspace-regions" role="group" aria-label="路网分区">
                  <button aria-pressed={!area} onClick={() => change()}>
                    全部路网
                  </button>
                  {silkAreas
                    .filter((item) => mapRoutes.some((r) => inArea(r, item.bounds)))
                    .map((item) => (
                      <button
                        key={item.id}
                        aria-pressed={area === item}
                        onClick={() => change(undefined, -1, undefined, item.id)}
                      >
                        {item.name}
                      </button>
                    ))}
                </div>
                <p className="track-workspace-scope">
                  全览汇集各时期的路段。选择时段后，可沿同一时期的记载查阅。
                </p>
              </>
            )}
            {(!trade || canal) && track.routes.length > 1 && (
              <div className="track-workspace-pickers">
                {routePicker(
                  canal
                    ? comparison
                      ? '时期一'
                      : '选择时期'
                    : comparison
                      ? '航线一'
                      : '选择' + noun,
                  route,
                  comparison,
                )}
                {comparison && routePicker(canal ? '时期二' : '航线二', comparison, route)}
                {(voyage || canal) && (
                  <button
                    className="track-workspace-compare"
                    aria-pressed={!!comparison}
                    onClick={() => {
                      const capePair =
                        track.id === 'age-of-exploration' &&
                        (!route || ['dias-cape', 'gama-outbound'].includes(route.id))
                      const first =
                        route ??
                        (capePair
                          ? track.routes.find((item) => item.id === 'dias-cape')!
                          : track.routes[0])
                      change(
                        first,
                        -1,
                        comparison
                          ? undefined
                          : ((capePair
                              ? track.routes.find(
                                  (item) =>
                                    item.id ===
                                    (first.id === 'dias-cape' ? 'gama-outbound' : 'dias-cape'),
                                )
                              : undefined) ??
                              track.routes.find((item) => item !== first && !item.portsOnly) ??
                              track.routes.find((item) => item !== first)),
                      )
                    }}
                  >
                    <GitCompareArrows size={15} />
                    {comparison ? '结束对照' : canal ? '比较两个时期' : '比较两条航线'}
                  </button>
                )}
              </div>
            )}
            {!route && !person && routeList(routesInArea)}
            {track.overview && !route && <p className="track-workspace-scope">{track.overview}</p>}
            {track.id === 'ganjin-crossing' && !route && (
              <div className="track-workspace-scope">
                <p>
                  742年，鉴真在扬州应邀赴日。次年造船受阻，再次出海又遭风浪。点年谱可读早年的筹备与获救经过，下面两条航程分别从第五次和第六次出发时讲起。
                </p>
                <a
                  href={trackHrefForPerson(
                    'q714061',
                    import.meta.env.BASE_URL,
                    'q714061-record-first-preparation',
                  )}
                >
                  读扬州备船记录
                </a>
                {' · '}
                <a
                  href={trackHrefForPerson(
                    'q714061',
                    import.meta.env.BASE_URL,
                    'q714061-record-ayuwang',
                  )}
                >
                  读在明州获救后的记录
                </a>
              </div>
            )}
            {zheng && !route && (
              <p className="track-workspace-scope">
                第一次和第七次可按站查看航程。第二至第六次标出已有依据的地点。
              </p>
            )}
            {route?.portsOnly && (
              <p className="track-workspace-scope">图上标出已有出处的地点，停靠次序待考。</p>
            )}
            {canal && (
              <p className="track-workspace-scope">
                选一个时期单看河段，或对照运河通向哪座都城，以及漕粮在哪里转运。
              </p>
            )}
            {comparison && route && (
              <div className="track-compare-tools">
                <p>
                  两{canal ? '期' : '条航线'}共同收录 <strong>{sharedPorts.length}</strong> 处地点，
                  {canal ? '第一期' : '航线一'}独有 {counts[0]} 处，{canal ? '第二期' : '航线二'}
                  独有 {counts[1]} 处。
                </p>
                {comparedRoutes.every((item) => item.returnFromStopId) && (
                  <p>
                    折返地点分别为
                    {comparedRoutes
                      .map((item) =>
                        shortPlace(item.stops.find((s) => s.id === item.returnFromStopId)!),
                      )
                      .join('、')}
                    。
                  </p>
                )}
                <div role="group" aria-label="地图对照">
                  {(['all', 'shared', 'different', 'first', 'second'] as const).map((value, i) => (
                    <button
                      key={value}
                      aria-pressed={lens === value}
                      onClick={() =>
                        change(route, -1, comparison, undefined, undefined, false, value)
                      }
                    >
                      {
                        [
                          '全部',
                          '共同地点',
                          '不同地点',
                          canal ? '突出时期一' : '突出航线一',
                          canal ? '突出时期二' : '突出航线二',
                        ][i]
                      }
                    </button>
                  ))}
                </div>
                {lens === 'shared' && !sharedPorts.length && (
                  <small>两者没有坐标相同的收录地点。</small>
                )}
                {lens === 'different' && !counts.some(Boolean) && (
                  <small>两者收录的地点相同。</small>
                )}
              </div>
            )}
            {comparison && route && (
              <table className="track-workspace-comparison">
                <caption>{canal ? '两期漕运对照' : '两条航线对照'}</caption>
                <thead>
                  <tr>
                    <th scope="col">{canal ? '时期' : '航线'}</th>
                    {comparedRoutes.map((item) => (
                      <th scope="col" key={item.id}>
                        <i style={{ background: routeColor(item) }} />
                        {item.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(canal
                    ? ['年代', '所绘河段起点', '所绘河段末站']
                    : ['年代', '起点', '末站']
                  ).map((label, i) => (
                    <tr key={label}>
                      <th scope="row">{label}</th>
                      {[route, comparison].map((item) => (
                        <td key={item.id}>
                          {i === 0
                            ? item.period
                            : item.portsOnly
                              ? '次序待考'
                              : shortPlace(item.stops[i === 1 ? 0 : item.stops.length - 1])}
                        </td>
                      ))}
                    </tr>
                  ))}
                  {canal && (
                    <tr>
                      <th scope="row">漕运与转运</th>
                      {comparedRoutes.map((item) => (
                        <td key={item.id}>{item.note}</td>
                      ))}
                    </tr>
                  )}
                  {comparedRoutes.some((item) => item.returnFromStopId) && (
                    <tr>
                      <th scope="row">折返地点</th>
                      {comparedRoutes.map((item) => {
                        const index = item.stops.findIndex(
                          (station) => station.id === item.returnFromStopId,
                        )
                        return (
                          <td key={item.id}>
                            {index >= 0 ? (
                              <button onClick={() => selectStation(item, index)}>
                                {item.stops[index].name}
                              </button>
                            ) : (
                              '—'
                            )}
                          </td>
                        )
                      })}
                    </tr>
                  )}
                  {sharedPorts.length > 0 && (
                    <tr>
                      <th scope="row">
                        {track.id === 'manila-galleons' ? '共同经过' : '共同停靠'}
                      </th>
                      {comparedRoutes.map((item) => (
                        <td key={item.id}>
                          {sharedPorts.map((port) => (
                            <button
                              key={port.id}
                              onClick={() =>
                                selectStation(
                                  item,
                                  item.stops.findIndex((station) => samePlace(port, station)),
                                )
                              }
                            >
                              {shortPlace(port)}
                            </button>
                          ))}
                        </td>
                      ))}
                    </tr>
                  )}
                  {counts.some(Boolean) && (
                    <tr>
                      <th scope="row">
                        {canal ? '仅此时期收录' : zheng ? '仅此航次收录' : '仅此航线收录'}
                      </th>
                      {comparedRoutes.map((item) => {
                        const ports = item.stops.filter(
                          (port, index) =>
                            !sharedPorts.some((shared) => samePlace(port, shared)) &&
                            item.stops.findIndex((other) => samePlace(port, other)) === index,
                        )
                        return (
                          <td key={item.id}>
                            {ports.length
                              ? ports.map((port) => (
                                  <button
                                    key={port.id}
                                    onClick={() => selectStation(item, item.stops.indexOf(port))}
                                  >
                                    {shortPlace(port)}
                                  </button>
                                ))
                              : '—'}
                          </td>
                        )
                      })}
                    </tr>
                  )}
                  {comparedRoutes.some((item) =>
                    track.routes.some((branch) => branch.parentRouteId === item.id),
                  ) && (
                    <tr>
                      <th scope="row">分遣路线</th>
                      {comparedRoutes.map((item) => {
                        const branch = track.routes.find((child) => child.parentRouteId === item.id)
                        return (
                          <td key={item.id}>
                            {branch ? (
                              <button onClick={() => change(branch, 0)}>
                                {branch.stops.map(shortPlace).join(' → ')}
                              </button>
                            ) : (
                              '—'
                            )}
                          </td>
                        )
                      })}
                    </tr>
                  )}
                </tbody>
              </table>
            )}
            {route ? (
              <>
                {!life && (
                  <div className="track-workspace-route-head">
                    <h3>
                      <i style={{ background: routeColor(route) }} />
                      {route.name}
                    </h3>
                    {trade && (
                      <button onClick={() => change(undefined, -1, undefined, area?.id)}>
                        查看其他路段 <ChevronRight size={14} />
                      </button>
                    )}
                  </div>
                )}
                {relatedVoyages.length > 0 && (
                  <div className="track-workspace-links">
                    {relatedVoyages.map((item) => (
                      <button
                        key={item.id}
                        onClick={() =>
                          change(
                            item,
                            stop ? item.stops.findIndex((station) => samePlace(stop, station)) : -1,
                          )
                        }
                      >
                        <span>{item.parentRouteId ? '同次分遣路线' : '所属航次'}</span>
                        {item.name}
                        <ArrowRight size={14} />
                      </button>
                    ))}
                  </div>
                )}

                <div className="track-workspace-station-bar">
                  <button
                    className="track-workspace-list-toggle"
                    aria-expanded={listOpen}
                    onClick={() => {
                      pause()
                      setListOpen(!listOpen)
                    }}
                  >
                    <Route size={15} /> {life ? '年谱' : route.portsOnly ? '到访地点' : '沿途各站'}{' '}
                    · {route.stops.length} {route.portsOnly ? '处' : '站'} <ChevronDown size={15} />
                  </button>
                  {life && (
                    <label className="track-workspace-year">
                      <span>跳到年份</span>
                      <select
                        value={year ?? ''}
                        onChange={(event) => {
                          const next = route.stops.findIndex(
                            (item) => item.year === Number(event.target.value),
                          )
                          if (next >= 0) selectStation(route, next)
                        }}
                      >
                        <option value="">选择年份</option>
                        {[
                          ...new Set(
                            route.stops.flatMap((item) =>
                              item.year !== undefined ? [item.year] : [],
                            ),
                          ),
                        ].map((value) => (
                          <option key={value} value={value}>
                            {compactYear(value)}年
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                </div>
                <ol className="track-workspace-stops" data-list-open={listOpen}>
                  {route.stops.map((item, i) => (
                    <li key={item.id}>
                      <button
                        onClick={() => selectStation(route, i)}
                        aria-current={i === index ? 'step' : undefined}
                      >
                        <span className="track-workspace-stop-number">
                          {life || route.portsOnly ? '' : i + 1}
                        </span>
                        <span>
                          <strong>{shortPlace(item)}</strong>
                          <small>
                            {returnIndex >= 0 && <>{i > returnIndex ? '返程' : '去程'} · </>}
                            {item.dateLabel}
                          </small>
                        </span>
                        <ChevronRight size={15} />
                      </button>
                    </li>
                  ))}
                </ol>
                <details className="track-workspace-sources" key={route.id}>
                  <summary>{life ? '年谱说明与出处' : noun + '说明与出处'}</summary>
                  <p>{route.note}</p>
                  <Sources sources={route.sources} title="参考来源" initialLimit={2} />
                </details>
              </>
            ) : (
              person && routeList(routesInArea)
            )}
            <TrackReadingLinks label="相关专题与档案" links={relatedReading} />
          </section>,
          panel,
        )}
    </>
  )
}

export default function TrackWorkspace({ slug, ...props }: Props) {
  const track = trackCollections.find((item) => item.id === slug)
  if (!track)
    return (
      <section className="track-workspace-missing">
        <h1>未找到这条轨迹</h1>
        <a href={directoryUrl}>返回轨迹目录</a>
      </section>
    )
  return <Workspace key={slug} track={track} {...props} />
}
