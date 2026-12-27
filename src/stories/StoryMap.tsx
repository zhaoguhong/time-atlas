import { useId, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import { Check, ChevronDown, Minus, Plus, Scan } from 'lucide-react'
import { crossingGap, routePointer } from './route-pointer'
import { labelLeader, layoutMapLabels } from '../lib/map-labels'
import rivers from '../data/generated/story-rivers.json'
import { siteBase } from '../lib/article-url'
import { useMapGestures } from './use-map-gestures'
import type { StoryControls } from './StoryReader'
import { TerrainSection, type SectionControl } from './TerrainSection'
import { insetWindow, readTransect, regionProjector, terrainSource, type RegionId } from './regions'
import { useTerrain } from './use-terrain'
import './story-map.css'

export type Position = readonly [number, number]
export type Bounds = readonly [west: number, south: number, east: number, north: number]
export interface MapStop {
  key: string
  name: string
  point: Position
  color?: string
  selected?: boolean
  focus?: boolean
  fixed?: boolean
  /** A short crossing may be too narrow for its own arrowhead and two labels. */
  crossingFrom?: string
  /** Value divided by the maximum shown, encoded by circle area. */
  shareOfMax?: number
}
export interface MapLine {
  id: string
  points: readonly Position[]
  color: string
  dashed?: boolean
  width?: number
  blocked?: boolean
  arrow?: boolean
}
type Camera = { x: number; y: number; scale: number }
const size = 512
const world = 32 * size

function showPointChoices<T extends { name: string; selected?: boolean }>(
  inspect: StoryControls['inspect'],
  title: string,
  choices: T[],
  pick: (point: T) => void,
) {
  inspect({
    title,
    content: (
      <form method="dialog" className="story-nearby">
        {choices.map((p) => (
          <button key={p.name} aria-pressed={p.selected} onClick={() => pick(p)}>
            {p.selected && <Check aria-hidden="true" />}
            {p.name}
          </button>
        ))}
      </form>
    ),
  })
}

/** Text labels and keyboard activation identify one place. A tap on a group
 * of overlapping dots should not silently select whichever was drawn last. */
export function pickMapPoint<T extends { name: string; x: number; y: number; fixed?: boolean }>(
  event: MouseEvent<HTMLButtonElement>,
  points: T[],
  index: number,
  pick: (point: T) => void,
  inspect?: StoryControls['inspect'],
) {
  const point = points[index]
  if (!inspect || event.detail === 0 || (event.target as Element).closest('span'))
    return pick(point)
  const rect = event.currentTarget.getBoundingClientRect()
  const x = point.x + event.clientX - rect.left - rect.width / 2
  const y = point.y + event.clientY - rect.top - rect.height / 2
  const distance = (p: T) => Math.hypot(p.x - x, p.y - y)
  const nearby = points.filter(
    (p) => !p.fixed && (p === point || distance(p) <= rect.width / 2 + 1),
  )
  if (nearby.length === 1) return pick(point)
  showPointChoices(
    inspect,
    '选择地图上的地点',
    nearby.sort((a, b) => distance(a) - distance(b)),
    pick,
  )
}

function mercator([lng, lat]: Position) {
  return {
    x: (world * (lng + 180)) / 360,
    y: (world * (1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI)) / 2,
  }
}
export function useViewport<T extends HTMLElement = HTMLDivElement>(expanded = false) {
  const ref = useRef<T>(null)
  const [area, measure] = useState({ width: 0, height: 0 })
  useLayoutEffect(() => {
    const el = ref.current!
    const fit = () => {
      const width = el.clientWidth,
        height = el.clientHeight
      measure((old) => (old.width === width && old.height === height ? old : { width, height }))
    }
    // A layout switch can rotate the illustration. Size it before the first
    // expanded paint, then track further window and orientation changes.
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(el)
    return () => observer.disconnect()
  }, [expanded])
  return { ref, ...area }
}
export function MapCredit() {
  return (
    <p>
      地貌底图来自{' '}
      <a href="https://www.naturalearthdata.com/" target="_blank" rel="noreferrer">
        Natural Earth
      </a>
      。使用现代海岸线、河道与地形，不标历史疆界。图上的点、线表示大致位置和方向。双指捏合或按加减键缩放，放大后可以拖动地图。
    </p>
  )
}

export function StoryMap({
  bounds,
  stops,
  lines = [],
  onPick,
  picker,
  inspect,
  expanded,
  label,
  shortLabel,
  caption,
  children,
  foot = 0,
  shortFoot = foot,
  dark,
  water = false,
  region: base,
  detail,
  flat = false,
  section,
}: {
  bounds: Bounds
  stops: MapStop[]
  lines?: MapLine[]
  onPick?: (key: string) => void
  picker?: string
  inspect?: StoryControls['inspect']
  expanded: boolean
  label: string
  shortLabel?: string
  caption?: ReactNode
  children?: ReactNode
  foot?: number
  shortFoot?: number
  dark?: boolean
  water?: boolean | readonly string[]
  region?: RegionId
  detail?: RegionId
  flat?: boolean
  section?: SectionControl
}) {
  const { ref, width, height } = useViewport(expanded)
  const clip = useId()
  const [camera, move] = useState<Camera | null>(null)
  const wideSource = base && terrainSource(base)
  const wide = useTerrain(wideSource, !!wideSource && !!camera)
  const relief = !!base && wide.status === 'relief'
  const tilt = relief && !flat ? 38 : 0
  const inset =
    base && detail && camera ? insetWindow(base, detail, camera, width, height, tilt) : null
  const fineSource = detail && terrainSource(detail)
  // The profile needs the local grid even when the wide map fills the viewport.
  // Keep it on hand once either the camera or a profile has requested it.
  const [requested, request] = useState(false)
  const needDetail = !!detail && (!!section || !!inset?.fits)
  useLayoutEffect(() => {
    if (needDetail && !requested) request(true)
  }, [needDetail, requested])
  // A shared profile can request both grids before the camera has mounted the canvases.
  const fine = useTerrain(fineSource, !!fineSource && requested && !!camera)
  const close =
    inset?.fits &&
    (relief ? fine.status === 'relief' : wide.status === 'plane' && fine.status === 'plane')
  const dx = close ? inset.dx : 0
  const source = close ? fineSource : wideSource
  const region = close ? detail : base
  const { renderer, samples } = close ? fine : wide
  const { status, reload } = wide
  const local = region ? regionProjector(region, samples.current, tilt) : mercator
  function project(point: Position) {
    const p = local(point)
    return { x: p.x + dx, y: p.y }
  }
  const last = useRef<Camera | null>(null)
  const [free, explore] = useState(false)
  const [w, s, e, n] = bounds
  const shallow = height < 440
  // A fixed transect must give the same readings on either side of the
  // camera's switching threshold, including after portrait/landscape rotation.
  const loadingProfile = status === 'loading' || (detail && fine.status === 'loading')
  const profile =
    section && !loadingProfile
      ? detail && fine.samples.current
        ? readTransect(detail, fine.samples.current, section.line)
        : base && wide.samples.current
          ? readTransect(base, wide.samples.current, section.line)
          : null
      : null
  const inlineTools = (foot > 0 || section) && height < Math.max(foot, section ? 100 : 0) + 138
  const visibleLabel = shortLabel && width < (inlineTools ? 464 : 356) ? shortLabel : label
  // Keep a second way to reach every stop when several dots share a tap target.
  const choices = stops.filter((p) => !p.fixed)
  const chooseStop =
    picker && onPick && inspect && choices.length
      ? () => showPointChoices(inspect, '选择' + picker, choices, (p) => onPick(p.key))
      : null
  const top = shallow ? 44 : 72
  const bottom = profile
    ? shallow
      ? height < 280
        ? 80
        : 98
      : 136
    : (inlineTools ? shortFoot : region && height < 280 ? Math.max(64, shortFoot) : foot) ||
      (shallow ? 40 : 70)
  const left = shallow ? 22 : 42
  const right = shallow ? 53 : 84
  const cx = (width + left - right) / 2
  const cy = (height + top - bottom) / 2
  const fitPoint = base ? regionProjector(base, null, tilt) : mercator
  const nw = fitPoint([w, n]),
    se = fitPoint([e, s])
  useLayoutEffect(() => {
    if (!relief || !camera) return
    renderer.current?.draw(
      {
        x: camera.x - dx,
        y: camera.y / Math.cos((tilt * Math.PI) / 180),
        zoom: camera.scale,
        bearing: 0,
        tilt,
      },
      { width, height, cx, cy },
      !!dark,
    )
  }, [width, height, cx, cy, dark, camera, tilt, renderer, relief, dx])
  const fit = Math.max(
    0.04,
    Math.min((width - left - right) / (se.x - nw.x), (height - top - bottom) / (se.y - nw.y)),
  )
  const centerX = (nw.x + se.x) / 2
  const centerY = (nw.y + se.y) / 2
  const movable = expanded || (free && !!camera && camera.scale > fit * 1.001)
  const frame = useRef(0)
  const position = (next: Camera) => {
    last.current = next
    move(next)
  }
  const { active, events } = useMapGestures(
    ref,
    movable,
    expanded,
    () => last.current,
    (origin, { from, to, ratio }) => {
      cancelAnimationFrame(frame.current)
      const scale = Math.max(fit * 0.67, Math.min(fit * 5, origin.scale * ratio))
      const bounded = (v: number, mid: number, range: number) =>
        Math.max(mid - range, Math.min(mid + range, v))
      explore(true)
      position({
        x: bounded(
          origin.x + (from.x - cx) / origin.scale - (to.x - cx) / scale,
          centerX,
          (se.x - nw.x) * 0.78,
        ),
        y: bounded(
          origin.y + (from.y - cy) / origin.scale - (to.y - cy) / scale,
          centerY,
          (se.y - nw.y) * 0.78,
        ),
        scale,
      })
    },
  )
  useLayoutEffect(() => {
    if (!width || !height) return
    const end = { x: centerX, y: centerY, scale: fit }
    const start = last.current
    explore(false)
    active.current = null
    if (!start || window.matchMedia('(prefers-reduced-motion: reduce)').matches) position(end)
    else {
      const begin = performance.now()
      function animate(time: number) {
        const t = Math.min(1, Math.max(0, (time - begin) / 760))
        const f = t * t * (3 - 2 * t)
        position({
          x: start!.x + (end.x - start!.x) * f,
          y: start!.y + (end.y - start!.y) * f,
          scale: start!.scale * (fit / start!.scale) ** f,
        })
        if (t < 1) frame.current = requestAnimationFrame(animate)
      }
      frame.current = requestAnimationFrame(animate)
    }
    return () => cancelAnimationFrame(frame.current)
  }, [width, height, centerX, centerY, fit, active])
  // Picking a city in the reading pane should also find it on a zoomed map.
  // Recenter only on a new selection so the user can still pan away freely.
  const choice =
    profile && section
      ? { key: 'section' + section.index, point: profile[section.index].point }
      : stops.find((s) => s.selected)
  const priorChoice = useRef<string | undefined>(undefined)
  useLayoutEffect(() => {
    const previous = priorChoice.current
    priorChoice.current = choice?.key
    const view = last.current
    if (!free || !choice || choice.key === previous || !view) return
    const p = project(choice.point)
    const x = cx + (p.x - view.x) * view.scale
    const y = cy + (p.y - view.y) * view.scale
    if (x >= left && x <= width - right && y >= top && y <= height - bottom) return
    cancelAnimationFrame(frame.current)
    active.current = null
    position({ ...p, scale: view.scale })
  }, [choice, free, cx, cy, width, height, left, right, top, bottom, active])
  if (!camera) return <div ref={ref} className="story-map" />
  const { x, y, scale } = camera
  const dex = (px: number) => cx + (px - x) * scale
  const dey = (py: number) => cy + (py - y) * scale
  function plot(point: Position) {
    const a = project(point)
    return { x: dex(a.x), y: dey(a.y) }
  }
  function adjust(ratio: number) {
    cancelAnimationFrame(frame.current)
    if (!ratio) {
      active.current = null
      explore(false)
      position({ x: centerX, y: centerY, scale: fit })
      return
    }
    explore(true)
    position({ x, y, scale: Math.max(fit * 0.67, Math.min(fit * 5, scale * ratio)) })
  }
  const tiles: ReactNode[] = []
  // A very wide viewport can cross the date line. Wrap the global terrain,
  // leaving the historical markers and the detailed regional tiles in place.
  if (source) {
    if (!relief && status !== 'trace') {
      const extent = source.grid.km * scale
      tiles.push(
        <image
          key={region}
          href={source.photo}
          x={dex(dx) - extent / 2}
          y={dey(0) - extent / 2}
          width={extent}
          height={extent}
        />,
      )
    }
  } else {
    const coarse = size * 8
    for (
      let i = Math.floor((x - cx / scale) / coarse);
      i <= (x + (width - cx) / scale) / coarse;
      i++
    )
      for (
        let j = Math.max(0, Math.floor((y - cy / scale) / coarse));
        j <= Math.min(3, (y + (height - cy) / scale) / coarse);
        j++
      ) {
        tiles.push(
          <image
            key={'coarse' + i + '-' + j}
            x={dex(i * coarse)}
            y={dey(j * coarse)}
            width={coarse * scale + 1}
            height={coarse * scale + 1}
            preserveAspectRatio="none"
            href={siteBase + 'images/terrain/2/' + (((i % 4) + 4) % 4) + '/' + j + '.webp'}
          />,
        )
      }
    for (
      let i = Math.max(18, Math.floor((x - cx / scale) / size));
      i <= Math.min(28, (x + (width - cx) / scale) / size);
      i++
    )
      for (
        let j = Math.max(10, Math.floor((y - cy / scale) / size));
        j <= Math.min(19, (y + (height - cy) / scale) / size);
        j++
      ) {
        tiles.push(
          <image
            key={i + '-' + j}
            x={dex(i * size)}
            y={dey(j * size)}
            width={size * scale + 1}
            height={size * scale + 1}
            preserveAspectRatio="none"
            href={siteBase + 'images/terrain/5/' + i + '/' + j + '.webp'}
          />,
        )
      }
  }
  const profilePath = profile
    ?.map(({ point }) => {
      const v = plot(point)
      return v.x + ',' + v.y
    })
    .join(' ')
  const pointer = profile && section ? plot(profile[section.index].point) : null
  const projected = stops.map((stop) => ({ ...stop, ...plot(stop.point) }))
  const combined = new Set<string>()
  if (!onPick)
    for (const target of projected) {
      if (!target.crossingFrom) continue
      const start = projected.find((p) => p.key === target.crossingFrom)
      if (start && Math.hypot(target.x - start.x, target.y - start.y) < crossingGap) {
        combined.add(start.key)
        target.name = start.name + '→' + target.name
        target.focus = true
      }
    }
  const points = projected
    .filter((stop) => !combined.has(stop.key))
    .map((stop) => ({
      ...stop,
      width: stop.name.length * (shallow ? 12 : 15) + 16,
      height: shallow ? 23 : 28,
      markerRadius:
        stop.shareOfMax === undefined
          ? 8
          : Math.sqrt(stop.shareOfMax) * Math.min(32, Math.max(12, Math.min(height, width) / 14)),
      priority: stop.selected ? 10 : stop.focus ? 5 : 1,
      clampEdges: true,
      leader: !!(stop.selected || stop.focus),
    }))
  const layout = layoutMapLabels(points, { width, height }, [
    { x: width - right + 8, y: 0, width: right, height: 205 },
    {
      x: 0,
      y: 0,
      width: inlineTools ? width : visibleLabel.length * 15 + (chooseStop ? 118 : 56),
      height: shallow ? 46 : 62,
    },
    { x: 0, y: height - bottom + (region ? 0 : 8), width, height: bottom },
  ])
  return (
    <div
      ref={ref}
      {...events}
      className="story-map"
      role="group"
      aria-label={label + '示意图'}
      data-shallow={shallow}
      data-profile={!!profile}
      data-compact={height < 280}
      data-inline-tools={inlineTools}
      data-dark={dark}
      data-region={base}
      data-terrain={region}
      data-render={region ? status : undefined}
    >
      {wideSource && (
        <canvas
          aria-hidden="true"
          ref={wide.canvas}
          key={'wide' + wide.retry}
          style={{ visibility: relief && !close ? 'visible' : 'hidden' }}
        />
      )}
      {fineSource && requested && (
        <canvas
          aria-hidden="true"
          ref={fine.canvas}
          key={'fine' + fine.retry}
          style={{ visibility: relief && close ? 'visible' : 'hidden' }}
        />
      )}
      <svg
        className="story-cartography"
        width={width}
        height={height}
        aria-hidden="true"
        data-drag={movable ? 'on' : undefined}
      >
        <g className="story-relief">{tiles}</g>
        {source && water && (
          <defs>
            <clipPath id={clip}>
              <rect
                x={dex(dx - source.grid.km * 0.45)}
                y={dey(-source.grid.km * 0.45 * Math.cos((tilt * Math.PI) / 180))}
                width={source.grid.km * 0.9 * scale}
                height={source.grid.km * 0.9 * scale * Math.cos((tilt * Math.PI) / 180)}
              />
            </clipPath>
          </defs>
        )}
        {water &&
          rivers
            .filter(({ river }) =>
              water === true ? ['han', 'wei', 'yangtze'].includes(river) : water.includes(river),
            )
            .map(({ river, points }, i) => (
              <polyline
                key={i}
                clipPath={source ? 'url(#' + clip + ')' : undefined}
                points={points
                  .map((p) => {
                    const v = plot([p[0], p[1]])
                    return v.x + ',' + v.y
                  })
                  .join(' ')}
                fill="none"
                stroke={dark ? '#a4ddfa' : '#397997'}
                strokeOpacity=".82"
                strokeWidth={Math.max(1.1, Math.min(4, scale * (river === 'yangtze' ? 2.4 : 1.4)))}
              />
            ))}
        {lines.map(({ points, id, color, dashed, width: stroke = 4, blocked, arrow }) => {
          const pixels = points.map(plot)
          const path = pixels.map((p) => p.x + ',' + p.y).join(' ')
          const end = pixels.at(-1)
          const toMarker =
            !!end &&
            stops.some(({ point }) => {
              const p = plot(point)
              return Math.hypot(p.x - end.x, p.y - end.y) < 12
            })
          const pointer =
            arrow &&
            routePointer(
              pixels,
              toMarker,
              stops.some((s) => s.crossingFrom),
            )
          return (
            <g
              key={id}
              fill="none"
              strokeLinejoin="round"
              strokeLinecap="round"
              opacity={blocked ? 0.57 : 1}
            >
              <polyline points={path} stroke="#fff9ea" strokeWidth={stroke + 2.8} opacity=".8" />
              <polyline
                points={path}
                stroke={blocked ? '#574e4a' : color}
                strokeWidth={stroke}
                pathLength={dashed || blocked ? undefined : 100}
                strokeDasharray={dashed || blocked ? '6 7' : 100}
                className={dashed || blocked ? '' : 'story-line-draw'}
              />
              {pointer && (
                <path
                  className="route-pointer"
                  d="M-10 -5 L0 0 L-10 5"
                  stroke={color}
                  strokeWidth={stroke}
                  transform={
                    'translate(' +
                    pointer.x +
                    ' ' +
                    pointer.y +
                    ') rotate(' +
                    pointer.angle +
                    ') scale(' +
                    pointer.scale +
                    ')'
                  }
                />
              )}
              {!blocked && !dashed && (
                <polyline
                  points={path}
                  stroke="#fff3bd"
                  opacity=".82"
                  strokeWidth={stroke * 0.55}
                  pathLength={100}
                  strokeDasharray="1 12"
                  className="story-line-flow"
                />
              )}
            </g>
          )
        })}
        {points.map((p) =>
          p.shareOfMax === undefined ? null : (
            <circle
              key={p.key}
              className="story-quantity"
              cx={p.x}
              cy={p.y}
              r={p.markerRadius}
              fill={p.color}
              fillOpacity=".52"
              stroke={dark ? '#fff4d6' : p.color}
              strokeWidth={p.selected ? 2.5 : 1.1}
            />
          ),
        )}
        {pointer && (
          <g className="terrain-trace">
            <polyline points={profilePath} stroke="#1c4445" strokeWidth="3" fill="none" />
            <polyline
              points={profilePath}
              stroke="#fff6dc"
              strokeWidth="1.6"
              strokeDasharray="4 4"
              fill="none"
            />
            <circle
              cx={pointer.x}
              cy={pointer.y}
              r={7}
              fill="#bb4320"
              stroke="#fff7dc"
              strokeWidth={2}
            />
          </g>
        )}
        {points.map((p, i) => {
          const path = labelLeader(p, layout[i])
          return (
            path && (
              <g key={p.key} fill="none" opacity={p.leader ? 1 : 0.75}>
                <path d={path} stroke="#fff9ea" strokeWidth={p.leader ? 3 : 2.5} />
                <path d={path} stroke={p.color || '#543422'} strokeWidth={p.leader ? 1.5 : 1} />
              </g>
            )
          )
        })}
      </svg>
      {points.map(
        (
          { key, name, x, y, color, selected, focus, width: labelWidth, height: labelHeight },
          i,
        ) => {
          const labelPos = layout[i]
          if (x < 0 || y < 0 || x > width || y > height) return null
          const props = {
            className: 'story-pin',
            style: { left: x, top: y, color: color || '#954526' },
            'data-priority': !!(selected || focus),
            'data-chosen': selected,
            'data-quantity': points[i].shareOfMax !== undefined || undefined,
            'data-nearby':
              region &&
              points.some((other, n) => n !== i && Math.hypot(x - other.x, y - other.y) < 24),
          }
          const mark = (
            <>
              <i />
              {labelPos && (
                <span
                  style={{
                    left: labelPos.x - x + 13,
                    top: labelPos.y - y + 13,
                    width: labelWidth,
                    height: labelHeight,
                  }}
                >
                  {name}
                </span>
              )}
            </>
          )
          return onPick && !points[i].fixed ? (
            <button
              key={key}
              {...props}
              title={name}
              aria-label={'查看' + name}
              aria-pressed={!!selected}
              onClick={(event) => pickMapPoint(event, points, i, (p) => onPick(p.key), inspect)}
            >
              {mark}
            </button>
          ) : (
            <div key={key} {...props}>
              {mark}
            </div>
          )
        },
      )}
      {chooseStop ? (
        <button
          className="stage-label"
          aria-haspopup="dialog"
          title={'选择' + picker}
          onClick={chooseStop}
        >
          {visibleLabel}
          <span>
            {picker}
            <ChevronDown aria-hidden="true" />
          </span>
        </button>
      ) : (
        <div className="stage-label">{visibleLabel}</div>
      )}
      <div className="stage-tools">
        <button aria-label="放大地图" disabled={scale >= fit * 4.999} onClick={() => adjust(1.45)}>
          <Plus />
        </button>
        <button aria-label="缩小地图" disabled={scale < fit * 0.671} onClick={() => adjust(0.69)}>
          <Minus />
        </button>
        <button aria-label="复位地图" onClick={() => adjust(0)}>
          <Scan />
        </button>
      </div>
      {region && (status === 'trace' || status === 'plane') && (
        <button
          className="region-retry"
          onClick={reload}
          title={status === 'trace' ? '地形未能显示，重试立体地形' : '切到俯视图，重试立体地形'}
        >
          重试立体
        </button>
      )}
      {section && profile ? (
        <TerrainSection control={section} points={profile} />
      ) : (
        caption && (
          <div className="stage-caption">
            {section ? (loadingProfile ? '正在读取地形剖面…' : '剖面数据暂不可用') : caption}
          </div>
        )
      )}
      {children}
    </div>
  )
}
