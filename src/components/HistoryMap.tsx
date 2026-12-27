import type { ColorMode } from '../lib/color-mode'
import { useEffect, useRef, useState, type RefObject } from 'react'
import * as maplibregl from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import type { FeatureCollection, LineString } from 'geojson'
import { Minus, Plus, LocateFixed, Compass, AlertCircle, LoaderCircle, Globe2 } from 'lucide-react'
import type {
  City,
  MapBounds,
  HistoryEvent,
  JourneyView,
  PolityFeature,
  PolityProperties,
  Selection,
} from '../types'
import { placeForCity, placeById } from '../lib/exploration'
import { cities, silkRoadCoordinates } from '../data/periods'
import {
  modernMapPlaceLabel,
  modernMapPlacesById,
  taiwanReturnedByYearEnd,
} from '../data/modern-map-places'
import ModernMapNote from './ModernMapNote'
import {
  type ReferenceCoverage,
  compactEventDate,
  compactYear,
  eventDateRelation,
  formatEventDate,
  formatYear,
  TERRITORY_MAX_YEAR,
} from '../lib/history'
import { groupMapEvents, intersects, type EventGroup } from '../lib/markers'
import {
  activeMapFeatures,
  mapAttribution,
  mapTerritoryWindow,
  polityOrder,
  setModernIslandLand,
} from '../lib/maps'
import { eventsAtYear } from '../lib/current-events'
import { loadTerritories } from '../lib/territory-data'
import { journeyGap, journeySegments } from '../lib/journeys'
import { longitudeNear, splitMapLeg } from '../lib/topic-routes'
import { layoutMapLabels, shortMapLabel } from '../lib/map-labels'
import {
  useHistoryTerrain,
  useHistoryTrack,
  type HistoryTrackLayer,
} from '../hooks/use-history-track'
import '../history-track-map.css'
import {
  interpolateJourneyCoordinates,
  journeyMotionProgress,
  JOURNEY_LEG_DURATION_MS,
  nextJourneyNode,
} from '../lib/playback'

// Explicit bundling keeps MapLibre 6's module worker and its imports valid in
// Vite development and in a static production build, including a subdirectory.
maplibregl.setWorkerUrl(maplibreWorkerUrl)

export interface Camera {
  lng: number
  lat: number
  zoom: number
}
export const chinaCamera: Camera = { lng: 109.5, lat: 34.5, zoom: 3.45 }
type Focus =
  | { coordinates: [number, number]; zoom?: number; token: number }
  | { region: 'china'; token: number }
  | { bounds: [[number, number], [number, number]]; token: number }
  | { camera: Camera; token: number }
function defaultCamera(container: HTMLElement): Camera {
  return { ...chinaCamera, zoom: container.clientWidth < 600 ? 2.65 : chinaCamera.zoom }
}
// Preserve space for labels without exhausting a short phone/landscape map.
function readingPadding(container: HTMLElement, topic = false) {
  if (topic && container.clientWidth < 600 && container.clientHeight < 235) {
    // The chapter label sits above its point. Keep it below the banner,
    // between the layer switch at left and the zoom buttons at right.
    return {
      top: container.clientHeight * 0.5,
      bottom: container.clientHeight * 0.12,
      left: 100,
      right: 54,
    }
  }
  return {
    top: Math.min(topic ? 130 : 115, container.clientHeight * 0.36),
    bottom: topic
      ? Math.min(90, container.clientHeight * 0.24)
      : Math.min(110, container.clientHeight * 0.32),
    left: Math.min(100, container.clientWidth * 0.22),
    right: Math.min(105, container.clientWidth * 0.24),
  }
}
interface Props {
  track?: HistoryTrackLayer | null
  colorMode: ColorMode
  wrapLongitude?: boolean
  year: number
  events: HistoryEvent[]
  showCities: boolean
  showEvents: boolean
  showRoutes: boolean
  hiddenPolities: string[]
  selection: Selection | null
  focus: Focus | null
  initialCamera: Camera | null
  onSelect: (selection: Selection) => void
  onLoadState?: (state: 'loading' | 'ready' | 'error') => void
  onReferenceCoverage: (year: number, coverage: ReferenceCoverage) => void
  onPolities: (polities: PolityProperties[]) => void
  onCamera: (camera: Camera) => void
  onTopicFocusSettled?: (focus: Focus) => void
  onBounds: (bounds: MapBounds) => void
  compareYear: number | null
  trail: JourneyView | null
  journeyTerritoryYear?: number | null
  topicSteps?: string[]
  journeyResetToken: number
  playing: boolean
  speed: number
  spotlightId?: string
  followSpotlight: boolean
  onJourneyArrival: (id: string) => void
  onJourneyNode: (id: string) => void
}
const empty: FeatureCollection = { type: 'FeatureCollection', features: [] }
function projectNearest(instance: maplibregl.Map, [lng, lat]: [number, number], wrap?: boolean) {
  return instance.project([
    wrap && instance.getRenderWorldCopies()
      ? lng + 360 * Math.round((instance.getCenter().lng - lng) / 360)
      : lng,
    lat,
  ])
}
function applyMapPalette(instance: maplibregl.Map, mode: ColorMode, journey: boolean) {
  const dark = mode === 'dark'
  if (!instance.getLayer('land')) return
  instance.setPaintProperty('water', 'background-color', dark ? '#101e29' : '#e3ebeb')
  instance.setPaintProperty('land', 'fill-color', dark ? '#263336' : '#e8e8df')
  instance.setPaintProperty('coast', 'line-color', dark ? '#52676c' : '#c0ccc7')
  instance.setPaintProperty('grid', 'line-color', dark ? '#82989a' : '#afbdb9')
  const territoryOpacity = dark ? 0.44 : 0.73
  instance.setPaintProperty(
    'territories',
    'fill-opacity',
    journey ? territoryOpacity * 0.6 : territoryOpacity,
  )
  instance.setPaintProperty('territory-borders', 'line-color', dark ? '#b0c0ba' : '#fffef6')
  instance.setPaintProperty('territory-selected', 'line-color', dark ? '#ddc38e' : '#426454')
  instance.setPaintProperty('lakes', 'fill-color', dark ? '#1b3442' : '#c9d8d7')
  instance.setPaintProperty('rivers', 'line-color', dark ? '#7ca6b1' : '#6e979b')
}
const base = import.meta.env.BASE_URL

interface MapLabel {
  key?: string
  marker: maplibregl.Marker
  element: HTMLElement
  priority: number
  capital?: boolean
  fixedDot?: HTMLElement
  offset?: [number, number]
  kind: 'polity' | 'city' | 'event'
}

function canonicalMarker(
  marker: maplibregl.Marker,
  instance: maplibregl.Map,
  anchor: 'center' | 'left' | 'bottom',
) {
  const location = marker.getLngLat()
  if (!location || Math.abs(location.lng) <= 180) return marker
  // MapLibre's Marker retains a prior screen position for smart wrapping even
  // when world copies are disabled. A fresh Marker clears that branch memory;
  // reuse the DOM node so application click handlers and label content survive.
  const element = marker.getElement()
  const offset = marker.getOffset()
  const options = {
    element,
    anchor,
    offset,
    rotation: marker.getRotation(),
    rotationAlignment: marker.getRotationAlignment(),
    pitchAlignment: marker.getPitchAlignment(),
  }
  marker.remove()
  return new maplibregl.Marker(options).setLngLat(location.wrap()).addTo(instance)
}

function graticule(): FeatureCollection<LineString> {
  const features: FeatureCollection<LineString>['features'] = []
  for (let lon = -180; lon <= 180; lon += 10) {
    features.push({
      type: 'Feature',
      properties: {},
      geometry: {
        type: 'LineString',
        coordinates: [
          [lon, -80],
          [lon, 80],
        ],
      },
    })
  }
  for (let lat = -80; lat <= 80; lat += 10) {
    features.push({
      type: 'Feature',
      properties: {},
      geometry: {
        type: 'LineString',
        coordinates: Array.from({ length: 73 }, (_, i) => [-180 + i * 5, lat]),
      },
    })
  }
  return { type: 'FeatureCollection', features }
}

function MapError({ message, retry }: { message: string; retry: () => void }) {
  return (
    <div className="map-error" role="alert">
      <AlertCircle size={18} aria-hidden="true" />
      <p>{message}</p>
      <button onClick={retry}>重新加载</button>
    </div>
  )
}

export default function HistoryMap(props: Props) {
  const appliedFocus = useRef<Focus | null>(null)
  const [engineError, setEngineError] = useState<string | null>(null)
  const { compareYear, onReferenceCoverage, onPolities, onLoadState } = props
  useEffect(() => {
    if (!engineError) return
    onLoadState?.('error')
    onPolities([])
    if (compareYear !== null && compareYear <= TERRITORY_MAX_YEAR)
      onReferenceCoverage(compareYear, 'failed')
  }, [engineError, compareYear, onReferenceCoverage, onPolities, onLoadState])
  // A lost WebGL context has no usable style or sources. Dispose the whole surface
  // so that later year changes and playback cannot write to the invalid instance.
  if (engineError)
    return (
      <div className="map-area" data-track={props.track ? true : undefined}>
        <MapError message={engineError} retry={() => setEngineError(null)} />
      </div>
    )
  return <MapSurface {...props} appliedFocus={appliedFocus} onEngineError={setEngineError} />
}

function MapSurface(
  input: Props & {
    appliedFocus: RefObject<Focus | null>
    onEngineError: (message: string) => void
  },
) {
  const tracking = Boolean(input.track)
  const neutral = tracking ? !input.track?.historical : input.journeyTerritoryYear === null
  const props = tracking
    ? {
        ...input,
        compareYear: null,
        trail: null,
        topicSteps: undefined,
        focus: null,
        selection: null,
        playing: false,
        spotlightId: undefined,
        showRoutes: false,
        showCities: !neutral && input.showCities,
        showEvents: !neutral && input.showEvents,
      }
    : input.trail?.overview
      ? { ...input, showEvents: true, showCities: false, showRoutes: false, compareYear: null }
      : input
  const journey = Boolean(props.trail)
  const container = useRef<HTMLDivElement>(null)
  const map = useRef<maplibregl.Map | null>(null)
  const paletteMode = useRef<ColorMode | null>(null)
  const current = useRef(props)
  current.current = props
  const labels = useRef<MapLabel[]>([])
  const territoryKey = useRef('')
  const cityLabels = useRef<MapLabel[]>([])
  const eventLabels = useRef<MapLabel[]>([])
  const placeLabels = useRef<MapLabel[]>([])
  const traveler = useRef<maplibregl.Marker | null>(null)
  const travelProgress = useRef({ key: '', value: 0 })
  const arrange = useRef<() => void>(() => {})
  const rebuildEvents = useRef<() => void>(() => {})
  const eventPopup = useRef<HTMLDivElement>(null)
  const eventTrigger = useRef<HTMLElement | null>(null)
  const [eventGroup, setEventGroup] = useState<EventGroup | null>(null)
  const referenceWithFeatures = useRef<number | null>(null)
  const [referenceLoading, setReferenceLoading] = useState(false)
  const [referenceError, setReferenceError] = useState(false)
  const [ready, setReady] = useState(false)
  const [focusRevision, setFocusRevision] = useState(0)
  const pendingFocus = useRef(false)
  const [loading, setLoading] = useState(true)
  const [failedSlice, setFailedSlice] = useState<string | null>(null)
  const [baseReady, setBaseReady] = useState(false)
  const displayedYear = useRef<number | null>(null)
  const selectable = useRef(false)
  const [referenceReload, setReferenceReload] = useState(0)
  const [reload, setReload] = useState(0)
  const [city, setCity] = useState<City | null>(null)
  const [collection, setCollection] = useState<PolityFeature[] | null>(null)
  const [loadedPeriod, setLoadedPeriod] = useState<string | null>()
  const territoryYear = tracking ? props.year : (props.journeyTerritoryYear ?? props.year)
  const { url: slice, next: nextSliceYear } = neutral
    ? { url: null, next: null }
    : mapTerritoryWindow(territoryYear)
  const modern = !neutral && slice === null
  const selectedPolity = props.selection?.type === 'polity' ? props.selection.id : ''
  const error = slice !== null && failedSlice === slice
  const pendingYear = !neutral && !modern && (!collection || loadedPeriod !== slice)
  const previousYear = pendingYear && !tracking && !journey && !error ? displayedYear.current : null
  const busy = !baseReady || pendingYear
  useEffect(() => {
    if (!ready && props.compareYear !== null && props.compareYear <= TERRITORY_MAX_YEAR)
      props.onReferenceCoverage(props.compareYear, 'loading')
  }, [ready, props.compareYear, props.onReferenceCoverage])
  useEffect(() => {
    props.onLoadState?.(error ? 'error' : busy ? 'loading' : 'ready')
  }, [error, busy, props.onLoadState])

  function closeEventGroup() {
    setEventGroup(null)
    arrange.current()
    requestAnimationFrame(() => eventTrigger.current?.focus())
  }

  useEffect(() => {
    if (!container.current) return
    let instance: maplibregl.Map
    try {
      const camera = current.current.initialCamera ?? defaultCamera(container.current)
      instance = new maplibregl.Map({
        pixelRatio: Math.min(window.devicePixelRatio || 1, 2),
        maxTileCacheSize: 32,
        container: container.current,
        center: [camera.lng, camera.lat],
        zoom: camera.zoom,
        minZoom: -1,
        maxZoom: 8,
        maxPitch: 0,
        attributionControl: false,
        renderWorldCopies:
          !!current.current.wrapLongitude &&
          512 * 2 ** camera.zoom > container.current.clientWidth + 1,
        style: {
          version: 8,
          sources: {},
          layers: [
            {
              id: 'water',
              type: 'background',
              paint: {
                'background-color': current.current.colorMode === 'dark' ? '#101e29' : '#e3ebeb',
              },
            },
          ],
        },
      })
    } catch {
      current.current.onEngineError('浏览器无法启动 WebGL 地图。仍可查阅事件与人物。')
      return
    }
    map.current = instance
    const baseSources = new Set(['land', 'lakes', 'rivers'])
    const deadline = window.setTimeout(() => {
      current.current.onEngineError('地理底图载入超时。请检查网络后重试。')
    }, 30_000)
    instance.on('webglcontextlost', () => {
      current.current.onEngineError('地图显示已中断。重新加载可恢复当前视图。')
    })
    instance.on('sourcedata', (event) => {
      if (event.sourceDataType !== 'content' || !baseSources.delete(event.sourceId)) return
      if (!baseSources.size) {
        window.clearTimeout(deadline)
        setBaseReady(true)
      }
    })
    instance.on('load', () => {
      instance.addSource('land', { type: 'geojson', data: `${base}data/land.geojson` })
      instance.addLayer({
        id: 'land',
        type: 'fill',
        source: 'land',
        paint: { 'fill-color': '#e8e8df' },
      })
      instance.addLayer({
        id: 'coast',
        type: 'line',
        source: 'land',
        paint: { 'line-color': '#c0ccc7', 'line-width': 0.8 },
      })
      instance.addSource('grid', { type: 'geojson', data: graticule() })
      instance.addLayer({
        id: 'grid',
        type: 'line',
        source: 'grid',
        paint: {
          'line-color': '#afbdb9',
          'line-width': 0.5,
          'line-opacity': 0.24,
          'line-dasharray': [2, 5],
        },
      })
      instance.addSource('territories', { type: 'geojson', data: empty, promoteId: 'id' })
      instance.addLayer({
        id: 'territories',
        type: 'fill',
        source: 'territories',
        paint: { 'fill-color': ['get', 'color'], 'fill-opacity': 0.73 },
      })
      instance.addLayer({
        id: 'territory-borders',
        type: 'line',
        source: 'territories',
        paint: {
          'line-color': '#fffef6',
          'line-width': 1.2,
          'line-opacity': 0.72,
          'line-dasharray': [4, 2],
        },
      })
      instance.addLayer({
        id: 'territory-selected',
        type: 'line',
        source: 'territories',
        filter: ['==', ['get', 'name'], ''],
        paint: { 'line-color': '#426454', 'line-width': 2.2 },
      })
      instance.addSource('lakes', { type: 'geojson', data: `${base}data/lakes.geojson` })
      instance.addLayer({
        id: 'lakes',
        type: 'fill',
        source: 'lakes',
        paint: { 'fill-color': '#c9d8d7', 'fill-opacity': 0.75 },
      })
      instance.addSource('rivers', {
        type: 'geojson',
        data: `${base}data/rivers_lake_centerlines.geojson`,
      })
      instance.addLayer({
        id: 'rivers',
        type: 'line',
        source: 'rivers',
        paint: {
          'line-color': '#6e979b',
          'line-width': ['interpolate', ['linear'], ['zoom'], 2, 0.5, 6, 1.5],
          'line-opacity': 0.5,
        },
      })
      instance.addSource('route', {
        type: 'geojson',
        data: {
          type: 'FeatureCollection',
          features: [
            {
              type: 'Feature',
              properties: {},
              geometry: { type: 'LineString', coordinates: silkRoadCoordinates },
            },
          ],
        },
      })
      instance.addLayer({
        id: 'route-halo',
        type: 'line',
        source: 'route',
        layout: { visibility: 'none' },
        paint: { 'line-color': '#fff8e4', 'line-width': 5, 'line-opacity': 0.9 },
      })
      instance.addLayer({
        id: 'route',
        type: 'line',
        source: 'route',
        layout: { visibility: 'none' },
        paint: { 'line-color': '#a58250', 'line-width': 2, 'line-dasharray': [3, 2] },
      })
      instance.addSource('reference-territories', { type: 'geojson', data: empty })
      instance.addLayer(
        {
          id: 'reference-borders',
          type: 'line',
          source: 'reference-territories',
          paint: {
            'line-color': '#557da8',
            'line-width': 2,
            'line-dasharray': [3, 2],
            'line-opacity': 0.9,
          },
        },
        'territory-selected',
      )
      instance.addSource('person-trail', { type: 'geojson', data: empty })
      instance.addSource('journey-progress', { type: 'geojson', data: empty })
      const arrowCanvas = document.createElement('canvas')
      arrowCanvas.width = 40
      arrowCanvas.height = 40
      const arrowContext = arrowCanvas.getContext('2d')!
      // The image points up; +90° makes its head follow the line's forward tangent.
      arrowContext.beginPath()
      arrowContext.moveTo(20, 5)
      arrowContext.lineTo(31, 23)
      arrowContext.lineTo(24, 20)
      arrowContext.lineTo(24, 34)
      arrowContext.lineTo(16, 34)
      arrowContext.lineTo(16, 20)
      arrowContext.lineTo(9, 23)
      arrowContext.closePath()
      arrowContext.fillStyle = '#fff'
      arrowContext.fill()
      instance.addImage('journey-arrow', arrowContext.getImageData(0, 0, 40, 40), {
        sdf: true,
        pixelRatio: 2,
      })
      instance.addLayer({
        id: 'person-trail',
        type: 'line',
        source: 'person-trail',
        paint: {
          'line-color': [
            'match',
            ['get', 'status'],
            'future',
            '#b4b6b9',
            'current',
            '#a37330',
            '#74648f',
          ],
          'line-width': ['case', ['==', ['get', 'status'], 'current'], 3.5, 2.4],
          'line-dasharray': [3, 2],
          'line-opacity': [
            'case',
            ['==', ['get', 'status'], 'current'],
            1,
            ['get', 'focused'],
            0.37,
            0.85,
          ],
        },
      })
      instance.addLayer({
        id: 'journey-progress-halo',
        type: 'line',
        source: 'journey-progress',
        paint: { 'line-color': '#fff9de', 'line-width': 7, 'line-opacity': 0.85 },
      })
      instance.addLayer({
        id: 'journey-progress-line',
        type: 'line',
        source: 'journey-progress',
        paint: { 'line-color': '#aa7634', 'line-width': 3 },
      })
      instance.addLayer({
        id: 'person-trail-arrows',
        type: 'symbol',
        source: 'person-trail',
        layout: {
          'symbol-placement': 'line',
          'symbol-spacing': 85,
          'icon-image': 'journey-arrow',
          'icon-size': 0.85,
          'icon-rotation-alignment': 'map',
          'icon-rotate': 90,
          'icon-keep-upright': false,
          'icon-allow-overlap': true,
        },
        paint: {
          'icon-color': [
            'match',
            ['get', 'status'],
            'future',
            '#b4b6b9',
            'current',
            '#a37330',
            '#74648f',
          ],
          'icon-halo-color': '#fffdf4',
          'icon-halo-width': 1.5,
          'icon-opacity': [
            'case',
            ['==', ['get', 'status'], 'current'],
            1,
            ['get', 'focused'],
            0.36,
            0.8,
          ],
        },
      })
      instance.on('click', 'territories', (event) => {
        if (
          !selectable.current ||
          current.current.trail?.overview ||
          (event.originalEvent.target as HTMLElement).closest('button')
        )
          return
        const name = event.features?.[0]?.properties?.name as string | undefined
        if (name) current.current.onSelect({ type: 'polity', id: name })
      })
      instance.on('mouseenter', 'territories', () => {
        if (selectable.current) instance.getCanvas().style.cursor = 'pointer'
      })
      instance.on('mouseleave', 'territories', () => {
        instance.getCanvas().style.cursor = ''
      })
      instance.on('idle', () => {
        if (container.current) {
          const { focus, topicSteps, onTopicFocusSettled } = current.current
          if (topicSteps && focus && input.appliedFocus.current === focus)
            onTopicFocusSettled?.(focus)
          container.current.dataset.colorMode = paletteMode.current ?? current.current.colorMode
          container.current.dataset.rendered = String(
            instance.isSourceLoaded('land') &&
              instance.isSourceLoaded('territories') &&
              ((current.current.track && !current.current.track.historical) ||
                current.current.journeyTerritoryYear === null ||
                current.current.year <= TERRITORY_MAX_YEAR ||
                (Boolean(instance.getSource('modern-island-land')) &&
                  instance.isSourceLoaded('modern-island-land'))) &&
              instance.queryRenderedFeatures({ layers: ['land'] }).length > 0,
          )
          const referenceYear = current.current.compareYear
          const referenceReady =
            referenceYear !== null &&
            referenceWithFeatures.current === referenceYear &&
            instance.isSourceLoaded('reference-territories')
          const visibleReference =
            referenceReady &&
            instance.queryRenderedFeatures({ layers: ['reference-borders'] }).length > 0
          container.current.dataset.referenceRendered = String(visibleReference)
          if (referenceReady)
            current.current.onReferenceCoverage(
              referenceYear,
              visibleReference ? 'visible' : 'outside',
            )
          container.current.dataset.routeRendered = String(
            current.current.showRoutes &&
              instance.queryRenderedFeatures({ layers: ['route'] }).length > 0,
          )
          container.current.dataset.trailRendered = String(
            Boolean(current.current.trail) &&
              instance.isSourceLoaded('person-trail') &&
              instance.queryRenderedFeatures({ layers: ['person-trail'] }).length > 0,
          )
          container.current.dataset.trailArrowsRendered = String(
            Boolean(current.current.trail) &&
              instance.queryRenderedFeatures({ layers: ['person-trail-arrows'] }).length > 0,
          )
        }
      })
      const bounds = instance.getBounds()
      current.current.onBounds([
        bounds.getWest(),
        bounds.getSouth(),
        bounds.getEast(),
        bounds.getNorth(),
      ])
      const center = instance.getCenter()
      current.current.onCamera({
        lng: +center.wrap().lng.toFixed(3),
        lat: +center.lat.toFixed(3),
        zoom: +instance.getZoom().toFixed(2),
      })
      applyMapPalette(instance, current.current.colorMode, Boolean(current.current.trail))
      paletteMode.current = current.current.colorMode
      setReady(true)
    })
    instance.on('movestart', () => {
      if (container.current) container.current.dataset.rendered = 'false'
    })
    instance.on('moveend', () => {
      const bounds = instance.getBounds()
      current.current.onBounds([
        bounds.getWest(),
        bounds.getSouth(),
        bounds.getEast(),
        bounds.getNorth(),
      ])
      const center = instance.getCenter()
      current.current.onCamera({
        lng: +center.wrap().lng.toFixed(3),
        lat: +center.lat.toFixed(3),
        zoom: +instance.getZoom().toFixed(2),
      })
    })
    instance.on('error', (event) => {
      // MapLibre attaches the source ID when a worker error bubbles up to the map.
      // WebKit can report a failed GeoJSON request with only "Load failed".
      const sourceId = 'sourceId' in event ? event.sourceId : undefined
      if (
        sourceId === 'land' ||
        sourceId === 'lakes' ||
        sourceId === 'rivers' ||
        sourceId === 'modern-island-land' ||
        /fetch|network|404|worker|load failed/i.test(event.error.message)
      )
        current.current.onEngineError('地图文件或引擎加载失败，请检查网络后重试。')
    })
    let frame: number | null = null
    const layout = () => {
      frame = null
      if (!container.current) return
      const viewport = container.current.getBoundingClientRect()
      const obstacles = [
        ...(
          container.current.closest('.atlas-app') ?? container.current.parentElement!
        ).querySelectorAll<HTMLElement>(
          '.journey-traveler[data-phase=rest],.map-error,.layers-button,.map-legend,.layers-popover,.map-controls,.tour-banner,.comparison-controls,.trail-note,.route-note,.map-event-popup,.city-popup,.focus-explanation[open] > div,.early-map-note,.home-hint,.home-resume,.map-annotation,.maplibregl-ctrl-attrib,.focus-mode-exit,.visualization-switch,.history-track-label:not([hidden]),.history-track-point:not([hidden]),.history-track-hub',
        ),
      ]
        .filter((el) => el.offsetWidth > 0)
        .map((el) => el.getBoundingClientRect())
      const occupied = [...obstacles]
      const items = [
        ...labels.current,
        ...cityLabels.current,
        ...eventLabels.current,
        ...placeLabels.current,
      ].sort((a, b) => b.priority - a.priority)
      if (!instance.getRenderWorldCopies()) {
        for (const item of items)
          item.marker = canonicalMarker(
            item.marker,
            instance,
            item.kind === 'polity' ? 'center' : item.kind === 'city' ? 'left' : 'bottom',
          )
        if (traveler.current)
          traveler.current = canonicalMarker(traveler.current, instance, 'bottom')
      }
      // Overview captions share space. Keep each point anchored and interactive even
      // when a nearby visit or the map controls leave too little room for its name.
      const overviewItems = items.filter((item) =>
        item.element.classList.contains('journey-overview-marker'),
      )
      if (overviewItems.length) {
        const smallOverview = viewport.width < 520 && instance.getZoom() < 4
        const pinPriority = (item: (typeof overviewItems)[number]) =>
          Number(item.element.dataset.count) + (item.element.dataset.endpoint === 'true' ? 40 : 0)
        const important = new Set(
          [...overviewItems].sort((a, b) => pinPriority(b) - pinPriority(a)).slice(0, 8),
        )
        const points = overviewItems.map((item) => {
          const caption = item.element.querySelector<HTMLElement>('.journey-place-label')!
          const anchor = instance.project(item.marker.getLngLat())
          return {
            x: anchor.x,
            y: anchor.y,
            width: caption.offsetWidth,
            height: caption.offsetHeight,
            priority: pinPriority(item),
            clampEdges: true,
            markerRadius: 8,
          }
        })
        const candidates = points.flatMap((point, i) =>
          !smallOverview || important.has(overviewItems[i]) ? [{ point, i }] : [],
        )
        const positioned = layoutMapLabels(
          candidates.map(({ point }) => point),
          viewport,
          obstacles.map((rect) => ({
            x: rect.left - viewport.left,
            y: rect.top - viewport.top,
            width: rect.width,
            height: rect.height,
          })),
        )
        const captions = new Map(candidates.map(({ i }, index) => [i, positioned[index]]))
        const visibleCaptions: HTMLElement[] = []
        overviewItems.forEach((item, index) => {
          const point = points[index],
            position = captions.get(index)
          const inside =
            point.x >= 0 && point.x <= viewport.width && point.y >= 0 && point.y <= viewport.height
          item.element.style.visibility = inside ? 'visible' : 'hidden'
          item.element.dataset.visible = String(inside)
          const caption = item.element.querySelector<HTMLElement>('.journey-place-label')!
          caption.style.visibility = inside && position ? 'visible' : 'hidden'
          if (position) {
            caption.style.transform = `translate(${position.x - point.x}px, ${position.y - point.y}px)`
            visibleCaptions.push(caption)
          }
        })
        for (const caption of visibleCaptions) occupied.push(caption.getBoundingClientRect())
      }
      // Project before measuring. Reading all rectangles first keeps marker writes
      // from forcing another style calculation for every candidate and offset.
      const zoom = instance.getZoom()
      const measured = items.map((item) => {
        if (item.element.classList.contains('journey-overview-marker')) return null
        const anchor = instance.project(item.marker.getLngLat())
        if (
          anchor.x < 0 ||
          anchor.x > viewport.width ||
          anchor.y < 0 ||
          anchor.y > viewport.height ||
          (item.kind === 'city' &&
            !item.capital &&
            zoom < (item.element.classList.contains('taiwan-map-label') ? 2.6 : 3.6) &&
            !current.current.showRoutes)
        )
          return { item }
        const box = item.element.getBoundingClientRect()
        // CSS translate belongs to our label placement, not MapLibre's projected transform.
        const [x, y] = item.offset ?? [0, 0]
        return { item, rect: new DOMRect(box.left - x, box.top - y, box.width, box.height) }
      })
      const fits = (rect: DOMRect) =>
        rect.left >= viewport.left + 5 &&
        rect.right <= viewport.right - 5 &&
        rect.top >= viewport.top + 5 &&
        rect.bottom <= viewport.bottom - 12 &&
        !occupied.some((other) => intersects(rect, other, 3))
      const show = (element: HTMLElement, visible: boolean) => {
        if (element.dataset.visible === String(visible)) return
        element.style.visibility = visible ? 'visible' : 'hidden'
        element.dataset.visible = String(visible)
      }
      for (const candidate of measured) {
        if (!candidate) continue
        const { item } = candidate
        if (!candidate.rect) {
          show(item.element, false)
          continue
        }
        let rect = candidate.rect
        const movable = item.element.matches(
          '.topic-marker.selected,.journey-marker.selected,.named-event.selected,.polity-label.major,.place-focus-label,.taiwan-map-label',
        )
        let labelX = 0
        let labelY = 0
        if (movable && !fits(rect)) {
          // Keep the geographic anchor unchanged; move only the reading label.
          const horizontalFit = Math.min(
            Math.max(0, viewport.left + 8 - rect.left),
            viewport.right - 8 - rect.right,
          )
          const verticalFit = Math.min(
            Math.max(0, viewport.top + 8 - rect.top),
            viewport.bottom - 12 - rect.bottom,
          )
          const offsets = item.element.classList.contains('polity-label')
            ? [
                [-90, 0],
                [90, 0],
                [0, 48],
                [0, -48],
                [-90, 48],
                [90, 48],
              ]
            : item.element.classList.contains('journey-marker')
              ? [
                  [horizontalFit, 0],
                  [horizontalFit, rect.height + 8],
                  [-rect.width / 2 - 24, verticalFit],
                  [rect.width / 2 + 48, verticalFit],
                  [horizontalFit, -76],
                  [-70, 32],
                  [70, 32],
                  [-70, 52],
                  [70, 52],
                  [horizontalFit, verticalFit],
                  // A clustered label may start above a short mobile map.
                  // Try the free space immediately below each fixed control.
                  ...obstacles.map((obstacle) => [horizontalFit, obstacle.bottom + 6 - rect.top]),
                ]
              : [
                  [horizontalFit, 0],
                  ...(item.fixedDot ? [[horizontalFit, 10]] : []),
                  [0, rect.height + 8],
                  [-50, rect.height + 8],
                  [50, rect.height + 8],
                  [horizontalFit, rect.height + 8],
                ]
          for (const [x, y] of offsets) {
            labelX = x
            labelY = y
            rect = new DOMRect(
              candidate.rect.left + x,
              candidate.rect.top + y,
              rect.width,
              rect.height,
            )
            if (fits(rect)) break
          }
        }
        if (labelX !== (item.offset?.[0] ?? 0) || labelY !== (item.offset?.[1] ?? 0)) {
          item.offset = [labelX, labelY]
          item.element.style.translate = labelX || labelY ? `${labelX}px ${labelY}px` : 'none'
          // The label can move around an event card. Keep the dot at the projected city.
          if (item.fixedDot)
            item.fixedDot.style.translate = labelX || labelY ? `${-labelX}px ${-labelY}px` : 'none'
        }
        const visible = fits(rect)
        show(item.element, visible)
        if (visible) occupied.push(rect)
      }
    }
    const schedule = () => {
      if (frame === null) frame = requestAnimationFrame(layout)
    }
    arrange.current = schedule
    instance.on('move', schedule)
    instance.on('idle', schedule)
    instance.on('zoomend', () => {
      rebuildEvents.current()
      schedule()
    })
    let previousSize = [container.current.clientWidth, container.current.clientHeight]
    let wasHidden = !previousSize[0] || !previousSize[1]
    const observer = new ResizeObserver(() => {
      if (!container.current) return
      // Reading mode hides the canvas. Preserve its camera instead of resizing
      // to a zero-sized box and publishing artificial bounds/history updates.
      if (!container.current.clientWidth || !container.current.clientHeight) {
        wasHidden = true
        instance.stop()
        return
      }
      instance.resize()
      const element = container.current!
      const changed =
        wasHidden ||
        element.clientWidth !== previousSize[0] ||
        element.clientHeight !== previousSize[1]
      wasHidden = false
      previousSize = [element.clientWidth, element.clientHeight]
      const state = current.current
      const overviewBounds = state.trail?.overview && state.focus && 'bounds' in state.focus
      if (pendingFocus.current || (changed && overviewBounds)) {
        pendingFocus.current = false
        setFocusRevision((revision) => revision + 1)
      }
      // A responsive layout changes the usable map, not the selected place.
      // Reframe only the active reading location when it would leave that area.
      const node = state.trail?.nodes.find((item) => item.id === state.trail?.activeId)
      const eventId =
        state.selection?.type === 'event'
          ? state.selection.id
          : state.followSpotlight
            ? state.spotlightId
            : undefined
      const event = eventId ? state.events.find((item) => item.id === eventId) : undefined
      const location =
        state.playing && node && traveler.current
          ? traveler.current.getLngLat().toArray()
          : (node?.coordinates ??
            (state.selection?.type === 'place'
              ? placeById.get(state.selection.id)?.coordinates
              : undefined) ??
            event?.coordinates)
      if (changed && location && element.clientWidth > 100 && element.clientHeight > 100) {
        const padding = readingPadding(element, !!state.topicSteps)
        // A chapter can remain in bounds after rotation while its label
        // slips under a control. Refresh the inset without discarding zoom.
        if (state.topicSteps && !instance.isMoving()) instance.setPadding(padding)
        const point = projectNearest(instance, location, state.wrapLongitude)
        if (
          point.x < padding.left ||
          point.x > element.clientWidth - padding.right ||
          point.y < padding.top ||
          point.y > element.clientHeight - padding.bottom
        ) {
          instance.stop()
          instance.jumpTo({ center: location, padding })
        }
      }
      rebuildEvents.current()
      schedule()
    })
    observer.observe(container.current)
    const overlays = new MutationObserver(schedule)
    overlays.observe(container.current.closest('.map-shell') ?? container.current.parentElement!, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['open'],
    })
    return () => {
      window.clearTimeout(deadline)
      if (frame !== null) cancelAnimationFrame(frame)
      observer.disconnect()
      overlays.disconnect()
      for (const item of [
        ...labels.current,
        ...cityLabels.current,
        ...eventLabels.current,
        ...placeLabels.current,
      ])
        item.marker.remove()
      instance.remove()
      map.current = null
      arrange.current = () => {}
      rebuildEvents.current = () => {}
    }
  }, [])

  useEffect(() => {
    if (ready && map.current) {
      if (container.current && paletteMode.current !== props.colorMode)
        container.current.dataset.rendered = 'false'
      applyMapPalette(map.current, props.colorMode, journey)
      paletteMode.current = props.colorMode
      map.current.triggerRepaint()
    }
  }, [ready, props.colorMode, journey])

  const withTerritoryAttribution =
    !neutral && (!modern || (props.compareYear !== null && props.compareYear <= TERRITORY_MAX_YEAR))
  useEffect(() => {
    const instance = map.current
    if (!ready || !instance) return
    const attribution = new maplibregl.AttributionControl({
      compact: true,
      customAttribution: mapAttribution(withTerritoryAttribution),
    })
    instance.addControl(attribution, 'bottom-right')
    arrange.current()
    return () => {
      if (instance.hasControl(attribution)) instance.removeControl(attribution)
    }
  }, [ready, withTerritoryAttribution])

  useEffect(() => {
    const controller = new AbortController()
    const loadingNotice = window.setTimeout(() => setLoading(true), 180)
    setEventGroup(null)
    setFailedSlice(null)
    void loadTerritories(slice, controller.signal).then(
      (features) => {
        if (controller.signal.aborted) return
        window.clearTimeout(loadingNotice)
        setCollection(features)
        setLoadedPeriod(slice)
        setLoading(false)
      },
      () => {
        if (controller.signal.aborted) return
        window.clearTimeout(loadingNotice)
        setFailedSlice(slice)
        setLoading(false)
      },
    )
    return () => {
      controller.abort()
      window.clearTimeout(loadingNotice)
    }
  }, [slice, reload])

  useEffect(() => {
    if (!props.playing || nextSliceYear === null) return
    const controller = new AbortController()
    void loadTerritories(mapTerritoryWindow(nextSliceYear).url, controller.signal).catch(() => {
      // Prefetch is optional. The visible year has its own retryable request.
    })
    return () => controller.abort()
  }, [props.playing, nextSliceYear])

  useEffect(() => {
    const instance = map.current
    if (!ready || !instance) return
    // Preserve stable markers while ordinary playback crosses a slice. Old
    // boundaries are explicitly dated and cannot be selected as the new year.
    selectable.current = !pendingYear && !neutral && !modern
    if (previousYear !== null) {
      current.current.onPolities([])
      instance.getCanvas().style.cursor = ''
      for (const { element } of labels.current) element.toggleAttribute('disabled', true)
      return
    }
    displayedYear.current = selectable.current ? territoryYear : null
    for (const { element } of labels.current) element.removeAttribute('disabled')
    setModernIslandLand(instance, neutral ? TERRITORY_MAX_YEAR : territoryYear, 'territories')
    if (container.current) {
      if (modern && container.current.dataset.mapYear !== String(territoryYear)) {
        container.current.dataset.rendered = 'false'
        instance.triggerRepaint()
      }
      if (neutral || pendingYear) delete container.current.dataset.mapYear
      else container.current.dataset.mapYear = String(territoryYear)
      container.current.dataset.territoryCoverage = pendingYear
        ? 'pending'
        : neutral
          ? 'geography'
          : modern
            ? 'locations'
            : 'historical'
    }
    const features =
      modern || neutral || pendingYear ? [] : activeMapFeatures(collection!, territoryYear)
    const unique = new Map(features.map((feature) => [feature.properties.name, feature.properties]))
    current.current.onPolities([...unique.values()].sort(polityOrder))
    const visible = features.filter((f) => !props.hiddenPolities.includes(f.properties.name))
    const nextKey = visible.map((f) => f.properties.id + ':' + f.properties.nameZh).join('|')
    if (territoryKey.current === nextKey) {
      arrange.current()
      return
    }
    territoryKey.current = nextKey
    if (container.current) container.current.dataset.rendered = 'false'
    ;(instance.getSource('territories') as maplibregl.GeoJSONSource).setData({
      type: 'FeatureCollection',
      features: visible,
    })
    const previous = new Map(labels.current.map((label) => [label.key, label]))
    labels.current = []
    const seenLabels = new Set<string>()
    for (const feature of visible) {
      const p = feature.properties
      // Keep unfamiliar small regional entities in the clickable map, without flooding the map with labels.
      if (p.area < 0.1) continue
      const caption = `${p.nameZh}:${p.label.join(',')}`
      if (seenLabels.has(caption)) continue
      seenLabels.add(caption)
      // Keep clicks bound to this source when an overlapping layer is hidden.
      const key = `${p.name}:${caption}`
      const retained = previous.get(key)
      if (retained) {
        labels.current.push(retained)
        previous.delete(key)
        continue
      }
      const element = document.createElement('button')
      element.className = `polity-label ${p.nameZh === p.name ? 'foreign' : p.area > 90 ? 'major' : ''}`
      if (p.nameZh.length >= 7) element.classList.add('long-name')
      element.textContent = p.nameZh
      element.setAttribute('aria-label', `查看${p.nameZh}疆域资料`)
      element.addEventListener('click', () =>
        current.current.onSelect({ type: 'polity', id: p.name }),
      )
      element.style.visibility = 'hidden'
      labels.current.push({
        key,
        marker: new maplibregl.Marker({ element }).setLngLat(p.label).addTo(instance),
        element,
        priority: p.name === selectedPolity ? 350 : p.nameZh !== p.name && p.area > 90 ? 150 : 70,
        kind: 'polity',
      })
    }
    previous.forEach((label) => label.marker.remove())
    arrange.current()
  }, [
    ready,
    collection,
    previousYear,
    pendingYear,
    modern,
    neutral,
    territoryYear,
    props.hiddenPolities,
    selectedPolity,
  ])

  useEffect(() => {
    const instance = map.current
    if (!ready || !instance) return
    const rebuild = () => {
      const previous = new Map(eventLabels.current.map((item) => [item.key, item]))
      eventLabels.current = []
      if (!current.current.showEvents) {
        previous.forEach((item) => item.marker.remove())
        arrange.current()
        return
      }
      const overview = !!current.current.trail?.overview
      const project = (coordinates: [number, number]) =>
        projectNearest(instance, coordinates, current.current.wrapLongitude)
      // Repeated visits to a town can share one picker. Nearby, distinct towns
      // remain separate geographic targets even when the user zooms out.
      const overviewPlaces = new Map<string, HistoryEvent[]>()
      if (overview) {
        for (const event of current.current.events) {
          const name = shortMapLabel(event.location)
          const visits = overviewPlaces.get(name)
          if (visits) visits.push(event)
          else overviewPlaces.set(name, [event])
        }
      }
      const groups = overview
        ? [...overviewPlaces.values()].flatMap((visits) => groupMapEvents(visits, project, 17))
        : groupMapEvents(current.current.events, project)
      for (const group of groups) {
        const selected = group.events.some((event) =>
          current.current.trail
            ? event.id === current.current.trail.activeId
            : event.id === current.current.spotlightId ||
              (current.current.selection?.type === 'event' &&
                event.id === current.current.selection.id),
        )
        const single = group.events.length === 1 ? group.events[0] : null
        const activeJourneyRecord = selected
          ? current.current.trail?.nodes.find((node) => node.id === current.current.trail!.activeId)
          : undefined
        const topicEvent = current.current.topicSteps
          ? (group.events.find(
              (event) =>
                current.current.selection?.type === 'event' &&
                event.id === current.current.selection.id,
            ) ?? single)
          : null
        const namedEvent =
          !current.current.trail && !topicEvent
            ? (group.events.find((event) => event.id === current.current.spotlightId) ??
              group.events.find(
                (event) =>
                  current.current.selection?.type === 'event' &&
                  event.id === current.current.selection.id,
              ) ??
              eventsAtYear(group.events, current.current.year)[0] ??
              (single && (single.importance >= 5 || instance.getZoom() >= 4) ? single : null))
            : null
        const relation = single
          ? eventDateRelation(single, current.current.year)
          : `${compactYear(group.events[0].year)}—${compactYear(group.events.at(-1)!.year)}`
        const present = relation === '当年'
        const key = [
          group.events.map((e) => e.id).join(','),
          selected,
          overview,
          // Only the selected group follows the current stop. Retain the
          // other markers and their MapLibre listeners between stops.
          current.current.trail?.personId ?? '',
          activeJourneyRecord?.id ?? '',
          topicEvent?.id ?? '',
          namedEvent?.id ?? '',
          present,
          single ? single.year > current.current.year : '',
        ].join('|')
        const retained = previous.get(key)
        if (retained) {
          if (single) {
            const title = `${formatEventDate(single)} · ${single.title} · ${relation}`
            if (retained.element.title !== title) retained.element.title = title
          }
          eventLabels.current.push(retained)
          previous.delete(key)
          continue
        }
        const element = document.createElement('button')
        element.style.visibility = 'hidden'
        element.className = `event-marker ${current.current.trail ? 'journey-marker' : current.current.topicSteps ? 'topic-marker' : namedEvent ? 'named-event' : ''} ${selected ? 'selected' : ''} ${single && single.year > current.current.year ? 'future' : ''} ${present ? 'present' : ''}`
        const dot = document.createElement('span')
        dot.className = 'event-marker-dot'
        dot.textContent =
          selected && current.current.trail
            ? String(
                current.current.trail.nodes.findIndex(
                  (node) => node.id === current.current.trail!.activeId,
                ) + 1,
              )
            : single && current.current.trail
              ? String(current.current.trail.nodes.findIndex((node) => node.id === single.id) + 1)
              : topicEvent && current.current.topicSteps
                ? String(current.current.topicSteps.indexOf(topicEvent.id) + 1)
                : single
                  ? ''
                  : String(group.events.length)
        const date = document.createElement('small')
        date.textContent = single
          ? compactEventDate(single)
          : current.current.trail
            ? '行迹'
            : '事件'
        element.append(dot, date)
        if (overview) {
          element.classList.add('journey-overview-marker')
          element.classList.remove('future', 'present')
          const places = [...new Set(group.events.map((event) => shortMapLabel(event.location)))]
          const caption = document.createElement('span')
          caption.className = 'journey-place-label'
          caption.textContent = places.slice(0, 2).join('、') + (places.length > 2 ? '等' : '')
          element.replaceChildren(dot, caption)
          element.dataset.count = String(group.events.length)
          const journeyNodes = current.current.trail!.nodes
          element.dataset.endpoint = String(
            group.events.some(
              (event) => event.id === journeyNodes[0].id || event.id === journeyNodes.at(-1)?.id,
            ),
          )
          dot.textContent = single ? '' : '×' + group.events.length
        } else if (current.current.trail) {
          if (!single && !selected) dot.textContent = '×' + group.events.length
          const nodes = group.events.map((event) =>
            current.current.trail!.nodes.find((node) => node.id === event.id)!,
          )
          const label = document.createElement('span')
          label.className = 'journey-node-label'
          const location = document.createElement('strong')
          const activity = document.createElement('span')
          const active =
            nodes.find((node) => node.id === current.current.trail!.activeId) ?? nodes.at(-1)!
          const places = [...new Set(nodes.map((node) => node.location.split(' · ')[0]))]
          location.textContent =
            single || selected || places.length === 1
              ? active.location
              : `${places.slice(0, 2).join(' / ')}${places.length > 2 ? `等${places.length}处` : ''}`
          const index = current.current.trail.nodes.findIndex((node) => node.id === active.id)
          const gap = selected ? journeyGap(current.current.trail.nodes, index) : 0
          activity.textContent =
            single || selected
              ? active.kind + (gap >= 5 ? ` · 距上一站 ${gap} 年` : '')
              : `${[...new Set(nodes.map((node) => node.kind))].join(' / ')} · ${nodes.length} 条`
          date.textContent =
            single || selected
              ? `${compactYear(active.year)}年${single ? '' : ` · 另 ${nodes.length - 1} 条`}`
              : `${compactYear(nodes[0].year)}—${compactYear(nodes.at(-1)!.year)}`
          label.append(location, activity)
          element.append(label)
          element.dataset.activity = nodes.map((node) => node.kind).join(',')
        } else if (topicEvent) {
          const title = document.createElement('strong')
          title.className = 'topic-marker-label'
          title.textContent = topicEvent.title
          date.textContent = `${compactEventDate(topicEvent)}${single ? '' : ` · 另 ${group.events.length - 1} 章`}`
          element.dataset.activeEvent = topicEvent.id
          element.append(title)
        } else if (namedEvent) {
          const title = document.createElement('strong')
          title.className = 'named-event-title'
          title.textContent = namedEvent.title
          date.textContent = `${compactEventDate(namedEvent)} · ${namedEvent.category}${single ? '' : ` · 另${group.events.length - 1}件`}`
          element.dataset.activeEvent = namedEvent.id
          element.append(title)
        }
        element.title = single
          ? `${formatEventDate(single)} · ${single.title} · ${relation}`
          : `${topicEvent ? `${topicEvent.title} · ` : ''}${group.events.length} 个事件 · ${relation}，点击展开`
        const groupLabel = `展开 ${group.events.length} 个${current.current.trail ? '行迹记录' : '地点事件'}`
        const markerLabel = single
          ? `${formatEventDate(single)}，${current.current.trail?.nodes.find((node) => node.id === single.id)?.kind ?? single.category}，${single.title}`
          : activeJourneyRecord
            ? `${formatYear(activeJourneyRecord.year)}，${activeJourneyRecord.kind}，${activeJourneyRecord.title}，${groupLabel}`
            : `${overview ? [...new Set(group.events.map((event) => shortMapLabel(event.location)))].join('、') + '，' : ''}${groupLabel}`
        element.setAttribute('aria-label', markerLabel)
        element.dataset.eventYears = group.events.map((event) => event.year).join(',')
        element.dataset.eventIds = group.events.map((event) => event.id).join(' ')
        element.addEventListener('click', (event) => {
          event.stopPropagation()
          setCity(null)
          if (single) {
            setEventGroup(null)
            if (current.current.trail) current.current.onJourneyNode(single.id)
            else current.current.onSelect({ type: 'event', id: single.id })
          } else {
            eventTrigger.current = element
            setEventGroup(group)
          }
        })
        eventLabels.current.push({
          key,
          marker: new maplibregl.Marker({
            element,
            anchor: 'bottom',
            offset: [0, overview ? 11 : current.current.trail ? -63 : -3],
          })
            .setLngLat(
              activeJourneyRecord?.coordinates ??
                topicEvent?.coordinates ??
                namedEvent?.coordinates ??
                group.coordinates,
            )
            .addTo(instance),
          element,
          kind: 'event',
          priority: selected ? 450 : namedEvent ? 280 : 120,
        })
      }
      previous.forEach((item) => item.marker.remove())
      arrange.current()
    }
    rebuildEvents.current = rebuild
    rebuild()
  }, [
    ready,
    props.events,
    props.showEvents,
    props.year,
    props.selection,
    props.trail,
    props.topicSteps,
    props.spotlightId,
    props.wrapLongitude,
  ])

  useEffect(() => {
    const instance = map.current
    if (!ready || !instance) return
    const visibility = props.showRoutes ? 'visible' : 'none'
    instance.setLayoutProperty('route', 'visibility', visibility)
    instance.setLayoutProperty('route-halo', 'visibility', visibility)
    arrange.current()
  }, [ready, props.showRoutes])

  useEffect(() => {
    const instance = map.current
    if (!ready || !instance) return
    const previous = new Map(cityLabels.current.map((label) => [label.key, label]))
    cityLabels.current = []
    if (!props.showCities) {
      previous.forEach((label) => label.marker.remove())
      return
    }
    for (const city of cities.filter((c) => c.from <= props.year && c.to >= props.year)) {
      const capital = city.capitals.some(([from, to]) => props.year >= from && props.year <= to)
      const name = modernMapPlaceLabel(city.id, city.name, props.year)
      const taiwan = city.id === 'taipei' || city.id === 'penghu'
      const occupied = taiwan && !taiwanReturnedByYearEnd(props.year)
      const key = `${city.id}:${capital}:${name}`
      const retained = previous.get(key)
      if (retained) {
        cityLabels.current.push(retained)
        previous.delete(key)
        continue
      }
      const element = document.createElement('button')
      element.className = `city-label ${capital ? 'capital' : ''}`
      if (taiwan) element.classList.add('taiwan-map-label')
      if (modernMapPlacesById.has(city.id))
        element.classList.add(occupied ? 'modern-occupied-place' : 'modern-china-place')
      const dot = document.createElement('span')
      dot.className = 'city-dot'
      dot.textContent = capital ? '✦' : ''
      const text = document.createElement('span')
      text.textContent = name
      element.append(dot, text)
      element.setAttribute('aria-label', `查看${name}古今地名`)
      element.addEventListener('click', () => {
        setEventGroup(null)
        setCity(city)
      })
      element.style.visibility = 'hidden'
      cityLabels.current.push({
        key,
        marker: new maplibregl.Marker({ element, anchor: 'left', offset: [-4, 0] })
          .setLngLat(city.coordinates)
          .addTo(instance),
        element,
        kind: 'city',
        priority: capital ? 100 : 55,
        capital,
        fixedDot: taiwan ? dot : undefined,
      })
    }
    previous.forEach((label) => label.marker.remove())
    arrange.current()
  }, [ready, props.showCities, props.year])

  useEffect(() => {
    const instance = map.current
    if (!ready || !instance) return
    instance.setFilter('territory-selected', ['==', ['get', 'name'], selectedPolity])
  }, [ready, selectedPolity])

  useEffect(() => {
    if (!ready || !map.current) return
    const instance = map.current
    const controller = new AbortController()
    const source = instance.getSource('reference-territories') as maplibregl.GeoJSONSource
    if (referenceWithFeatures.current !== null) source.setData(empty)
    referenceWithFeatures.current = null
    setReferenceError(false)
    if (container.current) container.current.dataset.referenceRendered = 'false'
    if (props.compareYear === null || props.compareYear > TERRITORY_MAX_YEAR) {
      setReferenceLoading(false)
      return
    }
    setReferenceLoading(true)
    const referenceYear = props.compareYear
    current.current.onReferenceCoverage(referenceYear, 'loading')
    void loadTerritories(mapTerritoryWindow(referenceYear).url, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return
        const features = activeMapFeatures(data, referenceYear)
        if (features.length) {
          referenceWithFeatures.current = referenceYear
          source.setData({ type: 'FeatureCollection', features })
        } else current.current.onReferenceCoverage(referenceYear, 'empty')
        setReferenceLoading(false)
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setReferenceLoading(false)
          setReferenceError(true)
          current.current.onReferenceCoverage(referenceYear, 'failed')
        }
      })
    return () => controller.abort()
  }, [ready, props.compareYear, referenceReload])

  useEffect(() => {
    if (!ready || !map.current) return
    if (container.current) {
      container.current.dataset.trailRendered = 'false'
      container.current.dataset.trailArrowsRendered = 'false'
    }
    ;(map.current.getSource('person-trail') as maplibregl.GeoJSONSource).setData(
      props.trail ? journeySegments(props.trail) : empty,
    )
  }, [ready, props.trail])

  useEffect(() => {
    if (!ready || !map.current || !props.trail || props.trail.overview) return
    const instance = map.current
    const element = document.createElement('div')
    element.className = 'journey-traveler'
    element.setAttribute('role', 'img')
    element.innerHTML = `<span class="traveler-halo"></span><svg class="traveler-figure" viewBox="0 0 40 52" aria-hidden="true"><ellipse class="traveler-shadow" cx="20" cy="48" rx="11" ry="3"/><g class="traveler-body"><path class="traveler-pack" d="M11 23Q4 23 6 33L12 36Z"/><circle class="traveler-head" cx="20" cy="10" r="6"/><path class="traveler-hat" d="M12 8L16 3H25L28 8Z"/><path class="traveler-coat" d="M16 19Q20 16 25 20L29 37Q20 41 11 36Z"/><path class="traveler-sash" d="M15 24L26 31"/><path class="traveler-arm" d="M24 21L31 27L34 25"/><path class="traveler-staff" d="M34 23L33 47"/><path class="traveler-leg traveler-leg-left" d="M17 37L14 46L10 47"/><path class="traveler-leg traveler-leg-right" d="M23 37L25 46L29 47"/></g></svg><span class="traveler-name"></span>`
    element.querySelector('.traveler-name')!.textContent = props.trail.name
    const marker = new maplibregl.Marker({ element, anchor: 'bottom', offset: [0, -5] })
    traveler.current = marker
    return () => {
      traveler.current?.remove()
      traveler.current = null
      travelProgress.current = { key: '', value: 0 }
      ;(instance.getSource('journey-progress') as maplibregl.GeoJSONSource | undefined)?.setData(
        empty,
      )
    }
  }, [ready, props.trail?.personId, props.trail?.overview])

  useEffect(() => {
    if (!ready || !map.current || !traveler.current || !props.trail) return
    const view = props.trail
    const from = view.nodes.find((node) => node.id === view.activeId)
    const to = nextJourneyNode(view.nodes, view.activeId)
    if (!from) return
    const marker = traveler.current
    const instance = map.current
    const source = instance.getSource('journey-progress') as maplibregl.GeoJSONSource
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const key = `${view.personId}:${from.id}:${props.journeyResetToken}`
    if (travelProgress.current.key !== key) travelProgress.current = { key, value: 0 }
    const element = marker.getElement()
    element.dataset.from = from.id
    element.dataset.to = to?.id ?? ''
    const destination: [number, number] | undefined = to && [
      longitudeNear(to.coordinates[0], from.coordinates[0]),
      to.coordinates[1],
    ]
    element.dataset.direction =
      destination && destination[0] < from.coordinates[0] ? 'left' : 'right'
    element.dataset.playing = String(props.playing && Boolean(to))
    element.setAttribute(
      'aria-label',
      `${view.name} · ${to ? '两条年谱记录间的示意动画' : '最后一条年谱记录'}`,
    )
    const caption = element.querySelector<HTMLElement>('.traveler-name')!
    let lastPhase: string | undefined
    let lastLineProgress: number | undefined
    function draw(progress: number, paintLine = true) {
      const marker = traveler.current
      if (!marker) return
      const visibleProgress =
        (reduced || to?.breakBefore) && progress < 1 ? 0 : journeyMotionProgress(progress)
      const point = destination
        ? interpolateJourneyCoordinates(from!.coordinates, destination, visibleProgress)
        : from!.coordinates
      marker.setLngLat(point)
      if (!element.isConnected) marker.addTo(instance)
      element.dataset.progress = progress.toFixed(4)
      if (!paintLine) return
      const phase = visibleProgress === 0 ? 'rest' : visibleProgress >= 1 ? 'arrived' : 'moving'
      // Replacing the caption text also wakes the map-wide layout observer.
      if (phase !== lastPhase) {
        lastPhase = phase
        element.dataset.phase = phase
        caption.textContent = to
          ? `${view.name} · ${phase === 'arrived' ? '抵达 ' + to.location : phase === 'rest' ? from!.location : '前往 ' + to.location}`
          : view.name
        // At rest the numbered record remains directly clickable beside the traveler.
        marker.setOffset(phase === 'rest' ? [24, -5] : [0, -5])
      }
      const projected = projectNearest(instance, point, props.wrapLongitude)
      const width = container.current!.clientWidth
      const captionX = projected.x + (visibleProgress === 0 ? 24 : 0)
      const halfCaption = caption.offsetWidth / 2
      caption.style.translate = `${Math.max(halfCaption + 8, Math.min(width - halfCaption - 8, captionX)) - captionX}px 0`
      // A resize or an unfinished entry camera can change framing mid-segment.
      // Follow again only when the traveler leaves the readable map area.
      const padding = readingPadding(container.current!)
      if (
        current.current.playing &&
        !instance.isMoving() &&
        (projected.x < padding.left ||
          projected.x > width - padding.right ||
          projected.y < padding.top ||
          projected.y > container.current!.clientHeight - padding.bottom)
      ) {
        instance.easeTo({ center: point, padding, duration: reduced ? 0 : 400 })
      }
      // Keep checking the camera while resting, but do not re-tile a static line.
      if (lastLineProgress === visibleProgress) return
      lastLineProgress = visibleProgress
      source.setData(
        to && !to.breakBefore && visibleProgress > 0
          ? {
              type: 'FeatureCollection',
              features: splitMapLeg(from!.coordinates, point).map((coordinates) => ({
                type: 'Feature',
                properties: {},
                geometry: { type: 'LineString', coordinates },
              })),
            }
          : empty,
      )
    }
    draw(travelProgress.current.value)
    if (!props.playing || !to || !destination) {
      if (travelProgress.current.value > 0) instance.stop()
      return
    }
    const padding = readingPadding(container.current!)
    const safelyVisible = (coordinates: [number, number]) => {
      const point = instance.project(coordinates)
      return (
        point.x > padding.left &&
        point.x < container.current!.clientWidth - padding.right &&
        point.y > padding.top &&
        point.y < container.current!.clientHeight - padding.bottom
      )
    }
    if (
      !to.breakBefore &&
      travelProgress.current.value === 0 &&
      (!safelyVisible(from.coordinates) || !safelyVisible(destination))
    ) {
      instance.fitBounds(
        [
          [
            Math.min(from.coordinates[0], destination[0]),
            Math.min(from.coordinates[1], destination[1]),
          ],
          [
            Math.max(from.coordinates[0], destination[0]),
            Math.max(from.coordinates[1], destination[1]),
          ],
        ],
        {
          absolutePadding: true,
          padding: readingPadding(container.current!),
          maxZoom: 4.1,
          duration: reduced ? 0 : Math.min(700, (JOURNEY_LEG_DURATION_MS / props.speed) * 0.25),
        },
      )
    }
    let frame = 0
    let previous = performance.now()
    let lastPaint = 0
    function animate(now: number) {
      const elapsed = document.hidden ? 0 : Math.min(now - previous, 100)
      previous = now
      travelProgress.current.value = Math.min(
        1,
        travelProgress.current.value + (elapsed * current.current.speed) / JOURNEY_LEG_DURATION_MS,
      )
      // The marker moves every frame; source updates are capped at 30 fps.
      const progress = travelProgress.current.value
      const paintLine = now - lastPaint > 33 || progress === 1
      draw(progress, paintLine)
      if (paintLine) lastPaint = now
      if (progress >= 1) {
        current.current.onJourneyArrival(to!.id)
        return
      }
      frame = requestAnimationFrame(animate)
    }
    frame = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frame)
  }, [ready, props.trail?.personId, props.trail?.activeId, props.playing, props.journeyResetToken])

  useEffect(() => {
    const instance = map.current
    const place = props.selection?.type === 'place' ? placeById.get(props.selection.id) : undefined
    if (!ready || !instance || !place) return
    const element = document.createElement('button')
    element.className = 'place-focus-label'
    element.style.visibility = 'hidden'
    element.setAttribute('aria-label', `阅读${place.name}地点档案`)
    const caption = document.createElement('small')
    caption.textContent = '地点参照'
    const title = document.createElement('strong')
    title.textContent = place.name
    element.append(caption, title)
    element.onclick = (event) => {
      event.stopPropagation()
      current.current.onSelect({ type: 'place', id: place.id })
    }
    const marker = new maplibregl.Marker({ element, anchor: 'bottom', offset: [0, -5] })
      .setLngLat(place.coordinates)
      .addTo(instance)
    placeLabels.current = [{ marker, element, priority: 3000, kind: 'event' }]
    arrange.current()
    return () => {
      placeLabels.current.forEach((label) => label.marker.remove())
      placeLabels.current = []
      arrange.current()
    }
  }, [ready, props.selection?.type, props.selection?.id])

  useEffect(() => {
    setEventGroup(null)
    setCity(null)
    arrange.current()
  }, [props.year, props.events, props.compareYear, props.selection])

  useEffect(() => {
    const instance = map.current
    if (!ready || !instance || !props.playing || !props.showEvents || !props.spotlightId) return
    const event = props.events.find((e) => e.id === props.spotlightId)
    if (!event) return
    const point = projectNearest(instance, event.coordinates, props.wrapLongitude)
    const padding = readingPadding(container.current!)
    if (
      point.x < padding.left ||
      point.x > container.current!.clientWidth - padding.right ||
      point.y < padding.top ||
      point.y > container.current!.clientHeight - padding.bottom
    )
      instance.easeTo({
        center: event.coordinates,
        zoom: Math.min(instance.getZoom(), 3.45),
        padding,
        duration: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 500,
      })
  }, [ready, props.spotlightId, props.playing, props.showEvents, props.wrapLongitude])

  useEffect(() => {
    arrange.current()
  }, [eventGroup, city, referenceLoading, referenceError])

  useEffect(() => {
    if (!eventGroup) return
    const frame = requestAnimationFrame(() => eventPopup.current?.querySelector('button')?.focus())
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        closeEventGroup()
      }
    }
    document.addEventListener('keydown', escape)
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('keydown', escape)
    }
  }, [eventGroup])

  useEffect(() => {
    const instance = map.current
    const element = container.current
    if (!ready || !instance || !element || tracking) return
    const update = () => {
      // Wrap across the date line while exploring. Once a whole world fits,
      // show it once instead of repeating continents in short, wide layouts.
      const enabled =
        !!props.wrapLongitude && 512 * 2 ** instance.getZoom() > element.clientWidth + 1
      element.dataset.longitudeWrapped = String(enabled)
      if (instance.getRenderWorldCopies() !== enabled) {
        element.dataset.rendered = 'false'
        instance.setRenderWorldCopies(enabled)
        // Re-constrain the camera after leaving a date-line branch. The SDK
        // changes its wrapping flag without applying single-world bounds;
        // allow a pixel above for its near-180-degree floating-point limit.
        if (!enabled) instance.resize()
        rebuildEvents.current()
        arrange.current()
      }
    }
    update()
    instance.on('zoomend', update)
    instance.on('moveend', update)
    instance.on('resize', update)
    return () => {
      instance.off('zoomend', update)
      instance.off('moveend', update)
      instance.off('resize', update)
    }
  }, [ready, props.wrapLongitude, tracking])

  useEffect(() => {
    const instance = map.current
    if (!ready || !instance || !props.focus) return
    // A replacement surface already starts at the latest camera. Replaying the
    // previous selection here would undo any manual pan or zoom before context loss.
    if (
      !focusRevision &&
      input.appliedFocus.current === props.focus &&
      current.current.initialCamera
    ) {
      if (current.current.topicSteps && container.current?.clientWidth)
        instance.setPadding(readingPadding(container.current, true))
      return
    }
    setCity(null)
    // A hidden map still needs the selected camera for sharing. Apply it without
    // animation, then reframe against the visible viewport when it returns.
    const hidden = !container.current?.clientWidth || !container.current.clientHeight
    pendingFocus.current = hidden
    if (!hidden) input.appliedFocus.current = props.focus
    // Enable the longitude branch before MapLibre constrains an explicit
    // Pacific destination. The movement/resize handler restores the overview rule.
    const destination = props.focus
    const crossesDateLine =
      'bounds' in destination
        ? destination.bounds[0][0] < -180 || destination.bounds[1][0] > 180
        : 'camera' in destination
          ? Math.abs(destination.camera.lng) > 130
          : 'coordinates' in destination && Math.abs(destination.coordinates[0]) > 130
    if (props.wrapLongitude && crossesDateLine && !instance.getRenderWorldCopies()) {
      if (container.current) {
        container.current.dataset.rendered = 'false'
        container.current.dataset.longitudeWrapped = 'true'
      }
      instance.setRenderWorldCopies(true)
    }
    if ('camera' in props.focus) {
      instance.jumpTo({
        center: [props.focus.camera.lng, props.focus.camera.lat],
        zoom: props.focus.camera.zoom,
        // The saved center is relative to the usable area, which excludes
        // the chapter banner and map controls, including on history Back.
        padding:
          !hidden && current.current.topicSteps
            ? readingPadding(container.current!, true)
            : { top: 0, bottom: 0, left: 0, right: 0 },
      })
    } else if ('bounds' in props.focus) {
      const compact = container.current!.clientWidth < 600
      const { selection, topicSteps, events } = current.current
      const chapter =
        !hidden && compact && topicSteps && selection?.type === 'event'
          ? events.find((event) => event.id === selection.id)
          : undefined
      if (chapter) {
        // Adjacent chapters may be an ocean apart. Use them for scale, but
        // keep the current stop clear of the controls on a small canvas.
        const padding = readingPadding(container.current!, true)
        const frame = instance.cameraForBounds(props.focus.bounds, {
          absolutePadding: true,
          padding,
          maxZoom: 4.1,
        })
        instance.easeTo({
          center: chapter.coordinates,
          zoom: Math.max(2.5, frame?.zoom ?? 4.1),
          padding,
          duration: 1000,
        })
        return
      }
      // Opening the overview can change the canvas size before ResizeObserver runs.
      if (!hidden && props.trail?.overview) instance.resize()
      instance.fitBounds(props.focus.bounds, {
        absolutePadding: true,
        padding: current.current.trail?.overview
          ? { top: 30, bottom: 36, left: 32, right: 56 }
          : current.current.trail || current.current.topicSteps
            ? readingPadding(container.current!, !!current.current.topicSteps)
            : compact
              ? { top: 28, bottom: 68, left: 36, right: 65 }
              : { top: 55, bottom: 110, left: 55, right: 75 },
        maxZoom: 4.1,
        duration: hidden ? 0 : 1000,
      })
    } else if ('region' in props.focus) {
      instance.flyTo({
        center: [chinaCamera.lng, chinaCamera.lat],
        zoom: defaultCamera(container.current!).zoom,
        padding: { top: 0, bottom: 0, left: 0, right: 0 },
        duration: hidden ? 0 : 1000,
      })
    } else
      instance.flyTo({
        center: props.focus.coordinates,
        zoom: props.focus.zoom ?? 4.9,
        padding:
          current.current.trail || current.current.topicSteps
            ? readingPadding(container.current!, !!current.current.topicSteps)
            : 0,
        duration: hidden ? 0 : 1100,
      })
  }, [ready, props.focus, focusRevision])

  useHistoryTerrain(map, ready, !!props.track?.terrain, props.colorMode)
  const { hub, closeHub } = useHistoryTrack(map, ready, props.track)
  const hubPanel = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (hub) hubPanel.current?.querySelector('button')?.focus({ preventScroll: true })
  }, [hub])
  return (
    <div className="map-area" data-track={tracking || undefined}>
      <div
        ref={container}
        className="map-canvas"
        aria-busy={busy && !error}
        data-journey-overview={props.trail ? String(!!props.trail.overview) : undefined}
        role="region"
        aria-label={
          props.track
            ? `${props.track.title}地图`
            : props.trail?.overview
              ? `${props.trail.name}行迹全貌地图`
              : `${formatYear(props.year)}历史地图`
        }
      />
      {props.track && hub && (
        <div
          ref={hubPanel}
          className="history-track-hub"
          role="dialog"
          aria-label="此地经过的路线与记录"
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              event.stopPropagation()
              closeHub()
            }
          }}
        >
          <div>
            <strong>{hub.entries[0].route.stops[hub.entries[0].index].name.split(' · ')[0]}</strong>
            <button aria-label="关闭此地记录" onClick={closeHub}>
              ×
            </button>
          </div>
          {hub.entries.map(({ route, index, color }) => (
            <button
              key={route.id + ':' + index}
              onClick={() => {
                closeHub()
                props.track?.onSelect(route.id, index)
              }}
            >
              <i style={{ background: color }} />
              <span>
                {route.name} · 第 {index + 1} 站<small>{route.stops[index].dateLabel}</small>
              </span>
            </button>
          ))}
        </div>
      )}
      {neutral ? (
        <div className="map-annotation">
          <span className="annotation-line" />
          {props.trail ? '人物行迹底图' : '自然地理底图'}
        </div>
      ) : modern ? (
        <ModernMapNote year={props.year} />
      ) : (
        <div className="map-annotation">
          <span className="annotation-line" />
          <span className="annotation-title">全球历史疆域</span>
          <span className="annotation-dot" />
          空白处暂缺资料
        </div>
      )}
      {!neutral && props.year < -475 && (
        <details className="early-map-note">
          <summary>
            {props.year < -2070
              ? '考古年代区间 · 遗址不代表国界'
              : props.year < -1600
                ? '夏代：看遗址与文献，暂无可靠疆界'
                : '早期疆域：来源年代较粗，点此了解'}
          </summary>
          <p>
            {props.year < -2070
              ? '这里以遗址和文明发展节点阅读史前与早期社会。所列年代为考古区间或约定观察点，不表示精确建城年。考古文化不等于王朝，空白表示暂无可靠疆域；现代河流与海岸仅供定位参照。'
              : props.year < -1600
                ? '约前2070年是采用的传统纪年框架。二里头是考古遗址，与夏王朝的对应仍需讨论；不将文化分布画成精确国界。全球其他地区显示来源已收录的同年轮廓。'
                : '商周源图按较粗年代采样，起讫不等于王朝存续年。商的轮廓在约前1046年后不再展示，周的轮廓从来源的前1000年起可用。空白表示尚缺合适轮廓，不表示无人居住。'}
          </p>
        </details>
      )}
      <div className="map-compass" aria-hidden="true">
        <span>N</span>
        <Compass size={35} strokeWidth={1} />
      </div>
      <div className="map-controls">
        <button title="放大" aria-label="放大地图" onClick={() => map.current?.zoomIn()}>
          <Plus size={19} />
        </button>
        <button title="缩小" aria-label="缩小地图" onClick={() => map.current?.zoomOut()}>
          <Minus size={19} />
        </button>
        <button
          title={modern || neutral ? '查看全球地点' : '查看全球疆域'}
          aria-label={modern || neutral ? '查看全球地点' : '查看全球疆域'}
          onClick={() =>
            map.current?.fitBounds(
              [
                [-175, -55],
                [180, 75],
              ],
              { absolutePadding: true, padding: 26, duration: 1000, maxZoom: 1.8 },
            )
          }
        >
          <Globe2 size={18} />
        </button>
        <span className="control-divider" />
        <button
          title="回到中国视野"
          aria-label="回到中国视野"
          onClick={() =>
            map.current?.flyTo({
              center: [chinaCamera.lng, chinaCamera.lat],
              zoom: defaultCamera(container.current!).zoom,
              padding: { top: 0, bottom: 0, left: 0, right: 0 },
            })
          }
        >
          <LocateFixed size={18} />
        </button>
      </div>
      {!error && (loading || !baseReady) && (
        <div className="map-status" role="status">
          <LoaderCircle size={16} className="spin" aria-hidden="true" />
          {previousYear !== null
            ? `正在载入${compactYear(territoryYear)}年，疆域仍为${compactYear(previousYear)}年`
            : neutral || !baseReady
              ? '正在载入地理底图…'
              : '正在展开这一年的山河…'}
        </div>
      )}
      {error && (
        <MapError
          message={`${compactYear(territoryYear)}年疆域暂未载入。${tracking ? '仍可查看路线和出处。' : journey ? '仍可查看行迹记录和出处。' : '仍可查阅事件与人物。'}`}
          retry={() => setReload((v) => v + 1)}
        />
      )}
      {referenceLoading && (
        <div className="reference-status" role="status">
          正在加载参考年份…
        </div>
      )}
      {referenceError && (
        <div className="reference-status error" role="alert">
          参考地图加载失败{' '}
          <button onClick={() => setReferenceReload((value) => value + 1)}>重试</button>
        </div>
      )}
      {eventGroup && (
        <div
          ref={eventPopup}
          className="map-event-popup"
          role="dialog"
          aria-label={props.trail ? '此处的人物行迹' : '此处的历史事件'}
        >
          <button className="popup-close" aria-label="关闭地点事件" onClick={closeEventGroup}>
            ×
          </button>
          <span className="eyebrow">
            此处附近 · {eventGroup.events.length} {props.trail ? '条行迹记录' : '个事件'}
          </span>
          <h3>附近的历史节点</h3>
          {eventGroup.events.map((event) => (
            <button
              className="map-event-choice"
              key={event.id}
              onClick={() => {
                setEventGroup(null)
                if (props.trail) props.onJourneyNode(event.id)
                else props.onSelect({ type: 'event', id: event.id })
              }}
            >
              <span>{formatEventDate(event)}</span>
              <strong>{event.title}</strong>
              <small>
                {props.trail
                  ? `${props.trail.nodes.find((node) => node.id === event.id)?.kind} · ${event.location}`
                  : eventDateRelation(event, props.year)}
              </small>
            </button>
          ))}
        </div>
      )}
      {city && (
        <div className="city-popup">
          <button className="popup-close" aria-label="关闭地名介绍" onClick={() => setCity(null)}>
            ×
          </button>
          <span className="eyebrow">古今地名</span>
          <h3>{modernMapPlaceLabel(city.id, city.name, props.year)}</h3>
          <p>{city.modern}</p>
          <button
            className="city-archive-link"
            onClick={() => {
              const place = placeForCity(city.id)
              if (place) current.current.onSelect({ type: 'place', id: place.id })
              setCity(null)
            }}
          >
            阅读此地历代记录
          </button>
          <small>坐标为城市区域参照，非古城边界。</small>
        </div>
      )}
    </div>
  )
}
