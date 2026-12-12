import { useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import * as maplibregl from 'maplibre-gl'
import type { FeatureCollection, LineString } from 'geojson'
import type { RouteCoordinate, TopicRoute } from '../data/topic-routes'
import { legPosition, type CompareView } from '../lib/track-playback'
import type { TrackMotion } from './use-track-playback'
import type { ColorMode } from '../lib/color-mode'
import { layoutMapLabels, shortMapLabel } from '../lib/map-labels'
import { longitudeNear, routeColors, routeGeometry } from '../lib/topic-routes'
import { addSilkRoadTerrain, styleSilkRoadTerrain } from '../lib/silk-road-terrain'

export interface HistoryTrackLayer {
  title: string
  routes: TopicRoute[]
  colorOrder?: string[]
  activeRouteId?: string
  selected: number
  focusVersion: number
  lens?: CompareView
  motion?: RefObject<TrackMotion>
  onPause: () => void
  historical?: boolean
  terrain: boolean
  network?: boolean
  centralMeridian?: number
  focusZoom?: number
  bounds?: [RouteCoordinate, RouteCoordinate]
  onSelect: (routeId: string, index: number) => void
}

type Entry = { route: TopicRoute; index: number; color: string }
interface TrackPlace {
  coordinates: RouteCoordinate
  entries: Entry[]
}
const sourceId = 'history-track-legs'
const outlineLayer = 'history-track-outline'
const forwardLayer = 'history-track-lines'
const returnLayer = 'history-track-return'
const arrowsLayer = 'history-track-arrows'
const layerIds = [outlineLayer, forwardLayer, returnLayer, arrowsLayer]
const noPadding = { top: 0, bottom: 0, left: 0, right: 0 }

function buildPaths(
  routes: TopicRoute[],
  order: string[],
  network: boolean,
  centralMeridian?: number,
) {
  const places = new Map<string, TrackPlace>()
  const lines: FeatureCollection<LineString> = { type: 'FeatureCollection', features: [] }
  const bounds = new maplibregl.LngLatBounds()
  const unwrapped = routes.length === 1
  const paths = routes.map((route, routeIndex) => {
    const color = routeColors[Math.max(0, order.indexOf(route.id)) % routeColors.length]
    const geo = routeGeometry(route)
    const life = route.id.startsWith('life-')
    const turningStop = route.stops.findIndex((stop) => stop.id === route.returnFromStopId)
    const extend = (coord: RouteCoordinate) =>
      bounds.extend(unwrapped ? coord : [longitudeNear(coord[0], centralMeridian ?? 0), coord[1]])
    route.stops.forEach((stop, index) => {
      const coordinates = unwrapped ? geo.stops[index] : stop.coordinates
      const key = coordinates.join(',')
      const place = places.get(key) ?? { coordinates, entries: [] }
      place.entries.push({ route, index, color })
      places.set(key, place)
      extend(coordinates)
    })
    if (!life && !route.portsOnly) {
      geo.legs.forEach((leg, i) => {
        if (route.stops[i + 1].breakBefore) return
        leg.forEach(extend)
        const returning = turningStop >= 0 && i >= turningStop
        lines.features.push({
          type: 'Feature',
          geometry: { type: 'LineString', coordinates: leg },
          properties: {
            routeId: route.id,
            leg: i,
            color,
            returning,
            direction: !network,
            offset: returning ? 2.5 : routes.length > 1 ? ((routeIndex % 3) - 1) * 1.3 : 0,
          },
        })
      })
    }
    return { id: route.id, stops: geo.stops }
  })
  return { places: [...places.values()], lines, paths, bounds }
}

function addTrackLayers(map: maplibregl.Map) {
  map.addSource(sourceId, { type: 'geojson', data: { type: 'FeatureCollection', features: [] } })
  map.addLayer({
    id: outlineLayer,
    type: 'line',
    source: sourceId,
    paint: {
      'line-color': '#fff8e0',
      'line-width': 5.5,
      'line-opacity': 0.75,
      'line-offset': ['get', 'offset'],
    },
  })
  map.addLayer({
    id: forwardLayer,
    type: 'line',
    source: sourceId,
    filter: ['==', ['get', 'returning'], false],
    paint: { 'line-color': ['get', 'color'], 'line-width': 2.7, 'line-offset': ['get', 'offset'] },
  })
  map.addLayer({
    id: returnLayer,
    type: 'line',
    source: sourceId,
    filter: ['==', ['get', 'returning'], true],
    paint: {
      'line-color': ['get', 'color'],
      'line-width': 3,
      'line-dasharray': [2, 1.7],
      'line-offset': ['get', 'offset'],
    },
  })
  map.addLayer({
    id: arrowsLayer,
    type: 'symbol',
    source: sourceId,
    filter: ['==', ['get', 'direction'], true],
    layout: {
      'symbol-placement': 'line',
      'symbol-spacing': 85,
      'icon-image': 'journey-arrow',
      'icon-size': 0.92,
      'icon-rotate': 90,
      'icon-rotation-alignment': 'map',
      'icon-keep-upright': false,
      'icon-allow-overlap': true,
    },
    paint: { 'icon-color': ['get', 'color'], 'icon-halo-color': '#fff9e3', 'icon-halo-width': 1.3 },
  })
}

export function useHistoryTerrain(
  ref: RefObject<maplibregl.Map | null>,
  ready: boolean,
  enabled: boolean,
  mode: ColorMode,
) {
  const map = ready ? ref.current : null
  useEffect(() => {
    if (!map || !enabled) return
    addSilkRoadTerrain(map)
    for (const id of ['relief-world', 'relief-detail']) map.moveLayer(id, 'coast')
    return () => {
      if (ref.current !== map) return
      for (const id of ['relief-detail', 'relief-world']) {
        if (map.getLayer(id)) map.removeLayer(id)
        if (map.getSource(id)) map.removeSource(id)
      }
    }
  }, [map, enabled, ref])
  useEffect(() => {
    if (map && enabled && map.getLayer('relief-world')) styleSilkRoadTerrain(map, mode === 'dark')
  }, [map, enabled, mode])
}

export function useHistoryTrack(
  ref: RefObject<maplibregl.Map | null>,
  ready: boolean,
  track: HistoryTrackLayer | undefined | null,
) {
  const map = ready ? ref.current : null
  const live = useRef(track)
  live.current = track
  const enabled = Boolean(track)
  const options = useRef<HTMLButtonElement | null>(null)
  const [hub, setHub] = useState<TrackPlace | null>(null)
  // Layer geometry follows a route set. A new station or render callback never rebuilds it.
  const routes = track?.routes
  const palette = track?.colorOrder?.join('|')
  const network = Boolean(track?.network)
  const centralMeridian = track?.centralMeridian
  const shape = useMemo(
    () =>
      routes?.length
        ? buildPaths(
            routes,
            palette?.split('|') ?? routes.map((r) => r.id),
            network,
            centralMeridian,
          )
        : null,
    [routes, palette, network, centralMeridian],
  )
  const activeId = track?.activeRouteId ?? (routes?.length === 1 ? routes[0].id : undefined)
  const selected = track?.selected ?? -1
  const lens = track?.lens ?? 'all'
  const motion = track?.motion
  const region = track?.bounds?.flat().join(',')
  const focusRevision = track?.focusVersion
  const placeHandler = useRef<() => void>(() => {})

  useEffect(() => {
    if (!map || !enabled) return
    const saved = {
      center: map.getCenter(),
      zoom: map.getZoom(),
      padding: map.getPadding(),
      bearing: map.getBearing(),
      pitch: map.getPitch(),
    }
    const previousWrap = map.getRenderWorldCopies()
    const previousMin = map.getMinZoom()
    map.stop()
    map.setMinZoom(-2)
    map.setTransformConstrain((center, zoom) => ({
      center: new maplibregl.LngLat(center.lng, Math.max(-80, Math.min(80, center.lat))),
      zoom: Math.max(-2, Math.min(8, zoom)),
    }))
    map.setRenderWorldCopies(true)
    map.setPadding(noPadding)
    addTrackLayers(map)
    const element = map.getContainer()
    const updateEvidence = () => {
      if (!map.getLayer(forwardLayer)) return
      element.dataset.trackLinesRendered = String(
        map.queryRenderedFeatures({ layers: [forwardLayer, returnLayer] }).length > 0,
      )
      element.dataset.trackArrowsRendered = String(
        map.queryRenderedFeatures({ layers: [arrowsLayer] }).length > 0,
      )
      element.dataset.trackReturnRendered = String(
        map.queryRenderedFeatures({ layers: [returnLayer] }).length > 0,
      )
    }
    const pause = () => live.current?.onPause()
    map.on('idle', updateEvidence)
    map.on('dragstart', pause)
    map.on('wheel', pause)
    return () => {
      map.off('dragstart', pause)
      map.off('wheel', pause)
      map.off('idle', updateEvidence)
      setHub(null)
      if (ref.current !== map) return
      for (const id of layerIds) if (map.getLayer(id)) map.removeLayer(id)
      if (map.getSource(sourceId)) map.removeSource(sourceId)
      delete element.dataset.trackLinesRendered
      delete element.dataset.trackArrowsRendered
      delete element.dataset.trackReturnRendered
      map.stop()
      map.setTransformConstrain(null)
      map.setMinZoom(previousMin)
      map.setRenderWorldCopies(previousWrap)
      map.jumpTo(saved)
    }
  }, [map, enabled, ref])

  useEffect(() => {
    if (!map || !shape) return
    const canvas = map.getCanvasContainer()
    const surface = map.getContainer()
    const layer = document.createElement('div')
    layer.className = 'history-track-marks'
    canvas.append(layer)
    setHub(null)
    ;(map.getSource(sourceId) as maplibregl.GeoJSONSource).setData(shape.lines)
    const highlighted =
      lens === 'first' || lens === 'second' ? routes?.[lens === 'first' ? 0 : 1] : undefined
    const places = shape.places.flatMap((place) => {
      if (highlighted) {
        const entries = place.entries.filter((e) => e.route === highlighted)
        return entries.length ? [{ ...place, entries }] : []
      }
      const shared = place.entries.some((e) => e.route !== place.entries[0].route)
      if ((lens === 'shared' && !shared) || (lens === 'different' && shared)) return []
      return [place]
    })
    const marks = places.map((place) => {
      const button = document.createElement('button')
      button.type = 'button'
      button.className = 'history-track-point'
      const caption = document.createElement('button')
      caption.type = 'button'
      caption.className = 'history-track-label'
      const first = place.entries[0]
      const name = shortMapLabel(first.route.stops[first.index].name)
      const many = place.entries.length > 1
      const branch = new Set(place.entries.map((e) => e.route.id)).size > 1
      button.style.setProperty('--track-color', first.color)
      button.dataset.routeId = first.route.id
      button.dataset.index = String(first.index)
      button.dataset.shared = String(many)
      button.dataset.branch = String(branch)
      const network = first.route.id.startsWith('silk-')
      const terminus =
        network && !many && (first.index === 0 || first.index === first.route.stops.length - 1)
      button.dataset.dot = String(
        !many && (network || first.route.portsOnly || (routes?.length ?? 0) > 1),
      )
      button.textContent = many
        ? '×' + place.entries.length
        : button.dataset.dot === 'true'
          ? ''
          : String(first.index + 1)
      caption.textContent = name
      const description = many
        ? `${name}，${branch ? '交会路线或站点' : '到访记录'} ${place.entries.length} 条`
        : first.route.portsOnly
          ? `${first.route.name}，${name}`
          : `${first.route.name} 第 ${first.index + 1} 站，${name}`
      button.setAttribute('aria-label', '地图站点 ' + description)
      caption.setAttribute('aria-label', '地图地名 ' + description)
      button.title = description
      caption.title = description
      for (const el of [button, caption]) {
        if (many) el.setAttribute('aria-haspopup', 'dialog')
        el.onclick = (event) => {
          event.stopPropagation()
          if (many) {
            live.current?.onPause()
            options.current = el
            setHub(place)
          } else {
            setHub(null)
            live.current?.onSelect(first.route.id, first.index)
          }
        }
        layer.append(el)
      }
      return {
        place,
        button,
        caption,
        width: caption.offsetWidth,
        height: caption.offsetHeight,
        terminus,
      }
    })
    const frameMarkers = () => {
      const state = live.current
      if (!state) return
      const baseLng = shape.bounds.getCenter().lng
      const id = state.activeRouteId ?? (state.routes.length === 1 ? state.routes[0].id : undefined)
      const focus = shape.paths.find((path) => path.id === id)?.stops[state.selected]
      const center = map.getCenter().lng
      const offset = 360 * Math.round((center - (focus?.[0] ?? baseLng)) / 360)
      const viewport = surface.getBoundingClientRect()
      const shell = surface.closest('.map-area')!
      const obstacles = [
        ...shell.querySelectorAll<HTMLElement>(
          '.map-annotation,.map-controls,.map-compass,.history-track-hub,.maplibregl-ctrl-attrib,.map-track-caption',
        ),
      ]
        .filter((el) => el.offsetWidth > 0)
        .map((el) => {
          const rect = el.getBoundingClientRect()
          return {
            x: rect.left - viewport.left,
            y: rect.top - viewport.top,
            width: rect.width,
            height: rect.height,
          }
        })
      const { width, height } = viewport
      const points = marks.map(
        ({ place, button, caption, width: labelWidth, height: labelHeight, terminus }) => {
          const [lng, lat] = place.coordinates
          const shift = state.routes.length === 1 ? offset : 360 * Math.round((center - lng) / 360)
          const { x, y } = map.project([lng + shift, lat])
          const active = place.entries.find((e) => e.route.id === id && e.index === state.selected)
          const inside = x >= 0 && y >= 0 && x <= width && y <= height
          button.hidden = !inside
          button.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`
          button.setAttribute('aria-pressed', String(Boolean(active)))
          caption.classList.toggle('is-selected', Boolean(active))
          const result = {
            x,
            y,
            width: labelWidth,
            height: labelHeight,
            markerRadius: button.dataset.dot === 'true' ? 6 : 11,
            clampEdges: terminus,
            priority: active
              ? 100
              : button === document.activeElement || caption === document.activeElement
                ? 95
                : terminus
                  ? 80
                  : place.entries.length > 1
                    ? 5
                    : 1,
          }
          return result
        },
      )
      const positions = layoutMapLabels(points, { width, height }, obstacles)
      marks.forEach(({ caption }, i) => {
        const pos = positions[i]
        caption.hidden = !pos
        if (pos) caption.style.transform = `translate(${pos.x}px,${pos.y}px)`
      })
    }
    let frame = 0
    const schedule = () => {
      if (!frame)
        frame = requestAnimationFrame(() => {
          frame = 0
          frameMarkers()
        })
    }
    placeHandler.current = schedule
    frameMarkers()
    map.on('move', schedule)
    map.on('resize', schedule)
    map.on('idle', schedule)
    layer.addEventListener('focusin', schedule)
    return () => {
      cancelAnimationFrame(frame)
      map.off('move', schedule)
      map.off('resize', schedule)
      map.off('idle', schedule)
      placeHandler.current = () => {}
      layer.remove()
    }
  }, [map, shape, routes, lens])

  useEffect(() => {
    if (!map || !enabled || !map.getLayer(forwardLayer)) return
    const highlight =
      lens === 'first' || lens === 'second' ? routes?.[lens === 'first' ? 0 : 1]?.id : undefined
    const branch = network && activeId && routes && routes.length > 1 && lens === 'all'
    const muted: maplibregl.ExpressionSpecification | undefined =
      highlight || branch
        ? ['!=', ['get', 'routeId'], highlight ?? activeId ?? '']
        : selected >= 0 && routes?.length === 1 && !network
          ? ['>=', ['get', 'leg'], selected]
          : undefined
    const alpha = (full: number): maplibregl.ExpressionSpecification | number =>
      muted
        ? ['case', muted, full * (highlight ? 0.16 : branch ? 0.5 : 0.38), full]
        : lens === 'shared' || lens === 'different'
          ? full * 0.35
          : full
    for (const id of [forwardLayer, returnLayer, outlineLayer]) {
      map.setPaintProperty(id, 'line-opacity', alpha(id === outlineLayer ? 0.75 : 1))
    }
    map.setPaintProperty(arrowsLayer, 'icon-opacity', alpha(1))
    map.setPaintProperty(
      forwardLayer,
      'line-width',
      muted && (highlight || branch) ? ['case', muted, 1.8, 3.8] : 2.7,
    )
  }, [map, enabled, activeId, routes, network, selected, lens])

  useEffect(() => {
    if (!map || !motion || !routes || routes.length !== 1 || selected < 0) return
    const leg = routeGeometry(routes[0]).legs[selected]
    if (!leg) return
    const clock = motion.current
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const ship = document.createElement('div')
    ship.className = 'track-ship'
    ship.setAttribute('aria-hidden', 'true')
    ship.innerHTML =
      '<svg viewBox="0 0 32 32" width="27" height="27"><path d="M4 20h25l-6 7H10Z" fill="#885331"/><path d="M16 4v16M7 27q4 3 9 0t9 0" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M14 6 6 18h8zm4 2v10h9z" fill="#c97530"/></svg>'
    const marker = new maplibregl.Marker({ element: ship, anchor: 'bottom', offset: [0, -13] })
      .setLngLat(leg[0])
      .addTo(map)
    const draw = (value: number) => {
      ship.dataset.phase = value <= 0.75 ? 'reading' : 'sailing'
      if (reduced.matches || value <= 0.75) return
      const point = legPosition(leg, value)
      marker.setLngLat(point)
      map.jumpTo({ center: point })
    }
    clock.draw = draw
    draw(clock.progress)
    return () => {
      delete clock.draw
      marker.remove()
    }
  }, [map, motion, routes, selected])

  useEffect(() => {
    if (!map || !shape) return
    const focus = shape.paths.find((p) => p.id === activeId)?.stops[selected]
    const reposition = (duration: number) => {
      const { clientWidth: width, clientHeight: height } = map.getContainer()
      if (!width || !height) return
      const multiple = (routes?.length ?? 0) > 1
      const narrow = width < 550
      const pad = {
        top: Math.min(60, height * 0.14),
        bottom: Math.min(55, height * 0.13),
        left: Math.min(narrow ? 24 : 42, width * 0.1),
        right: Math.min(60, width * 0.2),
      }
      const state = live.current
      map.stop()
      if (focus) {
        const [lng, lat] = focus
        map.easeTo({
          center: [multiple ? new maplibregl.LngLat(lng, lat).wrap().lng : lng, lat],
          zoom: state?.focusZoom ?? 3.85,
          padding: noPadding,
          duration,
        })
      } else {
        map.fitBounds(state?.bounds ?? shape.bounds, {
          absolutePadding: true,
          padding: pad,
          maxZoom: state?.focusZoom ?? 5,
          duration,
        })
      }
    }
    reposition(window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 520)
    placeHandler.current()
    setHub(null)
    const resize = () => reposition(0)
    map.on('resize', resize)
    return () => {
      map.off('resize', resize)
    }
  }, [map, shape, activeId, selected, focusRevision, region, routes])

  function closeHub() {
    setHub(null)
    requestAnimationFrame(() => {
      if (options.current?.isConnected) options.current.focus({ preventScroll: true })
    })
  }
  return { hub, closeHub }
}
