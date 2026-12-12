import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Expand, Minus, Plus } from 'lucide-react'
import type { TopicRoute } from '../data/topic-routes'
import { silkRoadViews } from '../lib/silk-road-views'
import { routeColors } from '../lib/topic-routes'
import CanvasBoundary from './CanvasBoundary'

const RouteOverviewMap = lazy(() => import('./RouteOverviewMap'))
const TopicRouteReader = lazy(() => import('./TopicRouteReader'))

/** The article and its enlarged reader use the same sourced route definitions. */
export default function ArticleRouteFigure({
  routes,
  title,
  silkRoad,
  trackHref,
}: {
  routes: Pick<TopicRoute, 'id' | 'name' | 'period'>[]
  silkRoad: boolean
  title: string
  trackHref?: string | null
}) {
  const figure = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const enlarge = useRef<HTMLButtonElement>(null)
  const returnFocus = useRef<HTMLElement | null>(null)
  const [near, setNear] = useState(false)
  const [collapsed, setCollapsed] = useState(!silkRoad)
  const [view, setView] = useState(silkRoad ? silkRoadViews[0] : undefined)
  const [opened, setOpened] = useState<{ routeId?: string; selected?: number } | null>(null)
  const routeIds = useMemo(() => routes.map((route) => route.id), [routes])
  useEffect(() => {
    const element = silkRoad ? stage.current : figure.current
    if (!element) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        setNear(
          (mounted) =>
            entry.isIntersecting && (!silkRoad || mounted || entry.intersectionRatio >= 0.2),
        )
      },
      { rootMargin: silkRoad ? '0px' : '240px', threshold: silkRoad ? [0, 0.2] : 0 },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [silkRoad])
  function open(routeId?: string, selected = -1, trigger?: HTMLElement) {
    const active = document.activeElement
    returnFocus.current =
      trigger ?? (active instanceof HTMLElement && figure.current?.contains(active) ? active : null)
    setOpened({ routeId, selected })
  }
  function close() {
    setOpened(null)
    requestAnimationFrame(() => {
      const target = returnFocus.current?.isConnected ? returnFocus.current : enlarge.current
      target?.focus({ preventScroll: true })
    })
  }
  if (!routes.length) return null
  const visibleIds = collapsed ? undefined : view?.routeIds
  const visibleRoutes = visibleIds
    ? routes.filter((route) => visibleIds.includes(route.id))
    : routes
  const placeholder = (
    <div className="topic-route-placeholder" role="status">
      <strong>{title}</strong>
      <span>{opened ? '正在大图中阅读' : '正在载入路线地图…'}</span>
    </div>
  )
  return (
    <figure
      ref={figure}
      id="topic-route-overview"
      tabIndex={-1}
      className="topic-route-entry topic-route-overview"
      data-article-block="route-overview"
      aria-label={title}
    >
      <figcaption className="topic-route-overview-heading">
        <strong>{title}</strong>
        <span>路线总览 · {visibleRoutes.length} 条路线</span>
      </figcaption>
      {silkRoad && !collapsed && (
        <div className="silk-road-views" role="group" aria-label="选择路线范围">
          <span>查看</span>
          {silkRoadViews.map((preset) => (
            <button
              key={preset.label}
              aria-pressed={view?.label === preset.label}
              onClick={() => setView({ ...preset })}
            >
              {preset.label}
            </button>
          ))}
        </div>
      )}
      <div ref={stage}>
        {!collapsed &&
          (near && !opened ? (
            <CanvasBoundary onRetry={() => window.location.reload()}>
              <Suspense fallback={placeholder}>
                <RouteOverviewMap
                  silkRoad={silkRoad}
                  view={view}
                  routeIds={routeIds}
                  onSelect={(routeId, index) => open(routeId, index)}
                />
              </Suspense>
            </CanvasBoundary>
          ) : (
            placeholder
          ))}
      </div>
      <div className="topic-route-legend" aria-label="总览中的路线">
        {visibleRoutes.map((route) => (
          <button
            key={route.id}
            data-route-id={route.id}
            onClick={(event) => open(route.id, -1, event.currentTarget)}
          >
            <span style={{ background: routeColors[routes.indexOf(route) % routeColors.length] }} />
            <span>
              {route.name}
              <small>{route.period}</small>
            </span>
          </button>
        ))}
      </div>
      <p className="topic-route-overview-caption">
        {silkRoad
          ? '底图呈现现代地形，虚线连接沿途的主要地点。'
          : '各条路线的年代见图例，虚线表示主要地点间的示意联系。'}
        点地名或选择路线，可放大并逐站阅读。
      </p>
      <div className="topic-route-overview-actions">
        {trackHref && (
          <a className="topic-track-link" href={trackHref}>
            进入轨迹看全程
          </a>
        )}
        <button
          ref={enlarge}
          className="topic-route-open"
          onClick={(event) => open(visibleRoutes[0]?.id, -1, event.currentTarget)}
        >
          <Expand size={16} />
          放大查看路线与地点
        </button>
        <button
          className="topic-route-visibility"
          aria-expanded={!collapsed}
          aria-label={`${collapsed ? '展开' : '收起'}路线总览`}
          onClick={() => {
            setCollapsed(!collapsed)
            setNear(true)
          }}
        >
          {collapsed ? <Plus size={14} /> : <Minus size={14} />}
          {collapsed ? '展开地图' : '收起地图'}
        </button>
      </div>
      {opened && (
        <CanvasBoundary onRetry={() => window.location.reload()}>
          <Suspense fallback={<p role="status">正在打开路线…</p>}>
            <TopicRouteReader
              silkRoad={silkRoad}
              routeIds={routeIds}
              initialRouteId={opened.routeId}
              initialSelected={opened.selected}
              onClose={close}
            />
          </Suspense>
        </CanvasBoundary>
      )}
    </figure>
  )
}
