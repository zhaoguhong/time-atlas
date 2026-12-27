import { useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Minus, Plus, RotateCcw, RotateCw, Scan } from 'lucide-react'
import grid from '../data/generated/expedition.json'
import { labelLeader, layoutMapLabels } from '../lib/map-labels'
import { pickMapPoint, useViewport } from './StoryMap'
import type { StoryControls } from './StoryReader'
import { useMapGestures } from './use-map-gestures'
import { projectGround, reliefUrl, type Ground, type View } from './relief'
import { frameRoute, regionalRivers, type ExpeditionRoute } from './expedition-path'
import { useTerrain } from './use-terrain'
import './expedition-map.css'

function useCamera(target: View, instant: boolean) {
  const { x, y, zoom, bearing, tilt } = target
  const last = useRef<View | null>(null)
  const direct = useRef(false)
  const [view, update] = useState(target)
  useLayoutEffect(() => {
    const next = { x, y, zoom, bearing, tilt }
    const start = last.current
    const commit = (v: View) => {
      last.current = v
      update(v)
    }
    if (
      !start ||
      instant ||
      direct.current ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      direct.current = false
      commit(next)
      return
    }
    const begin = performance.now()
    let frame = 0
    function animate(now: number) {
      const t = Math.max(0, Math.min(1, (now - begin) / 840))
      const f = t * t * (3 - 2 * t)
      const value = (a: number, b: number) => a + (b - a) * f
      commit({
        x: value(start!.x, x),
        y: value(start!.y, y),
        bearing: value(start!.bearing, bearing),
        tilt: value(start!.tilt, tilt),
        zoom: start!.zoom * (zoom / start!.zoom) ** f,
      })
      if (t < 1) frame = requestAnimationFrame(animate)
    }
    frame = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frame)
  }, [x, y, zoom, bearing, tilt, instant])
  return { view, direct }
}

// Interpolate distance along the terrain samples, including bends in the road.
// Switching chapters, dragging a long distance or changing origin jumps directly.
function useTravel(km: number | undefined, segment: string) {
  const [position, move] = useState(km)
  const last = useRef({ segment, position: km })
  useLayoutEffect(() => {
    const start = last.current.position
    const commit = (position: number | undefined) => {
      last.current = { segment, position }
      move(position)
    }
    if (
      km === undefined ||
      start === undefined ||
      !segment ||
      segment !== last.current.segment ||
      Math.abs(km - start) > 29 ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      commit(km)
      return
    }
    const begin = performance.now()
    let frame = 0
    const advance = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - begin) / 380))
      commit(start + (km - start) * (3 - 2 * t) * t * t)
      if (t < 1) frame = requestAnimationFrame(advance)
    }
    frame = requestAnimationFrame(advance)
    return () => cancelAnimationFrame(frame)
  }, [km, segment])
  return position
}

interface MapProps {
  route: ExpeditionRoute
  scene: number
  km: number
  convoyKm?: number
  home?: { from: number; exit?: () => void }
  blocked?: { from: number; to: number }
  stocks?: { 江口: string; 斜峪关: string }
  supply: boolean
  dark: boolean
  expanded: boolean
  flat: boolean
  toggle: () => void
  choose: (km: number) => void
  inspect?: StoryControls['inspect']
  readout?: string
  comparison?: { summary: string; open: () => void }
  children?: ReactNode
  print?: boolean
}

export function ExpeditionMap({
  route,
  scene,
  km,
  convoyKm,
  home,
  blocked,
  stocks,
  supply,
  dark,
  expanded,
  flat,
  toggle,
  choose,
  inspect,
  readout,
  comparison,
  children,
  print = false,
}: MapProps) {
  const { ref, width, height } = useViewport(expanded)
  const { canvas, renderer, status, retry, reload } = useTerrain()
  const [zoom, zoomBy] = useState(1)
  const [turn, rotate] = useState(0)
  const [pitch, tiltBy] = useState(0)
  const [pan, translate] = useState({ x: 0, y: 0 })
  const short = height < 435
  const compact = height < 295
  const narrow = width < 510
  const wide = width > height * 1.2
  const overview = scene !== 1 && scene !== 4
  const rear = scene === 4
  const moving = useTravel(
    rear ? convoyKm : km,
    !print && scene >= 2 && scene <= 4 ? route.origin + scene + (home ? 'home' : '') : '',
  )
  const armyKm = rear ? km : (moving ?? km)
  const faceDown = flat || status !== 'relief'
  const tilt = faceDown ? 0 : Math.max(18, Math.min(66, (rear ? 44 : overview ? 51 : 56) + pitch))
  const bearing = (faceDown ? 0 : rear ? 44 : scene === 1 ? 16 : wide ? 40 : 20) + turn
  const foot = print
    ? 55
    : scene === 1
      ? short
        ? 72
        : 126
      : home && narrow
        ? short
          ? 78
          : 105
        : short
          ? 59
          : 86
  const top = print ? 50 : short ? 45 : 72
  const right = print ? 22 : short ? 48 : 70
  const viewbox = useMemo(
    () => ({ width, height, cx: (width + 12 - right) / 2, cy: (height + top - foot) / 2 }),
    [width, height, right, top, foot],
  )
  const band = Math.round(km / 6) * 6
  const focus = useMemo(
    () =>
      overview
        ? route.points
        : rear
          ? route.points.slice(-102)
          : route.points.slice(
              Math.max(0, band * 2 - 82),
              Math.min(route.points.length, band * 2 + 83),
            ),
    [route, overview, rear, band],
  )
  const frame = frameRoute(
    focus,
    Math.max(60, width - (short ? 95 : 171)),
    Math.max(60, height - top - foot - (short ? 26 : 70)),
    bearing,
    tilt,
  )
  const target = { ...frame, zoom: frame.zoom * zoom, x: frame.x + pan.x, y: frame.y + pan.y }
  const { view, direct } = useCamera(target, !width || !height || !renderer.current || print)
  const interactive = expanded || zoom > 1.001
  const { active, events } = useMapGestures(
    ref,
    interactive,
    expanded,
    () => ({ zoom, pan }),
    (origin, { from, to, ratio }) => {
      const z = Math.max(0.7, Math.min(3.5, origin.zoom * ratio))
      // Invert the tilted, rotated frame at the same reference elevation as
      // projectGround, keeping the point between both fingers in place.
      const dx = ((from.x - viewbox.cx) / origin.zoom - (to.x - viewbox.cx) / z) / frame.zoom
      const dy =
        ((from.y - viewbox.cy) / origin.zoom - (to.y - viewbox.cy) / z) /
        frame.zoom /
        Math.cos((tilt * Math.PI) / 180)
      const a = (bearing * Math.PI) / 180
      const bound = (v: number) => Math.min(90, Math.max(-90, v))
      // Trackpad and keyboard input must follow the user, without replaying
      // the chapter transition for each wheel tick or key repeat.
      direct.current = true
      zoomBy(z)
      translate({
        x: bound(origin.pan.x + dx * Math.cos(a) + dy * Math.sin(a)),
        y: bound(origin.pan.y - dx * Math.sin(a) + dy * Math.cos(a)),
      })
    },
  )
  useLayoutEffect(() => {
    if (status === 'relief') renderer.current?.draw(view, viewbox, dark)
  }, [status, view, viewbox, dark, renderer])
  function reset() {
    active.current = null
    direct.current = false
    zoomBy(1)
    rotate(0)
    tiltBy(0)
    translate({ x: 0, y: 0 })
  }
  useLayoutEffect(() => {
    reset()
  }, [scene, route.origin, expanded, flat, home?.from])
  useLayoutEffect(() => {
    if (scene === 1) translate({ x: 0, y: 0 })
  }, [scene, km])
  const project = (p: Ground) => projectGround(p, view, viewbox)
  const trace = (points: Ground[]) =>
    points
      .map((p) => {
        const { x, y } = project(p)
        return x.toFixed(1) + ',' + y.toFixed(1)
      })
      .join(' ')
  const routeLine = trace(route.points)
  const passed = trace([...route.points.slice(0, Math.floor(armyKm * 2) + 1), route.at(armyKm)])
  const point = project(route.at(armyKm))
  const convoy = rear && moving !== undefined ? project(route.at(moving)) : undefined
  const north = route.stops.find((stop) => stop.name === '斜峪关')!
  const shuttle = convoy ? trace(route.points.slice(north.km * 2)) : ''
  const turnPoint = home && project(route.at(home.from))
  const segment = (lo: number, hi: number) =>
    trace([
      route.at(lo),
      ...route.points.slice(Math.ceil(lo * 2), Math.floor(hi * 2) + 1),
      route.at(hi),
    ])
  const retraced = home ? segment(armyKm, home.from) : ''
  const gap =
    blocked && segment(Math.min(blocked.from, blocked.to), Math.max(blocked.from, blocked.to))
  const drawFlag = scene === 2 || scene === 3 || scene === 4
  const roads = scene !== 5
  const origin = project([0, 0, 1000])
  const extent = grid.km * view.zoom
  const spots = route.stops.filter(
    (s) =>
      s.km === 0 ||
      s.name === '五丈原' ||
      s.name === '斜峪关' ||
      s.name === '江口' ||
      s.name === '五里坡' ||
      s.name === '褒谷口' ||
      (!narrow && !short && ['马道', '太白', '桃川'].includes(s.name)) ||
      scene === 1,
  )
  const pins = spots.map(({ name, km: d }) => {
    const store = supply && (name === '江口' || name === '斜峪关')
    const label = name + (store ? '仓' : '')
    const stock = store ? stocks?.[name] : undefined
    const selected = Math.abs(d - armyKm) < 0.6
    const endpoint = d === 0 || d === route.length
    return {
      label,
      stock,
      name,
      km: d,
      ...project(route.at(d)),
      selected,
      store,
      priority: selected ? 15 : endpoint ? 11 : store ? 9 : name === '五里坡' ? 8 : 3,
      width:
        Math.max(
          label.length * (print ? 16 : short ? 12 : 15),
          (stock?.length ?? 0) * (short ? 7 : 8),
        ) + 16,
      height: stock ? (short ? 37 : 45) : short ? 22 : 28,
      markerRadius: rear && (selected || store) ? 15 : 7,
      clampEdges: true,
      leader: endpoint || selected || store,
    }
  })
  // Keep the flag clear of a nearby label or a short gap before a depot.
  const destination = blocked && project(route.at(blocked.to))
  const turnFlag =
    point.x > width - right - 36 ||
    (destination && destination.x > point.x && destination.y < point.y) ||
    pins.some(
      (p) =>
        Math.abs(p.km - armyKm) > 0.6 &&
        p.x >= point.x - 2 &&
        p.x < point.x + 36 &&
        p.y < point.y &&
        p.y > point.y - 42,
    )
  const flagDirection = turnFlag ? -1 : 1
  const landmarks =
    height > 310
      ? [
          { name: '秦 岭', p: [23, 4, 2210] },
          { name: '汉 水', p: [-45, 68, 515] },
          { name: '渭 水', p: [12, -76, 420] },
        ].map(({ name, p }) => ({
          name,
          ...project(p),
          areaLabel: true,
          width: 63,
          height: 24,
          priority: 2,
        }))
      : []
  const labels = layoutMapLabels([...pins, ...landmarks], { width, height }, [
    {
      x: 0,
      y: 0,
      width: print ? 232 : short ? (readout ? 228 : 222) : 310,
      height: print ? 54 : top - 7,
    },
    { x: width - right + 5, y: 0, width: right, height: Math.min(height, 280) },
    ...(drawFlag
      ? [{ x: point.x + (turnFlag ? -34 : -1), y: point.y - 35, width: 35, height: 30 }]
      : []),
    { x: 0, y: height - foot + 5, width, height: foot },
  ])
  return (
    <div
      {...(!print && events)}
      className="march-map"
      ref={ref}
      data-render={status}
      data-returning={!!home}
      data-blocked={!!blocked}
      data-shallow={short}
      data-compact={compact}
      data-dark={dark}
      data-flat={faceDown}
      data-print={print}
      aria-label={route.origin + '至五丈原的秦岭地形图'}
      role="group"
    >
      {status !== 'relief' && status !== 'trace' && (
        <img
          alt=""
          className="march-plane"
          src={reliefUrl}
          draggable={false}
          onError={(e) => {
            e.currentTarget.hidden = true
          }}
          style={{
            width: extent,
            height: extent,
            left: origin.x - extent / 2,
            top: origin.y - extent / 2,
            transform: 'rotate(' + view.bearing + 'deg)',
          }}
        />
      )}
      <canvas
        key={retry}
        ref={canvas}
        aria-hidden="true"
        style={{ visibility: status === 'relief' ? 'visible' : 'hidden' }}
      />
      <svg
        className="march-trace"
        width={width}
        height={height}
        aria-hidden="true"
        data-drag={interactive ? 'on' : undefined}
      >
        <g fill="none" strokeLinejoin="round" strokeLinecap="round">
          {status !== 'trace' &&
            regionalRivers.map((line, i) => (
              <polyline
                key={i}
                points={trace(line)}
                opacity=".9"
                stroke="#70c8e5"
                strokeWidth={short ? 1.5 : 2.5}
              />
            ))}
          <polyline
            points={routeLine}
            stroke="#2e2923"
            opacity=".7"
            strokeWidth={short ? 4.5 : 6.5}
          />
          <polyline
            points={routeLine}
            stroke="#fff6dc"
            strokeWidth={short ? 2.5 : 3.5}
            strokeDasharray="4 6"
          />
          {roads && scene !== 1 && (
            <polyline
              points={passed}
              stroke="#ffb549"
              strokeWidth={short ? 2.8 : 4.2}
              pathLength="100"
              className={scene === 0 ? 'march-reveal' : ''}
            />
          )}
          {turnPoint && (
            <g className="march-home">
              <polyline points={retraced} stroke="#143832" strokeWidth="6" />
              <polyline points={retraced} stroke="#91ffe2" strokeWidth={short ? 3 : 4} />
              <circle
                cx={turnPoint.x}
                cy={turnPoint.y}
                r={short ? 7 : 9}
                stroke="#91ffe2"
                strokeWidth="3"
                fill="#15423d"
              />
            </g>
          )}
          {convoy && (
            <g className="march-convoy">
              {!blocked && (
                <>
                  <polyline points={shuttle} stroke="#153d39" strokeWidth="6" />
                  <polyline
                    points={shuttle}
                    stroke="#a8f7e6"
                    strokeWidth="3"
                    strokeDasharray="5 5"
                  />
                </>
              )}
              <circle
                cx={convoy.x}
                cy={convoy.y}
                r="13"
                fill="#19675d"
                stroke="#c2ffea"
                strokeWidth="3"
              />
            </g>
          )}
          {gap && (
            <g className="march-blocked">
              <polyline points={gap} stroke="#3b1916" strokeWidth={short ? 6 : 9} />
              <polyline
                points={gap}
                stroke="#ff8d76"
                strokeWidth={short ? 3.5 : 5}
                strokeDasharray="7 7"
              />
            </g>
          )}
          {pins.map((p, i) => {
            if (p.y < top - 12 || p.y > height - foot + 15) return null
            const path = labelLeader(p, labels[i])
            return path && <path key={p.name} d={path} stroke="#fff1c4" strokeWidth="1.3" />
          })}
          {drawFlag && (
            <g
              transform={
                'translate(' + point.x + ' ' + point.y + ') scale(' + flagDirection + ' 1)'
              }
            >
              <circle fill="#a43d26" stroke="#fff3bd" r="8" strokeWidth="3" />
              <path stroke="#40261e" strokeWidth="3" d="M2-8L10-34" />
              <path fill="#bb4129" stroke="#ffdc8a" strokeWidth="1" d="M10-34l23 8-27 6z" />
            </g>
          )}
          {scene === 1 && (
            <circle
              cx={point.x}
              cy={point.y}
              r="10"
              stroke="#fffcec"
              strokeWidth="3"
              fill="#b13e25"
            />
          )}
        </g>
      </svg>
      {pins.map((p, i) => {
        if (p.x < 0 || p.y < top - 12 || p.x > width || p.y > height - foot + 15) return null
        const pos = labels[i]
        const style = { left: p.x, top: p.y }
        const mark = (
          <>
            {(!p.selected || (!drawFlag && scene !== 1)) && <i />}
            {pos && (
              <span
                style={{
                  left: pos.x - p.x + 12,
                  top: pos.y - p.y + 12,
                  width: p.width,
                  height: p.height,
                }}
              >
                {p.label}
                {p.stock && <small>{p.stock}</small>}
              </span>
            )}
          </>
        )
        return (
          <button
            key={p.name}
            className="march-place"
            data-store={p.store}
            data-current={p.selected}
            style={style}
            aria-label={'在剖面查看' + p.label}
            aria-description={p.stock ? '余粮 ' + p.stock : undefined}
            onClick={(event) => pickMapPoint(event, pins, i, (place) => choose(place.km), inspect)}
          >
            {mark}
          </button>
        )
      })}
      {landmarks.map((item, i) => {
        const pos = labels[pins.length + i]
        return pos ? (
          <span key={item.name} className="march-land" style={{ left: pos.x, top: pos.y }}>
            {item.name}
          </span>
        ) : null
      })}
      {print && (
        <div className="march-map-mode">
          <span className="march-north" style={{ transform: 'rotate(' + view.bearing + 'deg)' }}>
            北
          </span>
          <small>地势放大5倍 · 路线示意</small>
        </div>
      )}
      {!print && (
        <>
          <div className="march-map-mode">
            {status === 'relief' ? (
              <button
                title="切换立体与俯视"
                onClick={toggle}
                aria-label={flat ? '切换立体地形' : '切换俯视地图'}
              >
                {flat ? '立体' : '俯视'}
              </button>
            ) : status === 'loading' ? (
              <span>载入地形</span>
            ) : (
              <button
                onClick={reload}
                aria-label={(status === 'trace' ? '路线示意' : '平面图') + ' · 重试立体'}
              >
                <span>{status === 'trace' ? '路线示意' : '平面图'} · </span>重试立体
              </button>
            )}
            <span
              className="march-north"
              style={{ transform: 'rotate(' + view.bearing + 'deg)' }}
              aria-label="指北针"
            >
              北
            </span>
            {home?.exit ? (
              <button type="button" onClick={home.exit}>
                退出回程
              </button>
            ) : comparison ? (
              <button
                type="button"
                onClick={comparison.open}
                aria-label={'看对照，' + (readout ?? comparison.summary)}
                title={readout ?? comparison.summary}
                aria-haspopup="dialog"
                className="march-open-comparison"
              >
                {comparison.summary} <b>看对照</b>
              </button>
            ) : (
              <small className={readout ? 'march-readout' : undefined}>
                {readout ?? (!faceDown ? '地势放大5倍 · ' : '') + '路线示意'}
              </small>
            )}
          </div>
          <div className="stage-tools march-tools">
            <button
              aria-label="放大地图"
              disabled={zoom >= 3.5}
              onClick={() => zoomBy((v) => Math.min(3.5, v * 1.4))}
            >
              <Plus />
            </button>
            <button
              aria-label="缩小地图"
              disabled={zoom <= 0.7}
              onClick={() => zoomBy((v) => Math.max(0.7, v / 1.4))}
            >
              <Minus />
            </button>
            {(!compact || expanded) && (
              <button aria-label="旋转地图" onClick={() => rotate((v) => v + 30)}>
                <RotateCw />
              </button>
            )}
            {expanded && !faceDown && (
              <button
                aria-label="改变俯角"
                title="改变俯角"
                onClick={() => tiltBy((v) => (v <= -30 ? 12 : v - 15))}
              >
                <RotateCcw />
              </button>
            )}
            <button aria-label="复位地图" onClick={reset}>
              <Scan />
            </button>
          </div>
          {children}
        </>
      )}
    </div>
  )
}
