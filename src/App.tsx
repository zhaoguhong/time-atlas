import QuestionTrail from './components/QuestionTrail'
import { initialDirectoryPreferences, seriesFromPath } from './lib/topic-directory'
import { seriesPath, topicSeries } from './data/topic-highlights'
import { rememberTrackStop } from './lib/track-progress'
import { visibleLocationNote } from './lib/editorial-notes'
import ReadingBackup from './components/ReadingBackup'
import ReadingHint from './components/ReadingHint'
import { mergeReading } from './lib/reading-backup'
import GlobalSearch, { createSearchQuery } from './components/GlobalSearch'
import type { GlobalSearchResult } from './lib/global-search'
import { useSearchShortcut } from './hooks/use-search-shortcut'
import { kangxiViews } from './data/qing-rulers'
import {
  journeyEraLabel,
  personEra,
  personEraStops,
  personEraUrl,
  type PersonEraView,
} from './lib/person-era'
import { breadcrumbData } from './lib/seo'
import { mapUrl } from './lib/map-url'
import { useRecordPosition } from './hooks/use-record-position'
import ReadingLink from './components/ReadingLink'
import { placeReading } from './data/place-reading'
import {
  dynastyUrl,
  placeUrl,
  eventUrl,
  personUrl,
  recordFromPath,
  recordUrl,
} from './lib/record-url'
import {
  type ArticleTarget,
  articleUrl,
  articleIdFromPath,
  articleIdFromLegacyHash,
  topicDirectoryUrl,
  siteBase,
} from './lib/article-url'
import { isStory, storyUrl } from './data/topic-stories'
import { readingContextHash, saveReadingContext } from './lib/reading-context'
import { matchesEventCategory, type EventCategoryFilter } from './lib/event-categories'
import { eventsAtYear } from './lib/current-events'
import { formatEventDate, eventDateRelation, eventObservationYear } from './lib/history'
import Sources, { RoleSources } from './components/Sources'
import EventSources from './components/EventSources'
import TopicChapterText from './components/TopicChapterText'
import EventTopicPaths from './components/EventTopicPaths'
import TrackReadingLinks from './components/TrackReadingLinks'
import type { TrackMapView } from './components/TrackWorkspace'
import { linksFromTrack, linksToTracks } from './lib/track-links'
import { indexTopicPaths } from './lib/topic-paths'
import {
  Fragment,
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  ChevronRight,
  Compass,
  ExternalLink,
  Flag,
  Info,
  Layers,
  MapPin,
  Share2,
  Sparkles,
  Route,
  Users,
  X,
  BookOpen,
  Globe2,
  PanelRightClose,
  Pin,
  MoreHorizontal,
  PanelTopClose,
  PanelTopOpen,
  Sun,
  Moon,
} from 'lucide-react'
import {
  eventRegion,
  historyRegions,
  pillarMatches,
  pillarWindow,
  eventsForPerson,
  relatedReading,
  type PillarSide,
} from './lib/time-pillar'
import {
  worldPeriodAt,
  worldPeriodEvents,
  worldPeriods,
  worldRegionBounds,
} from './lib/world-history'
import {
  dynasties,
  dynastyById,
  dynastyForMap,
  worldPolities,
  worldPolityById,
  worldPolityForMap,
} from './data/polity-catalog'
import { Layers3, Map as MapIcon } from 'lucide-react'
const emptyTrackEvents: HistoryEvent[] = []
const TimePillar = lazy(() => import('./components/TimePillar'))
import type { HistoryTrackLayer } from './hooks/use-history-track'
const TrackWorkspace = lazy(() => import('./components/TrackWorkspace'))
const TrackDirectory = lazy(() => import('./components/TrackDirectory'))
import type { Camera } from './components/HistoryMap'
const HistoryMap = lazy(() => import('./components/HistoryMap'))
import Timeline from './components/Timeline'
import MobileSheetHandle from './components/MobileSheetHandle'
import DisplayControls from './components/DisplayControls'
import EventNarrative from './components/EventNarrative'
import { useReadingResize } from './hooks/use-reading-resize'
import GitHubIcon from './components/GitHubIcon'
import JourneyPanel from './components/JourneyPanel'
import DynastyPanel, { DynastyIntroduction } from './components/DynastyPanel'
import ReadingText from './components/ReadingText'
import PersonPair from './components/PersonPair'
import PersonFurtherReading from './components/PersonFurtherReading'
import WorkspaceTopicPanel from './components/WorkspaceTopicPanel'
import AtlasNavigation, { DirectoryMenuLink } from './components/AtlasNavigation'
import type { TopicAction } from './lib/topic-action'
import TopicDirectory from './components/TopicDirectory'
import PlaceDirectory from './components/PlaceDirectory'
import PlacePanel from './components/PlacePanel'
import ComparisonPanel from './components/ComparisonPanel'
import ExplorationFilters from './components/ExplorationFilters'
import { useMapLayers } from './hooks/use-map-layers'
import PagedEventList from './components/PagedEventList'
import {
  places,
  placeById,
  eventAtPlace,
  filterExploration,
  emptyExploration,
  insideBounds,
} from './lib/exploration'
import { parseViewParams, useNavigationHistory, type NavigationView } from './lib/navigation'
import { readingSelectionKey, topicStepFromHash } from './lib/reading-progress'
import { addRecent } from './lib/reading-storage'
import { readingEntries, type ReadingEntry } from './lib/reading-destination'
import { useReadingLibrary } from './hooks/use-reading-library'
import { useReadingCatalog } from './data/catalog-context'
import type { ReadingCatalog } from './data/expand-catalog'
import { periods } from './data/periods'
import { combinedReligionSteps } from './data/article-groups'
import { legacyTourSteps as tours } from './data/article-runtime'
import {
  readingArticles,
  articleById,
  articleGuides,
  articleTourCatalog,
  canonicalArticleId,
} from './data/article-runtime'
import {
  consolidateArticleProgress,
  consolidateBookmarks,
  toggleArticleEventRead,
} from './lib/article-migration'
import { profiles, periodCourses } from './data/learning'
import { journeyByPerson } from './data/journeys'
import {
  TOPIC_CHAPTER_DURATION_MS,
  YEAR_DURATION_MS,
  EVENT_YEAR_DURATION_MS,
  eventPlaybackYears,
} from './lib/playback'
import {
  activeJourneyNode,
  journeyEvents,
  journeyEraEvents,
  matchesPerson,
  personFocusYear,
  visibleJourneyNodes,
} from './lib/journeys'
import type {
  EventScope,
  HistoryEvent,
  PanelMode,
  PolityProperties,
  Selection,
  JourneyView,
  MapBounds,
  ExplorationFilter,
} from './types'
import {
  clampYear,
  clampPillarYear,
  PILLAR_MAX_YEAR,
  compactYear,
  eventsInPeriod,
  formatYear,
  fromOrdinal,
  lifeDates,
  formatSourceRange,
  referenceDescription,
  type ReferenceCoverage,
  MAX_YEAR,
  TERRITORY_MAX_YEAR,
  MIN_YEAR,
  modernReadingPeriod,
  eventsInScope,
  parseHash,
  periodAt,
  readPreferences,
  defaultPreferences,
  toOrdinal,
  writePreferences,
} from './lib/history'
import { useReadingRecord } from './hooks/use-reading-record'
import ReadingStatus from './components/ReadingStatus'
import CanvasBoundary from './components/CanvasBoundary'
import { readScopePreferences, writeScopePreference } from './lib/scope-preferences'
import { useColorMode } from './lib/color-mode'

type MapFocus = Parameters<typeof HistoryMap>[0]['focus']
type TourState = { id: string; step: number } | null

function reloadCanvas() {
  try {
    window.history.replaceState({ ...window.history.state, retryAtlasCanvas: true }, '')
  } finally {
    window.location.reload()
  }
}
const allTours = [...articleTourCatalog, ...periodCourses]
const topicPathsByEvent = indexTopicPaths(articleGuides)
const projectRepositoryUrl = 'https://github.com/zhaoguhong/time-atlas'
const categoryColors: Record<string, string> = {
  战争: '#a76f58',
  政治: '#4e796d',
  文化: '#7b809d',
  交流: '#9f8a55',
  社会: '#8b9a67',
}

const trackDirectoryUrl = siteBase + 'tracks/'
const trackReturnKey = 'time-atlas:journey-directory-return'

function isTrackDirectoryHref(href: unknown): href is string {
  return (
    typeof href === 'string' &&
    (href === trackDirectoryUrl || href.startsWith(trackDirectoryUrl + '?'))
  )
}

function initialTrackDirectory() {
  const href = history.state?.trackDirectory
  if (isTrackDirectoryHref(href))
    return { href, scroll: Number(history.state?.trackDirectoryScroll) || 0 }
  // The browser can restore the current address while dropping its native state.
  const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming
  const personId = new URLSearchParams(location.hash.slice(1)).get('journey')
  if (navigation?.type === 'reload' && personId) {
    try {
      const saved = JSON.parse(sessionStorage.getItem(trackReturnKey) ?? 'null')
      if (saved?.personId === personId && isTrackDirectoryHref(saved.href))
        return { href: saved.href, scroll: Number(saved.scroll) || 0 }
    } catch {
      // Native history remains usable when storage is unavailable.
    }
  }
  return { href: trackDirectoryUrl, scroll: 0 }
}

function cacheJourneyDirectory(
  personId: string,
  directory: ReturnType<typeof initialTrackDirectory>,
) {
  try {
    sessionStorage.setItem(trackReturnKey, JSON.stringify({ personId, ...directory }))
  } catch {
    // The return link also uses native history.
  }
}

/** null is the regular atlas, the empty slug is the track directory. */
function trackPageFromPath(path = location.pathname) {
  if (path === trackDirectoryUrl.slice(0, -1)) return ''
  if (!path.startsWith(trackDirectoryUrl)) return null
  const slug = path
    .slice(trackDirectoryUrl.length)
    .replace(/(?:^|\/)index\.html$/, '')
    .replace(/\/$/, '')
  return /^[a-z0-9-]*$/.test(slug) ? slug : null
}

function initialState({ personById, eventById, events }: ReadingCatalog) {
  const contextHash = readingContextHash()
  const preferences = { ...readPreferences() },
    hash = parseHash(contextHash)
  const view = parseViewParams(contextHash)
  const lifePerson = view.visualization === 'pillar' ? personById.get(view.lifeId ?? '') : undefined
  const era = lifePerson && personEra(lifePerson, journeyByPerson.get(lifePerson.id))
  if (era && !new URLSearchParams(contextHash.slice(1)).has('span')) view.pillarSpan = era.span
  if (window.location.pathname === topicDirectoryUrl || seriesFromPath(window.location.pathname))
    view.mode = 'tours'
  let selection: Selection | null = recordFromPath(window.location.pathname)
  const entry = window.history.state?.timeAtlas
  const saved: NavigationView | undefined = entry?.version === 1 ? entry.view : undefined
  const recordView =
    selection && saved?.selection?.type === selection.type && saved.selection.id === selection.id
      ? saved
      : undefined
  if (!selection) {
    if (hash.event && eventById.has(hash.event)) selection = { type: 'event', id: hash.event }
    else if (hash.person && personById.has(hash.person))
      selection = { type: 'person', id: hash.person }
    else if (hash.dynasty && (dynastyById.has(hash.dynasty) || worldPolityById.has(hash.dynasty)))
      selection = { type: 'dynasty', id: hash.dynasty }
    else if (view.place && placeById.has(view.place)) selection = { type: 'place', id: view.place }
    else if (view.polity) selection = { type: 'polity', id: view.polity }
  }
  const freshHome = window.location.pathname === siteBase && !contextHash
  if (freshHome) {
    preferences.year = defaultPreferences.year
    preferences.scope = defaultPreferences.scope
  }
  let year =
    hash.year ??
    era?.year ??
    (selection?.type === 'event' ? eventById.get(selection.id)!.year : preferences.year)
  if (selection?.type === 'dynasty' && hash.year === undefined) {
    const dynasty = dynastyById.get(selection.id) ?? worldPolityById.get(selection.id)!
    year = fromOrdinal(Math.round((toOrdinal(dynasty.from) + toOrdinal(dynasty.to)) / 2))
  }
  if (!view.mode && selection?.type === 'dynasty') view.mode = 'dynasties'
  if (!view.mode && selection?.type === 'place') view.mode = 'places'
  const journey =
    hash.person && hash.journey === hash.person ? journeyByPerson.get(hash.person) : undefined
  const journeyLayer = new URLSearchParams(contextHash.slice(1)).get('journeyLayer')
  const journeyLayerYear = Number(journeyLayer)
  const legacyLayer = journey?.nodes.some(
    (node) =>
      node.year === journeyLayerYear && node.year <= TERRITORY_MAX_YEAR && !node.dateApproximate,
  )
  const trailTerritory = journeyLayer === 'year' || !!legacyLayer
  if (journey) {
    const requested = journey.nodes.find((node) => node.id === hash.point)
    year =
      legacyLayer && !requested
        ? journeyLayerYear
        : (hash.year ?? requested?.year ?? journey.nodes[0].year)
    year = Math.min(journey.nodes.at(-1)!.year, Math.max(journey.nodes[0].year, year))
  } else if (selection?.type === 'person' && hash.year === undefined) {
    const id = selection.id
    year = personFocusYear(
      personById.get(id)!,
      year,
      journeyByPerson.get(id),
      view.visualization === 'pillar' ? PILLAR_MAX_YEAR : MAX_YEAR,
      eventsForPerson(events, id),
    )
  }
  // A retired topic's introduction has no event index. Resolve it before its
  // legacy event guide can clamp step -1 to the first event.
  const legacyIntro =
    window.location.pathname === siteBase ? articleIdFromLegacyHash(contextHash) : null
  const articleId = articleIdFromPath(window.location.pathname) ?? legacyIntro ?? null
  const priorReligionEvent =
    hash.tour === 'reformation'
      ? (hash.event ??
        (hash.step !== undefined && hash.step >= 0 ? combinedReligionSteps[hash.step] : undefined))
      : undefined
  const requestedGuide =
    priorReligionEvent &&
    allTours
      .find((item) => item.id === 'buddhist-texts-and-networks')
      ?.steps.includes(priorReligionEvent)
      ? 'buddhist-texts-and-networks'
      : hash.tour
  const topic = articleId ? undefined : allTours.find((item) => item.id === requestedGuide)
  const legacyTopic = hash.event ? undefined : tours.find((item) => item.id === hash.tour)
  const legacyEvent =
    hash.step !== undefined && hash.step >= 0
      ? (priorReligionEvent ?? legacyTopic?.steps[hash.step])
      : undefined
  const linkedStep =
    topic && hash.step !== -1
      ? legacyEvent
        ? topic.steps.indexOf(legacyEvent)
        : topicStepFromHash(topic, contextHash)
      : undefined
  const step = topic
    ? Math.max(
        topic.hasChapters ? -1 : 0,
        Math.min(topic.steps.length - 1, linkedStep ?? hash.step ?? -1),
      )
    : -1
  if (articleId) {
    selection = null
    year = hash.year ?? preferences.year
  }
  if (topic) {
    selection = step < 0 ? null : { type: 'event', id: topic.steps[step] }
    year = eventById.get(topic.steps[Math.max(0, step)])!.year
  }
  return {
    preferences,
    contextHash,
    freshHome,
    recordView,
    sidebarView:
      window.location.pathname === siteBase &&
      !selection &&
      !articleId &&
      !topic &&
      (!view.mode || view.mode === 'events') &&
      saved?.visualization === view.visualization &&
      saved.mode === 'events' &&
      !saved.selection &&
      saved.year === year
        ? saved
        : undefined,
    lifeId: era ? view.lifeId : null,
    view,
    year: view.visualization === 'pillar' ? clampPillarYear(year) : clampYear(year),
    selection,
    scope:
      hash.scope ??
      (freshHome
        ? defaultPreferences.scope
        : readScopePreferences(preferences.scope)[view.visualization]),
    compare: hash.compare ?? null,
    trail:
      !topic && hash.person && hash.journey === hash.person && journeyByPerson.has(hash.person)
        ? hash.person
        : null,
    point: hash.point ?? null,
    trailOverview:
      !!journey &&
      !hash.point &&
      (new URLSearchParams(contextHash.slice(1)).get('overview') === '1' ||
        hash.year === undefined),
    future: new URLSearchParams(contextHash.slice(1)).get('future') !== '0',
    trailTerritory,
    articleId,
    tour: topic ? { id: topic.id, step } : null,
  }
}
function readCamera(): Camera | null {
  const params = new URLSearchParams(readingContextHash().slice(1))
  if (!['lng', 'lat', 'zoom'].every((key) => params.has(key))) return null
  const lng = Number(params.get('lng')),
    lat = Number(params.get('lat')),
    zoom = Number(params.get('zoom'))
  return Number.isFinite(lng) &&
    Number.isFinite(lat) &&
    Number.isFinite(zoom) &&
    Math.abs(lng) <= 180 &&
    Math.abs(lat) <= 80 &&
    zoom >= -1 &&
    zoom <= 8
    ? { lng, lat, zoom }
    : null
}

function Avatar({ id, size = 'normal' }: { id: string; size?: 'normal' | 'large' }) {
  const person = useReadingCatalog().personById.get(id)
  if (!person) return null
  return (
    <span
      className={`avatar ${size}`}
      style={{ '--avatar-color': person.color } as React.CSSProperties}
    >
      {person.name.slice(0, 1)}
      <span className="avatar-stroke" />
    </span>
  )
}

function journeyKey(
  person: string | null | undefined,
  overview: boolean | undefined,
  year: number,
  point?: string | null,
) {
  const journey = person && journeyByPerson.get(person)
  if (!journey) return null
  const active = overview ? null : (activeJourneyNode(journey.nodes, year, point)?.id ?? null)
  return `${person}:${active}`
}

export default function App({ topicAction }: { topicAction?: TopicAction }) {
  const [colorMode, toggleColorMode] = useColorMode()
  const catalog = useReadingCatalog()
  const { events, people, eventById, personById } = catalog
  const [trackPage, setTrackPage] = useState(() => trackPageFromPath())
  const [trackEntry, setTrackEntry] = useState(0)
  const tracksActive = trackPage !== null
  const [trackView, setTrackView] = useState<TrackMapView | null>(null)
  const trackMap = trackView?.id === trackPage ? trackView : null
  const leavingTracks = useRef(false)
  function showAtlas() {
    leavingTracks.current = true
    setTrackPage(null)
  }
  const [directoryOnLoad] = useState(initialTrackDirectory)
  const trackDirectory = useRef(directoryOnLoad)
  const trackContext = useRef<{ year?: number; coordinates?: [number, number] }>({})
  const [initial] = useState(() => initialState(catalog))
  const [canvasEnabled, setCanvasEnabled] = useState(
    document.documentElement.dataset.atlasLaunch === 'map' ||
      (initial.recordView?.canvasEnabled ?? (!initial.articleId && initial.view.mode !== 'tours')),
  )
  const [topicEntrySelected, setTopicEntrySelected] = useState(true)
  const [year, setYear] = useState(initial.year)
  const [visualization, setVisualization] = useState<'map' | 'pillar'>(initial.view.visualization)
  const [pillarSide, setPillarSide] = useState<PillarSide>(initial.view.pillarSide)
  const [pillarRegion, setPillarRegion] = useState(initial.view.pillarRegion)
  const [lifeId, setLifeId] = useState(initial.lifeId)
  const [lifeStop, setLifeStop] = useState(initial.view.lifeStop)
  const lifePerson = personById.get(lifeId ?? '')
  const [lifeView, setLifeView] = useState<PersonEraView>(initial.view.lifeView)
  const lifeOnly = !!lifePerson && lifeView !== 'era'
  const era = useMemo(
    () => lifePerson && personEra(lifePerson, journeyByPerson.get(lifePerson.id)),
    [lifePerson],
  )
  const lifeStops = useMemo(
    () =>
      lifePerson && era
        ? personEraStops(lifePerson, era, journeyByPerson.get(lifePerson.id), events)
        : [],
    [lifePerson, era],
  )
  const lifeEvents = useMemo(
    () =>
      new Set(
        lifeStops.filter((stop) => stop.group === '关联史事').map((stop) => stop.key.slice(6)),
      ),
    [lifeStops],
  )
  const [pillarSpan, setPillarSpan] = useState(initial.view.pillarSpan)
  const [selection, setSelection] = useState<Selection | null>(initial.selection)
  const [mode, setMode] = useState<PanelMode>(
    initial.articleId
      ? 'tours'
      : (initial.view.mode ??
          (initial.tour ? 'tours' : initial.selection?.type === 'person' ? 'people' : 'events')),
  )
  const [mobileView, setMobileView] = useState<'split' | 'map' | 'reading'>(
    document.documentElement.dataset.atlasLaunch === 'map' || initial.trail || trackPage
      ? 'split'
      : (initial.recordView?.mobileView ??
          (initial.sidebarView?.sidebarFirstEvent ? initial.sidebarView.mobileView : undefined) ??
          (initial.articleId ||
          !!recordFromPath(window.location.pathname) ||
          (initial.view.mode === 'places' &&
            !initial.selection &&
            initial.view.visualization === 'map') ||
          initial.tour?.step === -1 ||
          initial.view.mode === 'tours'
            ? 'reading'
            : 'map')),
  )
  const [category, setCategory] = useState<EventCategoryFilter>(initial.view.category)
  const [scope, setScope] = useState<EventScope>(initial.scope)
  const [exploration, setExploration] = useState<ExplorationFilter>(initial.view.exploration)
  const [explorationOpen, setExplorationOpen] = useState(false)
  const [mapBounds, setMapBounds] = useState<MapBounds | null>(null)
  const [playbackMode, setPlaybackMode] = useState<'years' | 'events'>(
    initial.view.visualization === 'pillar' &&
      !new URLSearchParams(initial.contextHash.slice(1)).has('play')
      ? 'events'
      : initial.view.playbackMode,
  )
  const [placeQuery, setPlaceQuery] = useState('')
  const [archiveFilters, setArchiveFilters] = useState(initial.view.archiveFilters)
  const { progress, updateProgress, bookmarks, updateBookmarks, toggleSaved } =
    useReadingLibrary(allTours)
  const [moreOpen, setMoreOpen] = useState(false)
  const [timelinePreference, setTimelinePreference] = useState(initial.preferences.compactTimeline)
  const [timelineLayout] = useState(() =>
    window.matchMedia('(max-width: 700px), (max-width: 1000px) and (max-height: 540px)'),
  )
  const [smallLayout, setSmallLayout] = useState(timelineLayout.matches)
  useEffect(() => {
    const resize = () => setSmallLayout(timelineLayout.matches)
    timelineLayout.addEventListener('change', resize)
    resize()
    return () => timelineLayout.removeEventListener('change', resize)
  }, [timelineLayout])
  const compactTimeline = timelinePreference ?? smallLayout
  const [focusMode, setFocusMode] = useState(false)
  const focusEnterRef = useRef<HTMLButtonElement>(null)
  const focusExitRef = useRef<HTMLButtonElement>(null)
  const moreButtonRef = useRef<HTMLButtonElement>(null)
  const wasFocused = useRef(false)
  const [compareYear, setCompareYear] = useState<number | null>(initial.compare)
  const [compareDraft, setCompareDraft] = useState(String(initial.compare ?? 220))
  const [compareError, setCompareError] = useState('')
  const [referenceLayer, setReferenceLayer] = useState<{
    year: number
    coverage: ReferenceCoverage
  } | null>(null)
  const onReferenceCoverage = useCallback((year: number, coverage: ReferenceCoverage) => {
    setReferenceLayer((last) =>
      last?.year === year && last.coverage === coverage ? last : { year, coverage },
    )
  }, [])
  const [trailPerson, setTrailPerson] = useState<string | null>(initial.trail)
  const [trailPoint, setTrailPoint] = useState<string | null>(initial.point)
  const [trailOverview, setTrailOverview] = useState(initial.trailOverview)
  const [trailTerritory, setTrailTerritory] = useState(initial.trailTerritory)
  const [showFutureJourney, setShowFutureJourney] = useState(initial.future)
  const [journeyResetToken, setJourneyResetToken] = useState(0)
  const [peopleRange, setPeopleRange] = useState<'period' | 'all'>('period')
  const [peopleQuery, setPeopleQuery] = useState('')
  const [peopleDepth, setPeopleDepth] = useState<'all' | 'reading' | 'journey'>('all')
  const [peopleLimit, setPeopleLimit] = useState(80)
  const [sidebarFirstEvent, setSidebarFirstEvent] = useState(initial.sidebarView?.sidebarFirstEvent)
  const [dynastyRange, setDynastyRange] = useState<'period' | 'all'>('period')
  const [searchQuery] = useState(createSearchQuery)
  const [searchOpen, setSearchOpen] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [mapLoadState, setMapLoadState] = useState<'loading' | 'ready' | 'error'>('loading')
  const [readerCollapsed, setReaderCollapsed] = useState(false)
  const [followYear, setFollowYear] = useState(true)
  const [playbackReading, setPlaybackReading] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [showCities, setShowCities] = useState(initial.view.cities ?? initial.preferences.cities)
  const [showEvents, setShowEvents] = useState(
    initial.view.events ?? (initial.tour ? true : initial.preferences.events),
  )
  const [polities, setPolities] = useState<PolityProperties[]>([])
  const individualLayerNames = useMemo(
    () => new Set(polities.filter((item) => !item.name.startsWith('(')).map((item) => item.nameZh)),
    [polities],
  )
  const layerCaption = (item: PolityProperties) =>
    item.name.startsWith('(') && individualLayerNames.has(item.nameZh)
      ? `${item.nameZh}（组合图层）`
      : item.nameZh
  const [hiddenPolities, setHiddenPolities] = useState<string[]>(initial.view.hidden)
  const [focus, setFocus] = useState<MapFocus>(() =>
    initial.selection?.type === 'event' && !readCamera()
      ? { coordinates: eventById.get(initial.selection.id)!.coordinates, token: Date.now() }
      : initial.selection?.type === 'place' && !readCamera()
        ? {
            coordinates: placeById.get(initial.selection.id)!.coordinates,
            zoom: 5,
            token: Date.now(),
          }
        : initial.selection?.type === 'dynasty' &&
            worldPolityById.has(initial.selection.id) &&
            !readCamera()
          ? {
              bounds: worldRegionBounds[worldPolityById.get(initial.selection.id)!.region],
              token: Date.now(),
            }
          : null,
  )
  const [camera, setCamera] = useState<Camera | null>(readCamera)
  const [settledTopicFocus, setSettledTopicFocus] = useState<MapFocus>(null)
  const [initialCamera] = useState(readCamera)
  const previousJourneyNode = useRef<string | null>(
    initialCamera
      ? journeyKey(initial.trail, initial.trailOverview, initial.year, initial.point)
      : null,
  )
  const { layersOpen, setLayersOpen, mapToolsRef, layersPopoverRef } = useMapLayers(
    mobileView,
    focusMode,
    readerCollapsed,
  )
  const comparisonControlsRef = useRef<HTMLDivElement>(null)
  const [tourState, setTourState] = useState<TourState>(initial.tour)
  const [articleTarget, setArticleTarget] = useState<{ target: ArticleTarget } | undefined>(() => {
    const match = /^#topic-paragraph-(\d+)$/.exec(location.hash)
    return match ? { target: Number(match[1]) } : undefined
  })
  const [articleId, setArticleId] = useState<string | null>(initial.articleId)
  const [directoryPreferences, setDirectoryPreferences] = useState(initialDirectoryPreferences)
  const activeSeries = topicSeries.find((s) => s.name === directoryPreferences.series)
  const directoryPath = activeSeries ? siteBase + seriesPath(activeSeries) : topicDirectoryUrl
  const silkRoadGuide = tourState?.id === 'silk-road'
  const showRoutes = silkRoadGuide && year >= -138 && year <= 1600
  const [toast, setToast] = useState('')
  const [dialog, setDialog] = useState<'sources' | 'share' | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const searchRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const [trackPanel, setTrackPanel] = useState<HTMLDivElement | null>(null)
  const bindReadingPanel = useCallback((node: HTMLDivElement | null) => {
    panelRef.current = node
    setTrackPanel(node)
  }, [])
  const pendingParticipant = useRef<{ event: string; person: string; top: number } | null>(null)
  const pendingScroll = useRef<number | null>(
    initial.recordView?.scrollTop ?? initial.sidebarView?.scrollTop ?? null,
  )
  const pendingTopicLink = useRef<string | undefined>(undefined)
  const changeMobileView = useCallback((view: 'map' | 'split' | 'reading') => {
    setMobileView(view)
    if (view === 'reading') setPlaying(false)
  }, [])
  const tour = allTours.find((item) => item.id === tourState?.id)
  // An in-flight chapter transition still reports the preceding camera. Back
  // should fit the new chapter until the map has actually reached its target.
  const navigationCamera =
    canvasEnabled &&
    visualization === 'map' &&
    tour?.hasChapters &&
    focus &&
    'bounds' in focus &&
    settledTopicFocus !== focus
      ? null
      : camera
  const view: Omit<NavigationView, 'query'> = {
    trackPage,
    canvasEnabled,
    visualization,
    pillarSide,
    pillarRegion,
    pillarSpan,
    lifeId,
    lifeView,
    lifeStop,
    selection,
    mode,
    year,
    scope,
    category,
    exploration,
    explorationOpen,
    camera: navigationCamera,
    compareYear,
    tourState,
    articleId,
    topicEntrySelected,
    directory: mode === 'tours' && !articleId && !tourState ? directoryPreferences : undefined,
    trailPerson,
    trailPoint,
    trailOverview,
    trailTerritory,
    showFutureJourney,
    showCities,
    showEvents,
    hiddenPolities,
    mobileView,
    peopleRange,
    peopleQuery,
    peopleDepth,
    peopleLimit,
    sidebarFirstEvent,
    dynastyRange,
    playbackMode,
    archiveFilters,
  }
  const navigation = useNavigationHistory(
    view,
    panelRef,
    (previous) => {
      leavingTracks.current = false
      const restoredTrack = trackPageFromPath()
      setTrackPage(restoredTrack)
      if (restoredTrack !== null) {
        setMobileView('split')
        setReaderCollapsed(false)
        return
      }
      setCanvasEnabled(previous.canvasEnabled ?? (!previous.articleId && previous.mode !== 'tours'))
      pendingScroll.current = previous.scrollTop ?? 0
      pendingTopicLink.current = previous.topicLink
      if (previous.directory) setDirectoryPreferences(previous.directory)
      setSelection(previous.selection)
      setMode(previous.mode)
      setYear(
        previous.visualization === 'pillar'
          ? clampPillarYear(previous.year)
          : clampYear(previous.year),
      )
      setVisualization(previous.visualization ?? 'map')
      setPillarSide(previous.pillarSide ?? 'compare')
      setPillarRegion(previous.pillarRegion ?? 'all')
      setLifeId(previous.lifeId ?? null)
      setLifeView(previous.lifeView ?? (previous.lifeOnly ? 'person' : 'era'))
      setLifeStop(previous.lifeStop ?? '')
      setPillarSpan(previous.pillarSpan ?? 600)
      setScope(previous.scope)
      setCategory(previous.category)
      setExploration(previous.exploration)
      setExplorationOpen(previous.explorationOpen ?? false)
      setCamera(previous.camera)
      setCompareYear(previous.compareYear)
      setCompareDraft(String(previous.compareYear ?? 220))
      const restoredArticle =
        previous.articleId ??
        (previous.tourState?.step === -1 && articleById.has(previous.tourState.id)
          ? previous.tourState.id
          : null)
      setTourState(restoredArticle ? null : previous.tourState)
      setArticleTarget(undefined)
      setArticleId(restoredArticle)
      setTopicEntrySelected(
        previous.topicEntrySelected ?? (previous.mode === 'tours' || !!previous.tourState),
      )
      // A restored camera belongs to this station. Do not refocus the marker after Back.
      if (previous.camera && previous.trailPerson) {
        previousJourneyNode.current = journeyKey(
          previous.trailPerson,
          previous.trailOverview,
          previous.year,
          previous.trailPoint,
        )
      }
      setTrailPerson(previous.trailPerson)
      setTrailPoint(previous.trailPoint)
      setTrailOverview(!!previous.trailOverview)
      setTrailTerritory(!!previous.trailTerritory)
      setShowFutureJourney(previous.showFutureJourney)
      setShowCities(previous.showCities)
      setShowEvents(previous.showEvents)
      setHiddenPolities(previous.hiddenPolities)
      setMobileView(previous.mobileView)
      setPeopleRange(previous.peopleRange)
      setPeopleQuery(previous.peopleQuery)
      setPeopleDepth(previous.peopleDepth)
      setPeopleLimit(previous.peopleLimit)
      setSidebarFirstEvent(previous.sidebarFirstEvent)
      setDynastyRange(previous.dynastyRange)
      searchQuery.set(previous.query ?? '')
      setPlaybackMode(previous.playbackMode)
      setArchiveFilters(previous.archiveFilters ?? { query: '', period: 'all', allChanges: false })
      setPlaying(false)
      setPlaybackReading(false)
      setReaderCollapsed(false)
      setSearchOpen(false)
      if (previous.camera) setFocus({ camera: previous.camera, token: Date.now() })
      else if (!restoredArticle && previous.tourState && previous.visualization === 'map') {
        const guide = allTours.find((item) => item.id === previous.tourState?.id)
        if (guide?.hasChapters) fitTopicMap(previous.tourState.step, guide)
      }
    },
    searchQuery.get,
    !tracksActive,
  )
  const rememberView = navigation.remember
  const yearRef = useRef(year)
  yearRef.current = year
  const readingArticle = articleId ? articleById.get(articleId) : undefined
  const topicReading =
    topicEntrySelected && (!!readingArticle || (!selection && !tour && mode === 'tours'))
  const referenceCoverage =
    visualization !== 'map' || topicReading || !canvasEnabled
      ? 'inactive'
      : referenceLayer?.year === compareYear
        ? referenceLayer.coverage
        : 'loading'
  const referenceNote =
    compareYear === null ? '' : referenceDescription(compareYear, referenceCoverage)
  const period = periodAt(year)
  const periodCourse = periodCourses.find((course) => course.id === `period-${period.id}`)
  // Side and world-region choices belong to the pillar. Map browsing always
  // includes both China and the rest of the world, even after a shared link.
  const historySide = visualization === 'pillar' ? pillarSide : 'compare'
  const historyRegion = visualization === 'pillar' ? pillarRegion : 'all'
  const worldBrowsing = historySide === 'world' && !tour && !trailPerson
  const historyDynasties = useMemo(
    () => [
      ...(historySide === 'world' ? [] : dynasties),
      ...(historySide === 'china'
        ? []
        : worldPolities.filter(
            (polity) => historyRegion === 'all' || polity.region === historyRegion,
          )),
    ],
    [historySide, historyRegion],
  )
  const worldPeriod = worldPeriodAt(year)
  const periodEvents = useMemo(() => eventsInPeriod(events, period.from), [period.from])
  const profile = profiles[period.id] ?? {
    question: '怎样沿着事件、人物与思想阅读20世纪？',
    context:
      '使用类别、地区与时间筛选比较已收录的现代历史记录，并在每条记录中核对日期、背景与来源。',
    focusReason: '这一分段用于组织现代事件阅读，不代表各地共同的政治分期。',
    chronologyNote: `时空柱和事件阅读延伸至${PILLAR_MAX_YEAR}年，地图浏览至${MAX_YEAR}年。`,
    polities: [] as string[],
    people: [] as string[],
    steps: periodEvents.map((event) => event.id),
  }
  const allCategoryEvents = useMemo(
    () =>
      lifePerson && lifeOnly && visualization === 'pillar'
        ? events.filter((event) => lifeEvents.has(event.id))
        : filterExploration(events, { ...exploration, range: null }).filter(
            (event) =>
              (visualization === 'pillar' || event.year <= MAX_YEAR) &&
              matchesEventCategory(event, category) &&
              pillarMatches(event, historySide, historyRegion),
          ),
    [
      exploration.place,
      exploration.bounds,
      category,
      historySide,
      historyRegion,
      visualization,
      lifePerson,
      lifeOnly,
      lifeEvents,
    ],
  )
  const explorationEvents = useMemo(
    () =>
      filterExploration(allCategoryEvents, { place: '', bounds: null, range: exploration.range }),
    [allCategoryEvents, exploration.range],
  )
  const filteredEvents = useMemo(() => {
    if (exploration.range) return explorationEvents
    if (visualization === 'pillar' && scope === 'period') {
      const window = pillarWindow(year, pillarSpan)
      return explorationEvents.filter(
        (event) =>
          toOrdinal(event.year) <= window.top &&
          toOrdinal(event.endYear ?? event.year) >= window.bottom,
      )
    }
    if (worldBrowsing && scope === 'period') return worldPeriodEvents(explorationEvents, year)
    return eventsInScope(explorationEvents, year, scope)
  }, [year, exploration, explorationEvents, scope, visualization, pillarSpan, worldBrowsing])
  const currentYearEvents = useMemo(
    () => eventsAtYear(explorationEvents, year),
    [year, explorationEvents],
  )
  const personJourney = trailPerson ? journeyByPerson.get(trailPerson) : undefined
  useEffect(() => {
    if (trailPerson) cacheJourneyDirectory(trailPerson, trackDirectory.current)
  }, [trailPerson])
  const trail = useMemo<JourneyView | null>(() => {
    if (!personJourney || !trailPerson) return null
    return {
      personId: trailPerson,
      name: personById.get(trailPerson)!.name,
      nodes: personJourney.nodes,
      activeId: trailOverview
        ? null
        : (activeJourneyNode(personJourney.nodes, year, trailPoint)?.id ?? null),
      overview: trailOverview,
      showFuture: showFutureJourney,
    }
  }, [personJourney, trailPerson, year, trailPoint, trailOverview, showFutureJourney])
  const activeJourneyRecord = trail?.nodes.find((node) => node.id === trail.activeId)
  useEffect(() => {
    if (!tracksActive && trailPerson && activeJourneyRecord)
      rememberTrackStop('person-' + trailPerson, 'life-' + trailPerson, activeJourneyRecord.id)
  }, [tracksActive, trailPerson, activeJourneyRecord])
  const journeyTerritoryReason =
    year > TERRITORY_MAX_YEAR
      ? '暂无疆域资料'
      : activeJourneyRecord?.dateApproximate && activeJourneyRecord.year === year
        ? '本站纪年约略'
        : ''
  const journeyTerritoryYear = trail
    ? trailTerritory && !journeyTerritoryReason
      ? year
      : null
    : undefined
  const journeyLayerStatus =
    journeyTerritoryReason ||
    (journeyTerritoryYear != null
      ? mapLoadState === 'error'
        ? '疆域载入失败'
        : mapLoadState === 'loading'
          ? '正在读取疆域'
          : polities.length === 0
            ? '暂无疆域资料'
            : ''
      : '')
  const journeyMapLabel =
    trail &&
    (trail.overview
      ? journeyEraLabel(personById.get(trail.personId)!, personJourney!)
      : formatYear(year))
  const journeyContext = useMemo(
    () =>
      trail && activeJourneyRecord
        ? journeyEraEvents(events, trail.personId, year, activeJourneyRecord.location)
        : null,
    [events, trail?.personId, year, activeJourneyRecord],
  )
  const trailTimelineEvents = useMemo(
    () => (trail ? journeyEvents(trail.nodes, trail.personId) : []),
    [trail],
  )
  const eventYears = useMemo(
    () => eventPlaybackYears(explorationEvents, exploration.range),
    [explorationEvents, exploration.range],
  )
  const ordinaryElapsed = useRef({ key: '', elapsed: 0 })
  const liveReading = playbackReading && followYear && !trail && !tour
  const mapEvents = useMemo(() => {
    if (trail) return journeyEvents(visibleJourneyNodes(trail), trail.personId)
    if (tour?.hasChapters) return tour.steps.map((id) => eventById.get(id)!).filter(Boolean)
    const matches =
      playing || playbackReading ? eventsInScope(explorationEvents, year, 'nearby') : filteredEvents
    const selected =
      !playing && !playbackReading && selection?.type === 'event'
        ? eventById.get(selection.id)
        : undefined
    return selected && !matches.some((event) => event.id === selected.id)
      ? [...matches, selected]
      : matches
  }, [filteredEvents, selection, trail, tour, playing, playbackReading, year, explorationEvents])
  const periodPeople = useMemo(() => {
    const ids = new Set(periodEvents.flatMap((event) => event.people))
    return people.filter(
      (person) =>
        (peopleRange === 'all' ||
          ids.has(person.id) ||
          person.era === period.id ||
          (person.birth !== null &&
            person.death !== null &&
            person.birth <= period.to &&
            person.death >= period.from)) &&
        matchesPerson(person, peopleQuery) &&
        (peopleDepth === 'all' ||
          (peopleDepth === 'journey'
            ? journeyByPerson.has(person.id)
            : person.recordKind === 'curated')),
    )
  }, [periodEvents, period.id, period.from, period.to, peopleRange, peopleQuery, peopleDepth])
  const selectedEventIndex = selection?.type === 'event' ? eventById.get(selection.id) : undefined
  const selectedPersonIndex =
    selection?.type === 'person' ? personById.get(selection.id) : undefined
  const eventReading = useReadingRecord(selectedEventIndex)
  const personReading = useReadingRecord(selectedPersonIndex)
  const liveEventReading = useReadingRecord(
    liveReading ? eventById.get(currentYearEvents[0]?.id) : undefined,
  )
  const selectedEvent = eventReading.record ?? selectedEventIndex
  // A reference map can clip a year, a range, or both. Reuse its origin
  // only while the map still shows the same selection and reference year.
  const previous = navigation.previous
  const pillarObservation =
    visualization === 'map' &&
    previous?.visualization === 'pillar' &&
    (previous.year > MAX_YEAR || (previous.exploration.range?.[1] ?? MAX_YEAR) > MAX_YEAR) &&
    year === clampYear(previous.year) &&
    selection?.type === previous.selection?.type &&
    selection?.id === previous.selection?.id
      ? previous
      : null
  const selectedEventYear = selectedEvent
    ? eventObservationYear(selectedEvent, pillarObservation?.year ?? year)
    : year
  const relatedEvents = useMemo(
    () => (selectedEventIndex ? relatedReading(selectedEventIndex, events, people) : []),
    [selectedEventIndex],
  )
  const selectedPerson = personReading.record ?? selectedPersonIndex
  const selectedPersonEvents = selectedPerson ? eventsForPerson(events, selectedPerson.id) : []
  const selectedEra =
    selectedPerson && personEra(selectedPerson, journeyByPerson.get(selectedPerson.id))
  const liveEvent = liveEventReading.record ?? currentYearEvents[0]
  const selectedPolity =
    year <= TERRITORY_MAX_YEAR && selection?.type === 'polity'
      ? polities.find((item) => item.name === selection.id)
      : undefined
  const selectedDynasty =
    selection?.type === 'dynasty'
      ? (dynastyById.get(selection.id) ?? worldPolityById.get(selection.id))
      : undefined
  const selectedPlace = selection?.type === 'place' ? placeById.get(selection.id) : undefined
  const displayedPanel =
    selection?.type === 'place'
      ? 'places'
      : selection?.type === 'person'
        ? 'people'
        : selection?.type === 'dynasty' || selection?.type === 'polity'
          ? 'dynasties'
          : selection?.type === 'event'
            ? 'events'
            : mode
  const polityDynasty =
    selection?.type === 'polity'
      ? (dynastyForMap(selection.id, year) ?? worldPolityForMap(selection.id, year))
      : undefined

  function chooseSearchResult(result: GlobalSearchResult) {
    if (result.type === 'question') {
      window.location.assign(siteBase + 'directory/#question-' + result.id)
      return
    }
    if (result.type === 'track') {
      openTrackPage(result.href)
      return
    }
    if (tracksActive && result.type !== 'journey') showAtlas()
    if (result.type === 'view') window.location.assign(siteBase + result.hash)
    else if (result.type === 'rulers') {
      openDynasty(result.id)
      setMobileView('reading')
      requestAnimationFrame(() => {
        const heading = document.getElementById(result.id + '-rulers')
        const list = heading?.closest('details')
        if (list) list.open = true
        const target =
          result.entry === undefined
            ? heading
            : document.getElementById(result.id + '-ruler-' + result.entry)
        target?.focus()
      })
    } else if (result.type === 'journey') startTrail(result.id, result.point)
    else if (result.type === 'event') {
      openEvent(result.id)
      pendingParticipant.current = result.participantId
        ? { event: result.id, person: result.participantId, top: 0 }
        : null
      if (result.participantId) setMobileView('reading')
    } else if (result.type === 'person')
      openPerson(result.id, undefined, 'focusYear' in result ? result.focusYear : undefined)
    else if (result.type === 'dynasty') openDynasty(result.id)
    else if (result.type === 'place') openPlace(result.id)
    else if (result.type === 'topic') {
      if (result.scene && isStory(result.id))
        window.location.assign(storyUrl(result.id, result.scene, result.preset))
      else startTour(result.id, result.paragraph)
    } else {
      rememberView()
      setArticleId(null)
      setLifeId(null)
      setLifeStop('')
      changeYear(Number(result.id))
      setMode('events')
    }

    setMobileView((view) => (view === 'map' ? 'split' : view))
  }

  const onPolities = useCallback(
    (items: PolityProperties[]) =>
      setPolities((previous) =>
        previous.length === items.length &&
        previous.every((p, i) => p.id === items[i].id && p.nameZh === items[i].nameZh)
          ? previous
          : items,
      ),
    [],
  )
  const onCamera = useCallback((value: Camera) => {
    if (trackPageFromPath() !== null) return
    setCamera((previous) =>
      previous?.lng === value.lng && previous.lat === value.lat && previous.zoom === value.zoom
        ? previous
        : value,
    )
  }, [])
  const changeYear = useCallback(
    (value: number) => {
      setCanvasEnabled(true)
      if (value > MAX_YEAR && visualization === 'map') {
        setVisualization('pillar')
        setScope(readScopePreferences(initial.preferences.scope).pillar)
      }
      setYear(
        visualization === 'pillar' || value > MAX_YEAR ? clampPillarYear(value) : clampYear(value),
      )
      setExploration((previous) =>
        previous.range && (value < previous.range[0] || value > previous.range[1])
          ? { ...previous, range: null }
          : previous,
      )
      setSelection(null)
      setPlaying(false)
      setTourState(null)
      setTrailPerson(null)
    },
    [visualization, initial.preferences.scope],
  )
  const navigateYear = useCallback(
    (value: number) => {
      if (!personJourney) {
        changeYear(value)
        return
      }
      setYear(
        Math.min(
          personJourney.nodes.at(-1)!.year,
          Math.max(personJourney.nodes[0].year, Math.round(value)),
        ),
      )
      setTrailPoint(null)
      setJourneyResetToken((value) => value + 1)
      setPlaying(false)
    },
    [personJourney, changeYear],
  )
  function jumpTimelineYear(value: number, span?: number) {
    if (personJourney || value <= MAX_YEAR) {
      navigateYear(value)
      return
    }
    rememberView()
    changeYear(value)
    setMode('events')
    setScope('period')
    setReaderCollapsed(false)
    setPlaybackReading(false)
    setMobileView((view) => (view === 'reading' ? 'split' : view))
    if (span !== undefined) {
      setPillarSpan(span)
      setExploration(emptyExploration)
      setCategory('全部')
    }
  }
  const openEvent = useCallback(
    (id: string, keepTour = false, keepTrail = false, keepObservationYear = false) => {
      const event = eventById.get(id)
      if (!event) return
      setArticleId(null)
      if (!keepTour && !keepTrail) rememberView()
      setPlaybackReading(false)
      setReaderCollapsed(false)
      {
        if (visualization === 'pillar' && !pillarMatches(event, pillarSide, pillarRegion)) {
          setPillarSide('compare')
          setPillarRegion('all')
        }
        if (!matchesEventCategory(event, category)) setCategory('全部')
        if (
          !keepObservationYear &&
          exploration.range &&
          (event.year < exploration.range[0] || event.year > exploration.range[1])
        )
          setExploration((old) => ({ ...old, range: null }))
      }
      if (!keepObservationYear) {
        if (event.year > MAX_YEAR) {
          setVisualization('pillar')
          setScope('period')
          if (!pillarMatches(event, pillarSide, pillarRegion)) {
            setPillarSide('compare')
            setPillarRegion('all')
          }
        }
        setYear(event.year)
      }
      setMobileView((view) => (view === 'map' ? 'split' : view))
      setSelection({ type: 'event', id })
      setMode('events')
      setPlaying(false)
      if (!keepTour) setTourState(null)
      if (!keepTrail) setTrailPerson(null)
      setFocus({ coordinates: event.coordinates, zoom: 4.6, token: Date.now() })
      setSearchOpen(false)
    },
    [rememberView, visualization, pillarSide, pillarRegion, category, exploration.range],
  )
  function rememberTrackDirectory() {
    if (trackPage !== '') return
    const scroll = document.querySelector<HTMLElement>('.track-directory')?.scrollTop ?? 0
    const href = location.pathname + location.search
    trackDirectory.current = { href, scroll }
    history.replaceState(
      { ...history.state, trackDirectory: href, trackDirectoryScroll: scroll },
      '',
    )
  }

  function rememberTrackEntry(fromRecord: boolean) {
    const source =
      fromRecord &&
      trackPage === null &&
      !trailPerson &&
      !articleId &&
      selection &&
      ['person', 'event', 'place'].includes(selection.type)
        ? recordUrl(selection)
        : null
    if (source) history.replaceState({ ...history.state, resumeMapRecord: source }, '')
    rememberView()
    return source
  }

  function openTrackPage(href = trackDirectory.current.href) {
    const next = new URL(href, location.href)
    const slug = trackPageFromPath(next.pathname)
    if (slug === null || (slug === trackPage && (!slug || next.href === location.href))) return
    rememberTrackDirectory()
    const origin = trackPage
      ? {
          href: history.state?.trackDirectory ?? trackDirectory.current.href,
          scroll: history.state?.trackDirectoryScroll ?? trackDirectory.current.scroll,
        }
      : trackDirectory.current
    const source = rememberTrackEntry(!!slug)
    navigation.setUrl(next.href, true)
    history.replaceState(
      {
        ...history.state,
        trackDirectory: origin.href,
        trackDirectoryScroll: origin.scroll,
        trackRecord: source,
        trackSteps: 0,
      },
      '',
    )
    leavingTracks.current = false
    // A new global result can point to a different voyage of the same collection.
    // pushState sends no popstate. Refresh the route controls, keeping the map mounted.
    if (slug === trackPage) setTrackEntry((entry) => entry + 1)
    setTrackPage(slug)
    if (slug) {
      setMobileView('split')
      setReaderCollapsed(false)
    }
    trackContext.current = {}
    setPlaying(false)
    setPlaybackReading(false)
    setSearchOpen(false)
    setMoreOpen(false)
    setLayersOpen(false)
  }

  function openTrackLink(event: React.MouseEvent<HTMLDivElement>) {
    if (
      event.defaultPrevented ||
      event.button ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return
    const link =
      event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null
    if (!link || (link.target && link.target !== '_self') || link.hasAttribute('download')) return
    const target = new URL(link.href)
    if (target.origin !== location.origin) return
    if (trackPageFromPath(target.pathname) !== null) {
      event.preventDefault()
      openTrackPage(target.href)
      return
    }
    const linkParams = new URLSearchParams(target.hash.slice(1))
    const journey = target.pathname === siteBase ? linkParams.get('journey') : null
    if (journey && journeyByPerson.has(journey)) {
      event.preventDefault()
      startTrail(journey, linkParams.get('point'))
      return
    }
    const relatedRecord = link.closest('.track-reading-links')
      ? recordFromPath(target.pathname)
      : null
    if (
      relatedRecord?.type === 'event' ||
      relatedRecord?.type === 'person' ||
      relatedRecord?.type === 'place'
    ) {
      event.preventDefault()
      if (tracksActive) showAtlas()
      if (relatedRecord.type === 'event') openEvent(relatedRecord.id)
      else if (relatedRecord.type === 'person') openPerson(relatedRecord.id)
      else openPlace(relatedRecord.id)
      return
    }
    if (!tracksActive) return
    const article = articleIdFromPath(target.pathname)
    if (article && !target.hash) {
      event.preventDefault()
      showAtlas()
      openArticle(article)
    }
  }
  function leaveTrack(
    visual: 'map' | 'pillar',
    at = trackContext.current.year,
    point = trackContext.current.coordinates,
  ) {
    rememberTrackDirectory()
    rememberView()
    showAtlas()
    setVisualization(visual)
    setCanvasEnabled(true)
    setTopicEntrySelected(false)
    setArticleId(null)
    setTourState(null)
    setMode('events')
    setSelection(null)
    setTrailPerson(null)
    setLifeId(null)
    setSearchOpen(false)
    setLayersOpen(false)
    setMoreOpen(false)
    setMobileView('split')
    setScope(readScopePreferences(initial.preferences.scope)[visual])
    const nextYear = at ?? year
    setYear(visual === 'map' ? clampYear(nextYear) : clampPillarYear(nextYear))
    if (visual === 'map' && point) {
      const nextCamera = { lng: point[0], lat: point[1], zoom: 4.2 }
      setFocus({ camera: nextCamera, token: Date.now() })
      setCamera(nextCamera)
    } else if (camera) setFocus({ camera, token: Date.now() })
    else setFocus(null)
  }
  function restorePillarRange(at: number) {
    const range = pillarObservation?.exploration.range
    if (range && !exploration.range && range[0] <= at && at <= range[1])
      setExploration((old) => ({ ...old, range }))
  }
  function switchVisualization(value: 'map' | 'pillar') {
    if (tracksActive) return leaveTrack(value)
    if (value === visualization && topicReading) rememberView()
    setCanvasEnabled(true)
    setTopicEntrySelected(false)
    if (topicReading) {
      setArticleId(null)
      setTourState(null)
      setMode('events')
    }
    if (value === visualization) {
      setMoreOpen(false)
      setMobileView((view) => (view === 'reading' ? 'split' : view))
      return
    }
    rememberView()
    setPlaying(false)
    setSidebarFirstEvent(undefined)
    setScope(readScopePreferences(initial.preferences.scope)[value])
    setVisualization(value)
    if (value === 'map') {
      setLifeId(null)
      setYear(clampYear(year))
      setExploration((old) =>
        old.range && old.range[1] > MAX_YEAR ? { ...old, range: null } : old,
      )
      if (year > MAX_YEAR) setToast(`地图已切回${MAX_YEAR}年供地点参考，现代事件仍可继续阅读。`)
    } else if (pillarObservation) {
      setYear(pillarObservation.year)
      restorePillarRange(pillarObservation.year)
    } else if (value === 'pillar' && selection?.type === 'event') {
      const selected = eventById.get(selection.id)
      if (selected && selected.year > MAX_YEAR) setYear(selected.year)
    }
    setLayersOpen(false)
    setMoreOpen(false)
    setMobileView((view) => (view === 'reading' ? 'split' : view))
    if (value === 'pillar') {
      setTourState(null)
      setTrailPerson(null)
      setPlaybackReading(false)
    } else if (selection?.type === 'event') {
      const event = eventById.get(selection.id)
      if (event) setFocus({ coordinates: event.coordinates, zoom: 4.6, token: Date.now() })
    } else {
      setFocus(
        camera
          ? { camera, token: Date.now() }
          : { bounds: worldRegionBounds.all, token: Date.now() },
      )
    }
  }
  function exploreEventYear(event: HistoryEvent, at: number) {
    const next = at > MAX_YEAR ? 'pillar' : 'map'
    rememberView()
    changeYear(at)
    setMode('events')
    setMobileView('split')
    setPlaybackReading(false)
    setSidebarFirstEvent(undefined)
    setVisualization(next)
    if (visualization !== next) setScope(readScopePreferences(initial.preferences.scope)[next])
    if (next === 'map') {
      setLifeId(null)
      setExploration((old) =>
        old.range && old.range[1] > MAX_YEAR ? { ...old, range: null } : old,
      )
      const location = { lng: event.coordinates[0], lat: event.coordinates[1], zoom: 4.6 }
      setCamera(location)
      setFocus({ camera: location, token: Date.now() })
    } else restorePillarRange(at)
  }
  function openPerson(id: string, backTo?: Selection, relatedYear?: number) {
    setArticleId(null)
    setPlaybackReading(false)
    setReaderCollapsed(false)
    const person = personById.get(id)
    if (!person) return
    rememberView()
    if (!backTo) {
      if (visualization === 'pillar') {
        setPillarSide('compare')
        setPillarRegion('all')
      }
      const dated = eventsForPerson(events, id)
      const earliest = dated.length ? Math.min(...dated.map((event) => event.year)) : null
      const focusedYear =
        relatedYear ??
        (earliest !== null && earliest > MAX_YEAR
          ? earliest
          : personFocusYear(
              person,
              year,
              journeyByPerson.get(id),
              visualization === 'pillar' ? PILLAR_MAX_YEAR : MAX_YEAR,
              dated,
            ))
      if (focusedYear > MAX_YEAR) {
        setVisualization('pillar')
        setPillarSide('compare')
        setPillarRegion('all')
        setExploration((old) =>
          old.range && (focusedYear < old.range[0] || focusedYear > old.range[1])
            ? { ...old, range: null }
            : old,
        )
        setScope('period')
      }
      setYear(focusedYear)
      setTourState(null)
      setMode('people')
      setFocus(null)
    }
    if (!backTo || trailPerson !== id) {
      setTrailPerson(null)
      setTrailPoint(null)
    }
    setSelection({ type: 'person', id })
    setMobileView((view) => (view === 'map' ? 'split' : view))
    setPlaying(false)
    setSearchOpen(false)
  }
  function openDynasty(id: string) {
    setArticleId(null)
    setPlaybackReading(false)
    setReaderCollapsed(false)
    const dynasty = dynastyById.get(id) ?? worldPolityById.get(id)
    if (!dynasty) return
    rememberView()
    const preferred: Record<string, number> = {
      qin: -210,
      'western-han': -100,
      'eastern-han': 100,
      wei: 230,
      shu: 230,
      wu: 230,
      'eastern-jin': 383,
      sui: 605,
      tang: 750,
      'northern-song': 1069,
      'southern-song': 1140,
      yuan: 1294,
      ming: 1421,
      qing: 1750,
    }
    if (year < dynasty.from || year > dynasty.to)
      setYear(
        clampYear(
          preferred[id] ??
            fromOrdinal(Math.round((toOrdinal(dynasty.from) + toOrdinal(dynasty.to)) / 2)),
        ),
      )
    setArchiveFilters((old) => ({ ...old, query: '' }))
    setSelection({ type: 'dynasty', id })
    setMode('dynasties')
    setMobileView((view) => (view === 'map' ? 'split' : view))
    setSearchOpen(false)
    setTrailPerson(null)
    setTourState(null)
    setPlaying(false)
    const worldPolity = worldPolityById.get(id)
    if (worldPolity) {
      if (visualization === 'pillar') {
        setPillarSide('world')
        setPillarRegion(worldPolity.region)
      }
      setExploration(emptyExploration)
      setCategory('全部')
      const active = polities.find((polity) => worldPolity.mapNames.includes(polity.name))
      setFocus(
        active && year >= dynasty.from && year <= dynasty.to
          ? { coordinates: active.label, zoom: 3, token: Date.now() }
          : { bounds: worldRegionBounds[worldPolity.region], token: Date.now() },
      )
    } else {
      if (visualization === 'pillar') {
        setPillarSide('compare')
        setPillarRegion('all')
      }
      setFocus({ region: 'china', token: Date.now() })
    }
  }
  function openPlace(id: string) {
    setArticleId(null)
    const place = placeById.get(id)
    if (!place) return
    rememberView()
    setArchiveFilters((old) => ({ ...old, period: 'all' }))
    setSelection({ type: 'place', id })
    setMode('places')
    setPlaying(false)
    setPlaybackReading(false)
    setTrailPerson(null)
    setTourState(null)
    setReaderCollapsed(false)
    setMobileView((view) => (view === 'map' ? 'split' : view))
    setSearchOpen(false)
    setFocus({ coordinates: place.coordinates, zoom: 5, token: Date.now() })
  }
  function selectMap(value: Selection) {
    setPlaybackReading(false)
    setReaderCollapsed(false)
    if (value.type === 'event') {
      const chapter = tour?.hasChapters ? tour.steps.indexOf(value.id) : -1
      if (chapter >= 0) openTourChapter(chapter)
      else openEvent(value.id)
    } else if (value.type === 'place') openPlace(value.id)
    else {
      rememberView()
      setSelection(value)
      setMobileView((view) => (view === 'map' ? 'split' : view))
      setPlaying(false)
      setTrailPerson(null)
    }
  }
  function toggleBookmark(value: Selection) {
    const key = `${value.type}:${value.id}`
    const exists = bookmarks.includes(key)
    const saved = toggleSaved(key)
    setToast(
      !saved
        ? '浏览器无法保存，收藏变更只在本页有效。'
        : exists
          ? '已从收藏中移除'
          : '已收藏，下次回来继续探索',
    )
  }
  function navigateMode(value: PanelMode) {
    if (!tracksActive && value === 'tours' && topicReading && !readingArticle && !tour) {
      setMoreOpen(false)
      return
    }
    if (tracksActive) {
      rememberTrackDirectory()
      showAtlas()
      setVisualization('map')
      setCanvasEnabled(true)
    }
    setArticleId(null)
    setTopicEntrySelected(value === 'tours')
    rememberView()
    setMoreOpen(false)
    setPlaybackReading(false)
    setReaderCollapsed(false)
    setMode(value)
    setMobileView('reading')
    setSelection(null)
    setPlaying(false)
    setTourState(null)
    setTrailPerson(null)
  }
  function jumpPeriod(id: string) {
    const world = worldPeriods.find((item) => item.id === id)
    const value =
      world ??
      (id === modernReadingPeriod.id ? modernReadingPeriod : periods.find((p) => p.id === id))
    if (!value) return
    if (value.from > MAX_YEAR) {
      jumpTimelineYear(value.focus, 2 * Math.max(value.focus - value.from, value.to - value.focus))
      return
    }
    rememberView()
    if (world) {
      setExploration(emptyExploration)
      changeYear(world.focus)
      setScope('period')
      setCategory('全部')
      setMode('events')
      setPlaybackReading(false)
      setHiddenPolities([])
      setFocus({
        bounds: worldRegionBounds[pillarRegion] ?? worldRegionBounds.all,
        token: Date.now(),
      })
      return
    }
    setExploration(emptyExploration)
    setPlaybackReading(false)
    setReaderCollapsed(false)
    const earlySites = value.from < -2070 ? eventsInPeriod(events, value.focus) : []
    changeYear(value.focus)
    setFocus(
      value.from < -2070
        ? {
            bounds: [
              [
                Math.min(...earlySites.map((event) => event.coordinates[0])) - 3,
                Math.min(...earlySites.map((event) => event.coordinates[1])) - 2,
              ],
              [
                Math.max(...earlySites.map((event) => event.coordinates[0])) + 3,
                Math.max(...earlySites.map((event) => event.coordinates[1])) + 2,
              ],
            ],
            token: Date.now(),
          }
        : { region: 'china', token: Date.now() },
    )
    setHiddenPolities([])
    setScope('period')
    setCategory('全部')
    const archive = (
      {
        xia: 'xia-early',
        shang: 'shang-early',
        'western-zhou': 'western-zhou',
        spring: 'eastern-zhou',
      } as Record<string, string>
    )[id]
    if (archive || ['qin', 'sui', 'tang', 'yuan', 'ming', 'qing'].includes(id)) {
      setSelection({ type: 'dynasty', id: archive ?? id })
    } else setMode('overview')
  }
  function openArticle(id: string, remember = true, target?: ArticleTarget, returnLink?: string) {
    const article = articleById.get(canonicalArticleId.get(id) ?? id)
    if (!article) return
    // Keep an explicit request distinct even if the same heading was chosen again.
    setArticleTarget(target === undefined ? undefined : { target })
    if (remember && articleId !== article.id) rememberView(returnLink)
    // The in-app reader intercepts chapter links. Keep the same fragment as
    // opening the link in a new tab, even when the article is already open.
    if (typeof target === 'number' && Number.isInteger(target) && target >= 0)
      navigation.setUrl(articleUrl(article.id) + '#topic-paragraph-' + target, true)
    if (camera) setFocus({ camera, token: Date.now() })
    setCanvasEnabled(false)
    setArticleId(article.id)
    setTopicEntrySelected(true)
    setMode('tours')
    setTourState(null)
    setMobileView('reading')
    setPlaybackReading(false)
    setReaderCollapsed(false)
    setPlaying(false)
    setSearchOpen(false)
    setMoreOpen(false)
  }
  function startTour(id: string, target?: ArticleTarget, returnLink?: string) {
    if (canonicalArticleId.has(id)) openArticle(id, true, target, returnLink)
    else startMapTour(id)
  }
  function startMapTour(id: string, showCanvas = true) {
    const item = allTours.find((value) => value.id === id)
    if (!item) return
    setCanvasEnabled(showCanvas)
    setArticleId(null)
    setTopicEntrySelected(true)
    rememberView()
    setScope(readScopePreferences(initial.preferences.scope).map)
    setLifeId(null)
    setVisualization('map')
    setExploration(emptyExploration)
    setMobileView('reading')
    setPlaybackReading(false)
    setReaderCollapsed(false)
    if (item.hasChapters) {
      setSelection(null)
      setTrailPerson(null)
      setPlaying(false)
      setMode('tours')
      setTourState({ id, step: -1 })
      setYear(eventById.get(item.steps[0])!.year)
      setShowEvents(true)
      setCompareYear(null)
      setCategory('全部')
      fitTopicMap(-1, item)
      return
    }
    setTourState({ id, step: 0 })
    openEvent(item.steps[0], true)
    if (id.startsWith('period-')) {
      setScope('period')
      setCategory('全部')
    }
  }
  function resumeTopic(id: string, requestedStep?: number, showCanvas = true) {
    const item = allTours.find((topic) => topic.id === id)
    if (!item) return
    const step = Math.max(
      0,
      Math.min(item.steps.length - 1, requestedStep ?? progress.topics[id]?.lastStep ?? 0),
    )
    startMapTour(id, showCanvas)
    setTourState({ id, step })
    openEvent(item.steps[step], true)
    setMobileView('split')
    fitTopicMap(step, item)
  }
  function openTopicEvent(id: string) {
    const guide = allTours.find((item) => item.id === readingArticle?.guideId)
    const step = guide?.steps.indexOf(id) ?? -1
    if (guide && step >= 0) resumeTopic(guide.id, step, false)
    else openEvent(id)
  }
  function openTopicOverview() {
    const guide = allTours.find((item) => item.id === readingArticle?.guideId)
    if (!guide) return
    rememberView()
    setCanvasEnabled(true)
    setArticleId(null)
    setSelection(null)
    setTourState({ id: guide.id, step: -1 })
    setTopicEntrySelected(false)
    setLifeId(null)
    setVisualization('map')
    setYear(clampYear(year))
    setScope(readScopePreferences(initial.preferences.scope).map)
    setExploration(emptyExploration)
    setMobileView('map')
    fitTopicMap(-1, guide)
  }
  function returnToExploration() {
    navigateMode('events')
    setCanvasEnabled(true)
    setMobileView('split')
  }
  function goHome() {
    setLifeId(null)
    setCanvasEnabled(true)
    navigateMode('events')
    setFocus({ region: 'china', token: Date.now() })
  }
  function continueReading({ target }: ReadingEntry) {
    const { id } = target
    if (target.type === 'event') openEvent(id)
    else if (target.type === 'person') openPerson(id)
    else if (target.type === 'dynasty') openDynasty(id)
    else if (target.type === 'place') openPlace(id)
    else if (target.type === 'article') openArticle(id)
    else if (target.type === 'guide') {
      if (target.step === -1) startTour(id)
      else resumeTopic(id, progress.topics[id] ? undefined : target.step)
    }
  }
  function markChapterRead() {
    if (!tourState || tourState.step < 0) return
    const { id, step } = tourState
    if (
      !updateProgress((old) => toggleArticleEventRead(old, allTours, canonicalArticleId, id, step))
    )
      setToast('浏览器无法保存，已读标记只在本页有效。')
  }
  function openTourChapter(step: number, remember = true) {
    if (!tour || !tourState) return
    if (remember) rememberView()
    setMobileView('split')
    if (step < 0) {
      openArticle(tour.id, false)
      return
    }
    setTourState({ ...tourState, step })
    openEvent(tour.steps[step], true)
    fitTopicMap(step)
  }
  function fitTopicMap(step = tourState?.step ?? 0, item = tour) {
    if (!item) return
    const steps = step < 0 ? item.steps : item.steps.slice(Math.max(0, step - 1), step + 2)
    const coordinates = steps.map((id) => eventById.get(id)!.coordinates)
    setFocus({
      bounds: [
        [
          Math.min(...coordinates.map((c) => c[0])) - 1.6,
          Math.min(...coordinates.map((c) => c[1])) - 1.2,
        ],
        [
          Math.max(...coordinates.map((c) => c[0])) + 1.6,
          Math.max(...coordinates.map((c) => c[1])) + 1.2,
        ],
      ],
      token: Date.now(),
    })
  }
  function tourStep(offset: number) {
    if (!tourState || !tour) return
    const step = tourState.step + offset
    if (step >= tour.steps.length) {
      if (tour.hasChapters) {
        openArticle(tour.id)
        setToast('专题已读完，可以回顾导读与各章，也可以选择新的专题')
        return
      }
      setTourState(null)
      setToast('这段旅程已完成，继续探索新的历史吧')
      return
    }
    if (tour.hasChapters) {
      openTourChapter(step)
      return
    }
    if (step < 0) return
    setTourState({ ...tourState, step })
    openEvent(tour.steps[step], true)
  }
  function updateExploration(value: ExplorationFilter) {
    setSidebarFirstEvent(undefined)
    setExploration(value)
    setPlaying(false)
    if (value.range && (year < value.range[0] || year > value.range[1])) setYear(value.range[0])
  }
  function updateScope(value: EventScope) {
    setSidebarFirstEvent(undefined)
    setScope(value)
    setExploration((previous) => ({ ...previous, range: null }))
  }
  function toggleComparison() {
    if (compareYear !== null) {
      setCompareYear(null)
      if (mode === 'comparison') setMode('events')
      setCompareError('')
      return
    }
    const reference = clampYear(fromOrdinal(toOrdinal(year) - 10))
    setCompareYear(reference)
    setCompareDraft(String(reference))
    setCompareError('')
  }
  function submitComparison() {
    const value = Number(compareDraft)
    if (
      !/^-?\d+$/.test(compareDraft) ||
      !Number.isFinite(value) ||
      value === 0 ||
      value < MIN_YEAR ||
      value > MAX_YEAR
    ) {
      setCompareError(`请输入前10000年至${MAX_YEAR}年之间的年份，公元前用负数，没有0年。`)
      requestAnimationFrame(() => {
        const controls = comparisonControlsRef.current
        if (controls) controls.scrollTop = controls.scrollHeight
      })
      return
    }
    setCompareYear(value)
    setCompareError('')
  }
  function startTrail(id: string, point?: string | null) {
    const journey = journeyByPerson.get(id)
    if (!journey) return
    const station = journey.nodes.find((node) => node.id === point)
    if (tracksActive) {
      rememberTrackDirectory()
      showAtlas()
    }
    const source = rememberTrackEntry(true)
    if (tracksActive) {
      const { href, scroll } = trackDirectory.current
      history.replaceState(
        { ...history.state, trackDirectory: href, trackDirectoryScroll: scroll },
        '',
      )
    }
    if (source) history.replaceState({ ...history.state, trackRecord: source, trackSteps: 0 }, '')
    cacheJourneyDirectory(id, trackDirectory.current)
    setCanvasEnabled(true)
    setTopicEntrySelected(false)
    setArticleId(null)
    setPlaybackReading(false)
    setScope(readScopePreferences(initial.preferences.scope).map)
    setLifeId(null)
    setVisualization('map')
    setMobileView('split')
    setTrailPerson(id)
    setTrailOverview(!station)
    setTrailTerritory(false)
    setMode('people')
    setReaderCollapsed(false)
    setSelection({ type: 'person', id })
    setYear(station?.year ?? journey.nodes[0].year)
    setTrailPoint(station?.id ?? null)
    setShowFutureJourney(true)
    setCompareYear(null)
    setLayersOpen(false)
    setSearchOpen(false)
    setShowEvents(true)
    setPlaying(false)
    setTourState(null)
    if (station) setFocus({ coordinates: station.coordinates, zoom: 4.1, token: Date.now() })
    else if (trail?.personId === id && trail.overview) fitJourney()
  }

  function showJourneyOverview() {
    if (!trail) return
    if (trail.overview) {
      fitJourney()
      return
    }
    setPlaying(false)
    setTrailPoint(null)
    setTrailOverview(true)
  }
  function selectJourneyNode(id: string) {
    const node = personJourney?.nodes.find((node) => node.id === id)
    if (!node || !trailPerson) return
    setYear(node.year)
    setTrailOverview(false)
    setTrailPoint(id)
    setJourneyResetToken((value) => value + 1)
    setPlaying(false)
    setSelection({ type: 'person', id: trailPerson })
    setFocus({ coordinates: node.coordinates, zoom: 4.1, token: Date.now() })
  }
  function stepJourney(offset: number) {
    if (!trail) return
    const index = trail.nodes.findIndex((node) => node.id === trail.activeId)
    const node = trail.nodes[index + offset]
    if (node) selectJourneyNode(node.id)
  }
  function fitJourney() {
    if (!trail) return
    const nodes = trail.nodes
    if (!nodes.length) return
    if (nodes.length === 1) {
      setFocus({ coordinates: nodes[0].coordinates, zoom: 4.1, token: Date.now() })
      return
    }
    const lngs = nodes.map((node) => node.coordinates[0])
    const lats = nodes.map((node) => node.coordinates[1])
    setFocus({
      bounds: [
        [Math.min(...lngs), Math.min(...lats)],
        [Math.max(...lngs), Math.max(...lats)],
      ],
      token: Date.now(),
    })
  }
  function back() {
    if (navigation.back()) return
    setPlaybackReading(false)
    setPlaying(false)
    setTrailPerson(null)
    if (tour?.hasChapters) openTourChapter(-1, false)
    else {
      setSelection(null)
      setMode(
        selection?.type === 'person' ? 'people' : selection?.type === 'place' ? 'places' : 'events',
      )
    }
  }
  function stopTour() {
    navigateMode('tours')
  }
  const togglePlayback = useCallback(() => {
    if (visualization !== 'map') return
    if (tour?.hasChapters && tourState) {
      if (!playing && (tourState.step < 0 || tourState.step >= tour.steps.length - 1))
        openTourChapter(0)
      setPlaying((value) => !value)
      return
    }
    if (!playing && trail && (trail.overview || trail.activeId === trail.nodes.at(-1)!.id)) {
      setTrailOverview(false)
      setYear(trail.nodes[0].year)
      setTrailPoint(trail.nodes[0].id)
      setJourneyResetToken((value) => value + 1)
    }
    if (!playing && !trail && playbackMode === 'events') {
      if (!eventYears.length) {
        setToast('当前筛选没有可播放的事件年份，请调整地点、时间段或类别')
        return
      }
      if (yearRef.current >= eventYears.at(-1)!) setYear(eventYears[0])
      else if (!eventYears.includes(yearRef.current))
        setYear(eventYears.find((value) => value > yearRef.current) ?? eventYears[0])
    } else if (
      !playing &&
      !trail &&
      yearRef.current >= Math.min(MAX_YEAR, exploration.range?.[1] ?? MAX_YEAR)
    )
      setYear(clampYear(exploration.range?.[0] ?? MIN_YEAR))
    setPlaying((value) => !value)
    setTourState(null)
    if (!trail) {
      setPlaybackReading(true)
      setMode('events')
      if (!playbackReading || followYear) {
        setSelection(null)
      }
    }
  }, [
    visualization,
    playing,
    trail,
    tour,
    tourState,
    playbackReading,
    followYear,
    playbackMode,
    eventYears,
    exploration.range,
  ])

  useEffect(() => {
    if (tracksActive) return
    writePreferences({
      compactTimeline: timelinePreference,
      scope: visualization === 'map' ? scope : readScopePreferences(initial.preferences.scope).map,
      year,
      cities: showCities,
      events: showEvents,
    })
    writeScopePreference(visualization, scope, initial.preferences.scope)
  }, [year, showCities, showEvents, scope, visualization, timelinePreference])
  useEffect(() => {
    // Browser history can move to a track URL before a pending map-camera
    // effect finishes. Only an explicit departure may claim that URL.
    if (tracksActive || (trackPageFromPath() !== null && !leavingTracks.current)) return
    leavingTracks.current = false
    const params = new URLSearchParams({ year: String(year), scope })
    if (visualization === 'pillar') {
      params.set('visual', 'pillar')
      if (lifeId) params.set('life', lifeId)
      if (lifeId && lifeView !== 'era') params.set('lifeView', lifeView)
      if (lifeId && lifeStop) params.set('lifeStop', lifeStop)
      params.set('side', pillarSide)
      params.set('region', pillarRegion)
      params.set('span', String(Math.round(pillarSpan * 100) / 100))
      params.set('play', playbackMode)
    }
    if (visualization === 'map') {
      // Preserve the next pillar visit through reload/share. These parameters
      // are dormant preferences here, never filters for map data or reading.
      if (pillarSide !== 'compare') params.set('side', pillarSide)
      if (pillarRegion !== 'all') params.set('region', pillarRegion)
    }
    if (compareYear !== null) params.set('compare', String(compareYear))
    if (!articleId && tourState) {
      params.set('tour', tourState.id)
      params.set('step', String(tourState.step))
    }
    if (!articleId && selection?.type === 'event') params.set('event', selection.id)
    if (!articleId && selection?.type === 'person') params.set('person', selection.id)
    if (!articleId && selection?.type === 'dynasty') params.set('dynasty', selection.id)
    if (!articleId && selection?.type === 'place') params.set('place', selection.id)
    if (!articleId && selection?.type === 'polity') params.set('polity', selection.id)
    params.set('view', mode)
    params.set('category', category)
    params.set('cities', showCities ? '1' : '0')
    params.set('events', showEvents ? '1' : '0')
    hiddenPolities.forEach((name) => params.append('hide', name))
    if (exploration.place) params.set('area', exploration.place)
    if (exploration.range) params.set('range', exploration.range.join(','))
    if (exploration.bounds)
      params.set('bounds', exploration.bounds.map((n) => Number(n.toFixed(4))).join(','))
    if (playbackMode === 'events') params.set('play', 'events')
    if (archiveFilters.query) params.set('archiveQuery', archiveFilters.query)
    if (archiveFilters.period !== 'all') params.set('archivePeriod', archiveFilters.period)
    if (archiveFilters.allChanges) params.set('changes', '1')
    if (!articleId && trail) {
      params.set('journey', trail.personId)
      if (trail.overview) params.set('overview', '1')
      if (trailTerritory) params.set('journeyLayer', 'year')
      if (trail.activeId) params.set('point', trail.activeId)
      if (!showFutureJourney) params.set('future', '0')
    }
    // Explicit reading/filter changes must survive an immediate reload. Camera
    // movement and playback can use the bounded writer without flooding WebKit.
    const previousParams = new URLSearchParams(window.location.hash.slice(1))
    for (const key of ['lng', 'lat', 'zoom']) previousParams.delete(key)
    const immediate = !playing && params.toString() !== previousParams.toString()
    if (navigationCamera) {
      params.set('lng', String(navigationCamera.lng))
      params.set('lat', String(navigationCamera.lat))
      params.set('zoom', String(navigationCamera.zoom))
    }
    const path = trail
      ? siteBase
      : articleId
        ? articleUrl(articleId)
        : recordUrl(selection)
          ? recordUrl(selection)!
          : mode === 'tours' && !tourState
            ? directoryPath
            : siteBase
    if (path !== siteBase) {
      saveReadingContext(path, `#${params}`)
      // The chapter may still be mounting when the atlas writes its first URL.
      const anchor =
        articleId && location.pathname === path && location.hash.startsWith('#topic-')
          ? location.hash
          : ''
      navigation.setUrl(path + anchor, true)
    } else navigation.setUrl(mapUrl(path, params), immediate || window.location.pathname !== path)
  }, [
    directoryPath,
    tracksActive,
    year,
    visualization,
    pillarSide,
    pillarRegion,
    pillarSpan,
    lifeId,
    lifeView,
    lifeStop,
    selection,
    navigationCamera,
    scope,
    compareYear,
    trail,
    trailTerritory,
    showFutureJourney,
    tourState,
    articleId,
    mode,
    category,
    showCities,
    showEvents,
    hiddenPolities,
    exploration,
    playbackMode,
    archiveFilters,
    playing,
  ])
  useEffect(() => {
    const topic = allTours.find((item) => item.id === tourState?.id)
    const article = articleId ? articleById.get(articleId) : undefined
    const key = article
      ? `topic:${article.id}`
      : tourState
        ? `topic:${tourState.id}`
        : readingSelectionKey(selection)
    const title =
      article?.name ??
      topic?.name ??
      (selection?.type === 'event'
        ? eventById.get(selection.id)?.title
        : selection?.type === 'person'
          ? personById.get(selection.id)?.name
          : selection?.type === 'dynasty'
            ? (dynastyById.get(selection.id) ?? worldPolityById.get(selection.id))?.name
            : selection?.type === 'place'
              ? placeById.get(selection.id)?.name
              : undefined)
    if (!key || !title) return
    const address = new URL(navigation.url())
    const hash = address.pathname + address.hash
    updateProgress((old) => ({
      topics:
        topic && tourState && tourState.step >= 0
          ? {
              ...old.topics,
              [topic.id]: { lastStep: tourState.step, read: old.topics[topic.id]?.read ?? [] },
            }
          : old.topics,
      recent: addRecent(old.recent, { key, title, hash }),
    }))
  }, [selection, tourState, articleId, updateProgress])
  useEffect(() => {
    const article = articleId ? articleById.get(articleId) : undefined
    if (tracksActive) return
    const record =
      selection?.type === 'event'
        ? eventById.get(selection.id)
        : selection?.type === 'person'
          ? personById.get(selection.id)
          : selection?.type === 'dynasty'
            ? (dynastyById.get(selection.id) ?? worldPolityById.get(selection.id))
            : selection?.type === 'place'
              ? {
                  ...placeById.get(selection.id)!,
                  summary:
                    placeReading[selection.id]?.text ??
                    `${placeById.get(selection.id)?.name}的历史事件、地名与已核对行迹。`,
                }
              : undefined
    const recordTitle = record && ('title' in record ? record.title : record.name)
    const directory = !article && !record && mode === 'tours' && !tourState
    const series = directory && activeSeries
    const cover = article?.cover ?? (series ? articleById.get(series.topics[0])?.cover : undefined)
    const title = article
      ? `${article.name} · 山河纪`
      : recordTitle
        ? `${recordTitle} · 山河纪`
        : directory
          ? (series ? series.name : '历史专题') + ' · 山河纪'
          : '山河纪 · Time Atlas'
    const description =
      article?.description ??
      record?.summary ??
      (series ? series.guide : undefined) ??
      '山河纪（Time Atlas）：在地图上读历史，在时间中看山河。沿时间探索历史疆域、事件、人物与有出处的行迹。'
    const path = article
      ? articleUrl(article.id)
      : (recordUrl(selection) ?? (directory ? directoryPath : siteBase))
    const url = new URL(
      path,
      document.querySelector<HTMLLinkElement>('link[rel="canonical"]')!.href,
    ).href
    document.title = title
    for (const [selector, content] of [
      ['meta[name="description"]', description],
      [
        'meta[property="og:image"]',
        new URL(
          siteBase + (cover?.src.startsWith('images/') ? cover.src : 'icons/icon-512.png'),
          url,
        ).href,
      ],
      ['meta[property="og:image:alt"]', cover?.alt ?? '山河纪'],
      ['meta[name="twitter:card"]', cover ? 'summary_large_image' : 'summary'],
      ['meta[property="og:title"]', title],
      ['meta[property="og:description"]', description],
      ['meta[property="og:url"]', url],
      ['meta[property="og:type"]', article || record ? 'article' : 'website'],
    ])
      document.querySelector(selector)?.setAttribute('content', content)
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', url)
    let structured = document.querySelector<HTMLScriptElement>('#article-structured-data')
    if (article || record) {
      if (!structured) {
        structured = document.createElement('script')
        structured.id = 'article-structured-data'
        structured.type = 'application/ld+json'
        document.head.appendChild(structured)
      }
      structured.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: article?.name ?? recordTitle,
        description,
        url,
        mainEntityOfPage: url,
        inLanguage: 'zh-CN',
      })
    } else structured?.remove()
    let breadcrumb = document.querySelector<HTMLScriptElement>('#breadcrumb-structured-data')
    if (path !== siteBase) {
      if (!breadcrumb) {
        breadcrumb = document.createElement('script')
        breadcrumb.id = 'breadcrumb-structured-data'
        breadcrumb.type = 'application/ld+json'
        document.head.appendChild(breadcrumb)
      }
      breadcrumb.textContent = JSON.stringify(
        breadcrumbData(path, title.replace(/ · 山河纪$/, ''), new URL(siteBase, url).href),
      )
    } else breadcrumb?.remove()
  }, [articleId, mode, tourState, selection, tracksActive, activeSeries, directoryPath])
  useEffect(() => {
    function hashChanged() {
      if (navigation.consumeHashChange() || trackPageFromPath() !== null) return
      // TopicPanel owns in-document anchors. Reinitializing the atlas here
      // would discard the directory return path and clear the chapter hash.
      if (
        articleId &&
        location.pathname === articleUrl(articleId) &&
        location.hash.startsWith('#topic-')
      )
        return
      navigation.clear()
      setPlaybackReading(false)
      setReaderCollapsed(false)
      const next = initialState(catalog)
      const sharedCamera = readCamera()
      setPlaying(false)
      setYear(next.year)
      setVisualization(next.view.visualization)
      setPillarSide(next.view.pillarSide)
      setPillarRegion(next.view.pillarRegion)
      setLifeId(next.lifeId)
      setLifeView(next.view.lifeView)
      setLifeStop(next.view.lifeStop)
      setPillarSpan(next.view.pillarSpan)
      setSidebarFirstEvent(undefined)
      setScope(next.scope)
      setCompareYear(next.compare)
      setCompareDraft(String(next.compare ?? 220))
      setSelection(next.selection)
      setTourState(next.tour)
      setArticleTarget(undefined)
      setArticleId(next.articleId)
      setCanvasEnabled(!next.articleId && next.view.mode !== 'tours')
      setTopicEntrySelected(!!next.articleId || next.view.mode === 'tours' || !!next.tour)
      setTrailPerson(next.tour ? null : next.trail)
      setTrailPoint(next.point)
      setTrailOverview(next.trailOverview)
      setTrailTerritory(next.trailTerritory)
      setShowFutureJourney(next.future)
      setMode(
        next.articleId
          ? 'tours'
          : (next.view.mode ??
              (next.tour ? 'tours' : next.selection?.type === 'person' ? 'people' : 'events')),
      )
      setCategory(next.view.category)
      setExploration(next.view.exploration)
      setExplorationOpen(false)
      setHiddenPolities(next.view.hidden)
      setShowCities(next.view.cities ?? next.preferences.cities)
      setShowEvents(next.view.events ?? (next.tour ? true : next.preferences.events))
      setPlaybackMode(next.view.playbackMode)
      setArchiveFilters(next.view.archiveFilters)
      if (sharedCamera) {
        setCamera(sharedCamera)
        setFocus({ camera: sharedCamera, token: Date.now() })
      } else if (next.selection?.type === 'event') {
        setFocus({ coordinates: eventById.get(next.selection.id)!.coordinates, token: Date.now() })
      } else if (next.selection?.type === 'place') {
        setFocus({
          coordinates: placeById.get(next.selection.id)!.coordinates,
          zoom: 5,
          token: Date.now(),
        })
      } else setFocus(null)
    }
    window.addEventListener('hashchange', hashChanged)
    return () => window.removeEventListener('hashchange', hashChanged)
  }, [changeYear])
  useEffect(() => {
    if (visualization !== 'map' || !playing || personJourney || tour?.hasChapters) return
    let last = performance.now()
    const interval = window.setInterval(() => {
      const now = performance.now()
      const key = `${yearRef.current}:${playbackMode}`
      if (ordinaryElapsed.current.key !== key) ordinaryElapsed.current = { key, elapsed: 0 }
      ordinaryElapsed.current.elapsed += (now - last) * speed
      last = now
      const duration = playbackMode === 'events' ? EVENT_YEAR_DURATION_MS : YEAR_DURATION_MS
      if (ordinaryElapsed.current.elapsed < duration) return
      ordinaryElapsed.current.elapsed = 0
      if (playbackMode === 'events') {
        const next = eventYears.find((value) => value > yearRef.current)
        if (next === undefined) setPlaying(false)
        else setYear(next)
      } else {
        const next = fromOrdinal(toOrdinal(yearRef.current) + 1)
        const end = Math.min(MAX_YEAR, exploration.range?.[1] ?? MAX_YEAR)
        if (next >= end) {
          setYear(end)
          setPlaying(false)
        } else setYear(next)
      }
    }, 40)
    return () => window.clearInterval(interval)
  }, [
    visualization,
    playing,
    speed,
    personJourney,
    tour,
    playbackMode,
    eventYears,
    exploration.range,
  ])
  useEffect(() => {
    if (!playing || !tour?.hasChapters || !tourState) return
    const timeout = window.setTimeout(() => {
      if (tourState.step >= tour.steps.length - 1) setPlaying(false)
      else {
        openTourChapter(tourState.step + 1, false)
        setPlaying(true)
      }
    }, TOPIC_CHAPTER_DURATION_MS / speed)
    return () => window.clearTimeout(timeout)
  }, [playing, speed, tourState])
  useSearchShortcut(searchRef, !dialog && !focusMode)
  useEffect(() => {
    function keydown(event: KeyboardEvent) {
      const target = event.target as HTMLElement
      if (
        tracksActive ||
        event.defaultPrevented ||
        event.isComposing ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        target.closest(
          'input,textarea,select,button,a,dialog,[contenteditable]:not([contenteditable=false])',
        ) ||
        dialog ||
        topicReading ||
        !canvasEnabled
      )
        return
      if (event.code === 'Space' && visualization === 'map') {
        event.preventDefault()
        togglePlayback()
      }
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault()
        navigateYear(
          fromOrdinal(
            toOrdinal(yearRef.current) +
              (event.key === 'ArrowRight' ? 1 : -1) * (event.shiftKey ? 10 : 1),
          ),
        )
      }
    }
    window.addEventListener('keydown', keydown)
    return () => window.removeEventListener('keydown', keydown)
  }, [
    navigateYear,
    dialog,
    togglePlayback,
    visualization,
    topicReading,
    canvasEnabled,
    tracksActive,
  ])
  useEffect(() => {
    if (!toast) return
    const timeout = window.setTimeout(() => setToast(''), 3000)
    return () => window.clearTimeout(timeout)
  }, [toast])
  useEffect(() => {
    const element = dialogRef.current
    if (dialog && !element?.open) element?.showModal()
    else if (!dialog && element?.open) element.close()
  }, [dialog])
  useRecordPosition(
    panelRef,
    trackPage || trail ? null : recordUrl(selection),
    selection?.type === 'event'
      ? !!eventReading.record
      : selection?.type === 'person'
        ? !!personReading.record
        : selection?.type === 'dynasty' || selection?.type === 'place',
    pendingScroll,
    [
      selection,
      mode,
      tourState?.id,
      tourState?.step,
      articleId,
      trackPage,
      trackEntry,
      trailPerson,
      trail?.activeId,
    ],
  )
  // Keyboard activation may precede the browser scrolling the link into view.
  // After restoring the panel, keep that exact link reachable even after a reflow.
  useLayoutEffect(() => {
    const key = pendingTopicLink.current
    pendingTopicLink.current = undefined
    if (!key || !panelRef.current) return
    const links = panelRef.current.querySelectorAll<HTMLAnchorElement>('.topic-directory a')
    const link = Array.from(links).find((entry) => entry.id === key || entry.href === key)
    link?.focus({ preventScroll: true })
    link?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [articleId, mode])
  // Only an explicit, unique role search can override ordinary reading progress.
  // Wait for the body above the link, including a retry. Never repeat on Back.
  useLayoutEffect(() => {
    const target = pendingParticipant.current
    if (!target) return
    if (selection?.type !== 'event' || selection.id !== target.event || searchOpen) {
      pendingParticipant.current = null
      return
    }
    const panel = panelRef.current
    // Reaching the retry button can itself scroll a short screen. A later
    // manual scroll during that request takes precedence over the search.
    if (!eventReading.record) {
      if (panel && eventReading.loading) target.top = panel.scrollTop
      return
    }
    pendingParticipant.current = null
    if (!panel || panel.scrollTop !== target.top || !panel.clientHeight) return
    if (document.activeElement && document.activeElement !== document.body) return
    const link = panel.querySelector<HTMLAnchorElement>(
      `.related-people [data-participant="${CSS.escape(target.person)}"]`,
    )
    if (!link) return
    link.focus({ preventScroll: true })
    link.scrollIntoView({ block: 'center', behavior: 'instant' })
  }, [selection, eventReading.record, eventReading.loading, searchOpen])
  useReadingResize(panelRef, [
    articleId,
    selection,
    mode,
    tourState?.id,
    tourState?.step,
    liveReading,
    liveReading ? currentYearEvents[0]?.id : null,
    trail?.personId,
    trail?.activeId,
  ])
  useEffect(() => {
    if (liveReading) panelRef.current?.scrollTo({ top: 0 })
  }, [liveReading, currentYearEvents[0]?.id])
  useEffect(() => {
    const key = trail ? `${trail.personId}:${trail.activeId}` : null
    if (key === previousJourneyNode.current) return
    previousJourneyNode.current = key
    const node = trail?.nodes.find((item) => item.id === trail.activeId)
    if (trail?.overview) fitJourney()
    else if (node) {
      if (!playing) setFocus({ coordinates: node.coordinates, zoom: 4.1, token: Date.now() })
    }
  }, [trail?.personId, trail?.activeId, trail?.overview])
  useEffect(() => {
    if (!moreOpen) return
    function close(event: PointerEvent | KeyboardEvent) {
      if (
        event instanceof KeyboardEvent
          ? event.key === 'Escape'
          : !(event.target as Element).closest('.header-actions,.header-more')
      ) {
        setMoreOpen(false)
        if (event instanceof KeyboardEvent) moreButtonRef.current?.focus()
      }
    }
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('keydown', close)
    }
  }, [moreOpen])

  function enterFocusMode() {
    setMoreOpen(false)
    setSearchOpen(false)
    setLayersOpen(false)
    setFocusMode(true)
  }

  useLayoutEffect(() => {
    if (focusMode) focusExitRef.current?.focus({ preventScroll: true })
    else if (wasFocused.current) {
      const button = moreButtonRef.current?.getClientRects().length
        ? moreButtonRef.current
        : focusEnterRef.current
      button?.focus({ preventScroll: true })
    }
    wasFocused.current = focusMode
  }, [focusMode])

  useEffect(() => {
    if (!focusMode) return
    const exit = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !document.querySelector('dialog[open]')) {
        setFocusMode(false)
      }
    }
    window.addEventListener('keydown', exit)
    return () => window.removeEventListener('keydown', exit)
  }, [focusMode])

  async function share() {
    try {
      await navigator.clipboard.writeText(navigation.url())
      setToast('山河纪链接已复制，分享这一刻的历史')
    } catch {
      setDialog('share')
    }
  }
  const saveButton = (value: Selection) => (
    <button
      className={`icon-button ${bookmarks.includes(`${value.type}:${value.id}`) ? 'is-saved' : ''}`}
      aria-label={bookmarks.includes(`${value.type}:${value.id}`) ? '取消收藏' : '收藏'}
      onClick={() => toggleBookmark(value)}
    >
      <Bookmark
        size={17}
        fill={bookmarks.includes(`${value.type}:${value.id}`) ? 'currentColor' : 'none'}
      />
    </button>
  )

  function focusLifeStop(id: string, value: number, span: number) {
    if (selection) rememberView()
    setSelection(null)
    setMode('events')
    setLifeStop(id)
    setYear(value)
    setPillarSpan(span)
    setPlaying(false)
    setPlaybackReading(false)
  }

  function eventCard(event: HistoryEvent) {
    return (
      <a
        className="event-card"
        data-life-event={(lifePerson && lifeEvents.has(event.id)) || undefined}
        href={eventUrl(event.id)}
        key={event.id}
        onClick={(click) => {
          if (click.metaKey || click.ctrlKey || click.shiftKey || click.altKey) return
          click.preventDefault()
          openEvent(event.id)
        }}
      >
        <div className="event-card-meta">
          <span className="category-badge">
            <span style={{ background: categoryColors[event.category] }} />
            {event.category}
          </span>
          {lifePerson && lifeEvents.has(event.id) && (
            <span className="life-card-name">{lifePerson.name}</span>
          )}
          <span>{formatEventDate(event)}</span>
          <span className={`event-relation ${event.year > year ? 'future' : ''}`}>
            {eventDateRelation(event, year)}
          </span>
        </div>
        <h3>
          {event.title}
          <ArrowRight size={15} />
        </h3>
        <p>{event.summary}</p>
        <div className="event-card-bottom">
          <span>
            <MapPin size={12} />
            {event.location}
          </span>
          <span className="avatar-group">
            {event.people.slice(0, 3).map((id) => (
              <Avatar key={id} id={id} />
            ))}
          </span>
        </div>
      </a>
    )
  }

  const pendingTopicAction = useRef(topicAction)
  useEffect(() => {
    const action = pendingTopicAction.current
    if (!action) return
    pendingTopicAction.current = undefined
    switch (action.type) {
      case 'map':
      case 'pillar':
        if (action.type === visualization) rememberView()
        switchVisualization(action.type)
        break
      case 'tracks':
        openTrackPage()
        break
      case 'topics':
        navigateMode('tours')
        break
      case 'explore':
        returnToExploration()
        break
      case 'home':
        goHome()
        break
      case 'saved':
        navigateMode('saved')
        break
      case 'sources':
        setDialog('sources')
        break
      case 'overview':
        openTopicOverview()
        break
      case 'event':
        openTopicEvent(action.id)
        break
      case 'journey':
        startTrail(action.id)
        break
      case 'resume':
        if (readingArticle?.guideId) resumeTopic(readingArticle.guideId)
        break
      case 'search':
        searchQuery.set(action.query)
        setSearchOpen(true)
        searchRef.current?.querySelector('input')?.focus({ preventScroll: true })
        break
    }
  }, [])

  const recordReturnPath = (trackPage || trailPerson) && history.state?.trackRecord
  const returnRecord = typeof recordReturnPath === 'string' && recordFromPath(recordReturnPath)
  function returnToTrackRecord() {
    const steps = Number(history.state?.trackSteps) || 0
    if (!steps && !history.state?.fromStaticReader && navigation.back()) return
    history.go(-1 - steps)
  }
  const recordReturnLink = returnRecord && (
    <a
      className="track-record-return"
      href={recordReturnPath}
      onClick={(event) => {
        if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
        event.preventDefault()
        returnToTrackRecord()
      }}
    >
      <ArrowLeft size={16} />
      返回
      {returnRecord.type === 'person' ? '人物' : returnRecord.type === 'place' ? '地点' : '事件'}
    </a>
  )

  const archiveTabsVisible = !trackPage || trackMap?.category === 'people'
  const readerToggle = (
    <button
      className="reader-toggle"
      aria-label="收起历史资料"
      title={visualization === 'pillar' ? '收起历史资料，展开时空柱' : '收起历史资料，展开地图'}
      aria-expanded="true"
      onClick={() => {
        setReaderCollapsed(true)
        if (visualization === 'pillar')
          requestAnimationFrame(() =>
            document.querySelector<HTMLButtonElement>('.pillar-reader')?.focus(),
          )
      }}
    >
      <PanelRightClose size={17} />
    </button>
  )
  const recentReading = useMemo(() => readingEntries(progress.recent, allTours), [progress.recent])
  const latest = recentReading.find((entry) => entry.standalone)
  const selectedRecordUrl = tracksActive ? null : recordUrl(selection)
  const renderShell = (content: React.ReactNode) => (
    <div
      className="atlas-app"
      onClick={openTrackLink}
      data-track-detail={trackPage || undefined}
      data-track-mode={trackPage === '' ? 'true' : undefined}
      data-journey={tracksActive || !trail ? undefined : trail.overview ? 'overview' : 'stop'}
      data-mobile-view={mobileView}
      data-reader-collapsed={readerCollapsed}
      data-timeline-compact={!tracksActive && visualization === 'map' && compactTimeline}
      data-focus-mode={focusMode}
      data-visualization={tracksActive ? 'map' : visualization}
      data-reading-detail={!!selection}
      data-canvas-enabled={tracksActive || canvasEnabled}
      data-topic-reading={!tracksActive && (topicReading || !canvasEnabled)}
      data-topic-overview={
        !tracksActive &&
        (topicReading || !canvasEnabled || (tour?.hasChapters && tourState?.step === -1))
      }
    >
      {focusMode && (
        <button
          ref={focusExitRef}
          className="focus-mode-exit"
          aria-label="退出专注模式"
          title="退出专注模式"
          onClick={() => setFocusMode(false)}
        >
          <PanelTopOpen size={20} aria-hidden="true" />
        </button>
      )}
      <header className="topbar" inert={focusMode}>
        <AtlasNavigation
          base={siteBase}
          tracksActive={trackPage === ''}
          visualization={
            trackPage
              ? 'map'
              : !topicReading && canvasEnabled && !tracksActive
                ? visualization
                : undefined
          }
          topicsActive={
            !tracksActive && topicEntrySelected && (mode === 'tours' || !!tour?.hasChapters)
          }
          onHome={goHome}
          onTracks={() =>
            openTrackPage(
              trackPage
                ? (history.state?.trackDirectory ?? trackDirectory.current.href)
                : trackDirectory.current.href,
            )
          }
          onVisualization={switchVisualization}
          onTopics={() => navigateMode('tours')}
        />
        <GlobalSearch
          containerRef={searchRef}
          searchQuery={searchQuery}
          open={searchOpen}
          onOpen={setSearchOpen}
          onChoose={chooseSearchResult}
        />
        <button
          ref={moreButtonRef}
          className="header-more"
          aria-label="更多操作"
          aria-expanded={moreOpen}
          onClick={() => setMoreOpen((value) => !value)}
        >
          <MoreHorizontal size={21} />
        </button>
        <div className={`header-actions ${moreOpen ? 'mobile-open' : ''}`}>
          <DirectoryMenuLink base={siteBase} onNavigate={() => setMoreOpen(false)} />
          <a
            className="icon-button navigation-menu-entry"
            href={siteBase + 'directory/#questions'}
            aria-label="从哪里读起"
            onClick={() => setMoreOpen(false)}
          >
            <BookOpen size={18} aria-hidden="true" />
          </a>
          <button
            className="icon-button navigation-menu-entry"
            aria-label="返回自由探索"
            onClick={returnToExploration}
          >
            <Compass size={18} />
          </button>
          <span className="menu-group-label">显示方式</span>
          <button
            className="icon-button color-mode-menu-entry"
            aria-label={colorMode === 'light' ? '切换到夜间模式' : '切换到白天模式'}
            aria-pressed={colorMode === 'dark'}
            onClick={() => {
              setMoreOpen(false)
              toggleColorMode()
            }}
          >
            {colorMode === 'light' ? (
              <Moon size={18} aria-hidden="true" />
            ) : (
              <Sun size={18} aria-hidden="true" />
            )}
          </button>
          <DisplayControls onAction={() => setMoreOpen(false)} onFocusMode={enterFocusMode} />
          <button
            ref={focusEnterRef}
            className="icon-button focus-mode-enter"
            title="进入专注模式"
            aria-label="进入专注模式"
            onClick={enterFocusMode}
          >
            <PanelTopClose size={18} aria-hidden="true" />
          </button>
          <span className="menu-group-label">阅读与分享</span>
          {selectedRecordUrl && (
            <a
              className="icon-button"
              href={selectedRecordUrl}
              aria-label="打开独立阅读页"
              onClick={(event) => {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
                event.preventDefault()
                setMoreOpen(false)
                window.location.replace(selectedRecordUrl)
              }}
            >
              <BookOpen size={18} aria-hidden="true" />
            </a>
          )}
          <button
            className={`icon-button ${mode === 'saved' ? 'active' : ''}`}
            title="我的阅读：收藏与最近浏览"
            aria-label="我的阅读"
            onClick={() => navigateMode('saved')}
          >
            <Bookmark size={18} />
            {bookmarks.length > 0 && <span className="bookmark-dot" />}
          </button>
          <button
            className="icon-button"
            title="数据与来源"
            aria-label="数据与来源"
            onClick={() => {
              setMoreOpen(false)
              setDialog('sources')
            }}
          >
            <Info size={18} />
          </button>
          <span className="header-separator" />
          <button
            className="share-button"
            aria-label="分享此刻"
            onClick={() => {
              setMoreOpen(false)
              share()
            }}
          >
            <Share2 size={15} />
            <span>分享此刻</span>
          </button>
        </div>
        <button
          className="color-mode-toggle"
          aria-label={colorMode === 'light' ? '切换到夜间模式' : '切换到白天模式'}
          title={colorMode === 'light' ? '切换到夜间模式' : '切换到白天模式'}
          aria-pressed={colorMode === 'dark'}
          onClick={() => {
            setMoreOpen(false)
            toggleColorMode()
          }}
        >
          {colorMode === 'light' ? (
            <Moon size={19} aria-hidden="true" />
          ) : (
            <Sun size={19} aria-hidden="true" />
          )}
        </button>
      </header>

      {content}
      {toast && (
        <div className="toast" role="status">
          <Check size={15} />
          {toast}
        </div>
      )}
      <dialog
        aria-labelledby="info-dialog-title"
        ref={dialogRef}
        className="info-dialog"
        onCancel={() => setDialog(null)}
        onClose={() => moreButtonRef.current?.focus()}
        onClick={(event) => {
          if (event.target === dialogRef.current) setDialog(null)
        }}
      >
        <button
          className="dialog-close icon-button"
          aria-label="关闭对话框"
          onClick={() => setDialog(null)}
        >
          <X size={20} />
        </button>
        {dialog === 'share' ? (
          <>
            <span className="eyebrow">山河纪 · 分享此刻</span>
            <h2 id="info-dialog-title">让朋友看到这段历史</h2>
            <p>复制下面的链接，包含年份、当前档案、探索模式、筛选条件与视野。</p>
            <input
              readOnly
              value={navigation.url()}
              aria-label="分享链接"
              onFocus={(event) => event.target.select()}
            />
          </>
        ) : (
          <>
            <span className="eyebrow">山河纪 · TIME ATLAS</span>
            <h2 id="info-dialog-title">每一次探索，都有出处</h2>
            <p className="dialog-intro">
              在地图上读历史，在时间中看山河。这是一份以中国历史为主、持续整理的交互历史地图。地图来源与内容参考分开标注，帮助你理解资料所能支持的范围。
            </p>
            <a
              className="open-source-link"
              href={projectRepositoryUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <GitHubIcon size={16} />
              <span>项目已开源 · 查看 GitHub</span>
              <ExternalLink size={13} />
            </a>
            <div className="source-grid">
              <a
                href="https://github.com/Seshat-Global-History-Databank/cliopatria"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Compass size={20} />
                <strong>Cliopatria / Seshat</strong>
                <small>历史疆域 · CC BY 4.0</small>
                <p>保留原始适用区间；全球地图按20年分片加载，边界为近似重建。</p>
                <ExternalLink size={14} />
              </a>
              <a
                href="https://www.naturalearthdata.com/about/terms-of-use/"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Globe2 size={20} />
                <strong>Natural Earth</strong>
                <small>自然地理背景 · 公有领域</small>
                <p>海岸线、河流与湖泊为现代地理参照，不是古代自然地理复原。</p>
                <ExternalLink size={14} />
              </a>
              <a href="https://zh.wikisource.org/" target="_blank" rel="noopener noreferrer">
                <BookOpen size={20} />
                <strong>原典与参考文献</strong>
                <small>事件与人物 · 原创中文介绍</small>
                <p>资料整理稿，参考《史记》《三国志》等原典及百科文献，尚未经逐条专家审定。</p>
                <ExternalLink size={14} />
              </a>
              <a
                href="https://www.wikidata.org/wiki/Wikidata:Licensing"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Users size={20} />
                <strong>Wikidata 人物资料</strong>
                <small>结构化身份与生卒年 · CC0</small>
                <p>保存实体版本与来源快照，区分基础人物档案和已核对年谱；不补猜未知年份。</p>
                <ExternalLink size={14} />
              </a>
              <a
                href="https://www.dpm.org.cn/court/lineage/226256.html"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Route size={20} />
                <strong>人物年谱与本人行迹</strong>
                <small>故宫、苏轼年谱、三国志</small>
                <p>箭头表示所选记录的先后，省略中间行程。相关战场或谈判地点不证明本人到访。</p>
                <ExternalLink size={14} />
              </a>
              <a
                href="https://whc.unesco.org/en/list/1442/"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Route size={20} />
                <strong>UNESCO 丝绸之路</strong>
                <small>专题历史联系与节点参考</small>
                <p>图示连接主要历史节点与交流脉络，具体细节可逐站展开阅读。</p>
                <ExternalLink size={14} />
              </a>
            </div>
            <p className="coverage-note">
              当前收录 {dynasties.length} 个中国朝代与政权档案、{journeyByPerson.size} 份详细行迹。
              {people.filter((person) => person.recordKind === 'curated').length}{' '}
              份人物档案有编辑介绍。 简介不等于完整传记，年谱仍按史料逐人核对。
            </p>
            <p className="source-attribution">
              疆域资料：Cliopatria / Seshat，数据编辑 Ed Chalstrey、James Bennett、Erin Mutch
              及项目贡献者。改编说明见处理记录；采用{' '}
              <a
                href="https://creativecommons.org/licenses/by/4.0/"
                target="_blank"
                rel="noopener noreferrer"
              >
                CC BY 4.0
              </a>
              。
            </p>
            <div className="dialog-note">
              <Info size={17} />
              <div>
                <strong>如何阅读这张地图</strong>
                <p>
                  时间轴分期用于导航，不等于每个政权的确切存续期。部分地区尚无合适资料，缺少图层不表示无人居住或没有历史。生卒年、日期与地点的争议在相关档案中注明。
                </p>
              </div>
            </div>
            <div className="dialog-stats">
              <span>
                <strong>{events.length}</strong>历史事件
              </span>
              <span>
                <strong>{people.length}</strong>人物档案
              </span>
              <span>
                <strong>{readingArticles.length}</strong>专题文章
              </span>
              <span>
                <strong>{periods.length}</strong>历史时期
              </span>
            </div>
            <a
              className="provenance-link"
              href={`${import.meta.env.BASE_URL}data/provenance.json`}
              target="_blank"
              rel="noopener noreferrer"
            >
              查看数据版本与处理记录
              <ExternalLink size={13} />
            </a>
            <a
              className="provenance-link"
              href={`${import.meta.env.BASE_URL}data/content-provenance.json`}
              target="_blank"
              rel="noopener noreferrer"
            >
              人物来源快照与版本 <ExternalLink size={13} />
            </a>
            <a
              className="provenance-link"
              href={`${import.meta.env.BASE_URL}data/coverage.json`}
              target="_blank"
              rel="noopener noreferrer"
            >
              查看资料覆盖核对 <ExternalLink size={13} />
            </a>
            <a
              className="provenance-link"
              href={`${import.meta.env.BASE_URL}data/research-index.json`}
              target="_blank"
              rel="noopener noreferrer"
            >
              参考资料抓取时间与来源索引 <ExternalLink size={13} />
            </a>
          </>
        )}
      </dialog>
    </div>
  )
  function renderHistoryMap(track?: HistoryTrackLayer, mapYear?: number) {
    if (track) {
      const route = track.routes.find((item) => item.id === track.activeRouteId)
      const station = route?.stops[track.selected]
      trackContext.current = { year: station?.year, coordinates: station?.coordinates }
    }
    return (
      <HistoryMap
        colorMode={colorMode}
        track={track}
        wrapLongitude
        year={clampYear(mapYear ?? year)}
        journeyTerritoryYear={track ? undefined : journeyTerritoryYear}
        events={track ? emptyTrackEvents : mapEvents}
        showCities={!track && showCities}
        showEvents={!track && showEvents}
        showRoutes={showRoutes}
        hiddenPolities={hiddenPolities}
        selection={selection}
        focus={focus}
        initialCamera={camera ?? initialCamera}
        onSelect={(next) => {
          if (!track) return selectMap(next)
          const dest = recordUrl(next)
          if (dest) window.location.assign(dest)
          else if (next.type === 'polity' && mapYear !== undefined)
            window.location.assign(
              siteBase + '#' + new URLSearchParams({ year: String(mapYear), polity: next.id }),
            )
        }}
        onPolities={onPolities}
        onLoadState={setMapLoadState}
        onReferenceCoverage={onReferenceCoverage}
        onBounds={setMapBounds}
        onCamera={onCamera}
        onTopicFocusSettled={setSettledTopicFocus}
        compareYear={compareYear}
        trail={trail}
        topicSteps={tour?.hasChapters ? tour.steps : undefined}
        journeyResetToken={journeyResetToken}
        playing={playing}
        speed={speed}
        followSpotlight={playing || liveReading}
        spotlightId={
          !trail && !tour
            ? selection?.type === 'event' && !playing && !playbackReading
              ? selection.id
              : currentYearEvents[0]?.id
            : undefined
        }
        onJourneyArrival={(id) => {
          const node = personJourney?.nodes.find((item) => item.id === id)
          if (!node) return
          setYear(node.year)
          setTrailPoint(node.id)
          if (node.id === personJourney?.nodes.at(-1)?.id) setPlaying(false)
        }}
        onJourneyNode={selectJourneyNode}
      />
    )
  }
  if (trackPage === '')
    return renderShell(
      <CanvasBoundary onRetry={reloadCanvas}>
        <Suspense
          fallback={
            <p className="track-launch-status" role="status">
              正在打开轨迹…
            </p>
          }
        >
          <TrackDirectory />
        </Suspense>
      </CanvasBoundary>,
    )
  return renderShell(
    <>
      <main className="map-shell">
        {trackPage && readerCollapsed && (
          <button className="track-expand-reader" onClick={() => setReaderCollapsed(false)}>
            展开轨迹资料
          </button>
        )}
        {trackPage && (
          <CanvasBoundary onRetry={reloadCanvas}>
            <Suspense fallback={<p role="status">正在打开轨迹…</p>}>
              <TrackWorkspace
                key={trackEntry}
                slug={trackPage}
                panel={trackPanel}
                returnLink={recordReturnLink}
                readerToggle={readerToggle}
                onLayer={setTrackView}
                onExplore={(at, point) => leaveTrack('map', at, point)}
              />
            </Suspense>
          </CanvasBoundary>
        )}
        {!trackPage && visualization === 'pillar' && focusMode && (
          <div
            className="visualization-switch pillar-focus-navigation"
            role="group"
            aria-label="画布模式切换"
          >
            <button onClick={() => switchVisualization('map')}>
              <MapIcon size={15} />
              <span>地图</span>
            </button>
          </div>
        )}
        {!trackPage && (
          <h1 className="map-heading">
            {tour?.name ?? trail?.name ?? selectedPlace?.name ?? period.name} ·{' '}
            {trail?.overview ? '生平行迹' : formatYear(year)}
          </h1>
        )}
        {!trackPage && trail && (
          <div className="journey-toolbar">
            <div className="journey-map-context">
              {recordReturnLink || (
                <a
                  className="journey-directory-link"
                  href={trackDirectory.current.href}
                  aria-label="返回轨迹目录"
                  title="返回轨迹目录"
                >
                  <ArrowLeft size={16} aria-hidden="true" />
                </a>
              )}
              <strong>{trail.name}行迹</strong>
              {journeyMapLabel && <span>{journeyMapLabel}</span>}
              <small className="journey-map-note">虚线表示记录先后</small>
            </div>
            <div className="journey-map-actions">
              <button aria-label="查看人物行迹全貌" onClick={showJourneyOverview}>
                <Route size={14} />
                看全程
              </button>
              {!trail.overview && (
                <label>
                  <input
                    type="checkbox"
                    checked={showFutureJourney}
                    onChange={(event) => setShowFutureJourney(event.target.checked)}
                  />
                  <span>显示后续记录</span>
                </label>
              )}
              <button
                aria-label="结束人物轨迹"
                title="结束行迹"
                onClick={() => {
                  if (recordReturnLink) {
                    returnToTrackRecord()
                    return
                  }
                  setTrailPerson(null)
                  setTrailPoint(null)
                  setPlaying(false)
                }}
              >
                <X size={14} />
                <span>结束行迹</span>
              </button>
            </div>
          </div>
        )}
        {!trackPage && visualization === 'map' && selectedEvent && selectedEventYear > MAX_YEAR && (
          <div className="map-context-note" role="note" aria-label="地图年代说明">
            <Info size={16} aria-hidden="true" />
            <span>
              地点参照 · 事件 {selectedEventYear} 年 / 地图 {year} 年
            </span>
          </div>
        )}
        <div className="map-stage">
          {(trackPage || (!topicReading && canvasEnabled)) && (
            <CanvasBoundary key={trackPage ? 'map' : visualization} onRetry={reloadCanvas}>
              <Suspense
                fallback={
                  <div className="map-loading" role="status">
                    {visualization === 'pillar' ? '正在展开时空柱…' : '正在载入历史地图…'}
                  </div>
                }
              >
                {!trackPage && visualization === 'pillar' ? (
                  <TimePillar
                    lifePerson={lifePerson}
                    lifeStop={lifeStop}
                    era={era}
                    lifeStops={lifeStops}
                    lifeEvents={lifeEvents}
                    lifeView={lifePerson ? lifeView : 'era'}
                    onChronologySelect={setLifeStop}
                    onLifeView={(value) => {
                      if (lifeView === value) return
                      rememberView()
                      setPlaying(false)
                      setPlaybackReading(false)
                      setSelection(null)
                      setMode('events')
                      setLifeView(value)
                      if (value !== 'chronology' && era) {
                        setYear(era.year)
                        setPillarSpan(era.span)
                      }
                    }}
                    onChoosePerson={(person, nextEra) => {
                      rememberView()
                      setPlaying(false)
                      setPlaybackReading(false)
                      setTourState(null)
                      setArticleId(null)
                      setTrailPerson(null)
                      setSelection(null)
                      setMode('events')
                      setSidebarFirstEvent(undefined)
                      setScope('period')
                      setCategory('全部')
                      setExploration(emptyExploration)
                      setPillarSide('compare')
                      setPillarRegion('all')
                      setYear(nextEra.year)
                      setPillarSpan(nextEra.span)
                      setLifeStop('')
                      if (!lifePerson) setLifeView('era')
                      setLifeId(person.id)
                    }}
                    onLifeFocus={focusLifeStop}
                    onExitLife={() => {
                      rememberView()
                      setLifeId(null)
                      setPlaying(false)
                    }}
                    focused={focusMode}
                    year={year}
                    span={pillarSpan}
                    side={pillarSide}
                    region={pillarRegion}
                    category={category}
                    events={explorationEvents}
                    allCategoryEvents={allCategoryEvents}
                    hasSpatialFilter={!!exploration.place || !!exploration.bounds}
                    onClearSpatial={() => {
                      setSidebarFirstEvent(undefined)
                      setExploration((old) => ({ ...old, place: '', bounds: null }))
                      setPlaying(false)
                    }}
                    selectedId={selection?.type === 'event' ? selection.id : undefined}
                    playing={playing}
                    range={exploration.range}
                    onNavigate={(value, span) => {
                      setLifeStop('')
                      setYear(clampPillarYear(value))
                      setPillarSpan(span)
                      setPlaying(false)
                      setPlaybackReading(false)
                    }}
                    onPause={() => setPlaying(false)}
                    onBrowseStart={() => {
                      setLifeStop('')
                      setTourState(null)
                      setTrailPerson(null)
                      setPlaying(true)
                      setPlaybackReading(false)
                      setSelection(null)
                      setMode('events')
                    }}
                    onBrowseNavigate={(value, span) => {
                      setYear(clampPillarYear(value))
                      setPillarSpan(span)
                    }}
                    onSide={(value) => {
                      setSidebarFirstEvent(undefined)
                      setPillarSide(value)
                      setPlaying(false)
                    }}
                    onRegion={(value) => {
                      setSidebarFirstEvent(undefined)
                      setPillarRegion(value)
                      setPlaying(false)
                    }}
                    onCategory={(value) => {
                      setSidebarFirstEvent(undefined)
                      setCategory(value)
                      setPlaying(false)
                    }}
                    onRange={(range) => {
                      setSidebarFirstEvent(undefined)
                      setExploration((old) => ({ ...old, range }))
                      setPlaying(false)
                    }}
                    onEvent={(id) => {
                      openEvent(id, false, false, true)
                      if (lifePerson && lifeEvents.has(id)) setLifeStop('event:' + id)
                    }}
                    readerCollapsed={readerCollapsed}
                    onToggleReader={() => {
                      setReaderCollapsed(false)
                      requestAnimationFrame(() =>
                        document.querySelector<HTMLButtonElement>('.reader-toggle')?.focus(),
                      )
                    }}
                  />
                ) : (
                  renderHistoryMap(
                    trackPage ? trackMap?.layer : undefined,
                    trackPage ? trackMap?.year : undefined,
                  )
                )}
              </Suspense>
            </CanvasBoundary>
          )}
          {!trackPage && visualization === 'map' && compareYear !== null && (
            <div className="comparison-controls" ref={comparisonControlsRef}>
              <form
                onSubmit={(event) => {
                  event.preventDefault()
                  submitComparison()
                }}
              >
                <span>
                  {year <= TERRITORY_MAX_YEAR && <i className="current-key" />}
                  当前 {compactYear(year)}年
                </span>
                <label>
                  {referenceCoverage === 'visible' && <i className="reference-key" />}
                  参考{' '}
                  <input
                    type="number"
                    aria-label="输入参考年份"
                    aria-invalid={!!compareError}
                    aria-describedby={compareError ? 'comparison-error' : undefined}
                    min={MIN_YEAR}
                    max={MAX_YEAR}
                    value={compareDraft}
                    onChange={(event) => setCompareDraft(event.target.value)}
                  />
                </label>
                <button type="submit">对照</button>
                <button type="button" aria-label="关闭年份对比" onClick={toggleComparison}>
                  <X size={15} />
                </button>
              </form>
              <p>
                {referenceNote} ·{' '}
                {worldBrowsing ? worldPeriodAt(compareYear).name : periodAt(compareYear).name}
              </p>
              <button className="comparison-read-button" onClick={() => navigateMode('comparison')}>
                解读这段变化 <ArrowRight size={13} />
              </button>
              {compareError && (
                <p id="comparison-error" role="alert" className="compare-error">
                  {compareError}
                </p>
              )}
            </div>
          )}
          {!trackPage && tourState && tour && (
            <div className="tour-banner">
              <span className="tour-number">
                {tourState.step < 0 ? '导读' : String(tourState.step + 1).padStart(2, '0')}
                {tourState.step >= 0 && (
                  <small>/{String(tour.steps.length).padStart(2, '0')}</small>
                )}
              </span>
              <div>
                <span className="eyebrow">正在探索</span>
                <strong>{tour.name}</strong>
              </div>
              <div className="tour-navigation">
                <button
                  disabled={tourState.step <= (tour.hasChapters ? -1 : 0)}
                  aria-label="导览上一步"
                  onClick={() => tourStep(-1)}
                >
                  <ArrowLeft size={16} />
                </button>
                <button className="tour-next" onClick={() => tourStep(1)}>
                  {tourState.step < 0
                    ? '开始学习'
                    : tourState.step === tour.steps.length - 1
                      ? '完成旅程'
                      : '下一站'}
                  <ArrowRight size={14} />
                </button>
                <button aria-label="退出导览" onClick={stopTour}>
                  <X size={16} />
                </button>
              </div>
              <div
                className="tour-progress"
                style={{ width: `${((tourState.step + 1) / tour.steps.length) * 100}%` }}
              />
            </div>
          )}
          {!trackPage && (
            <div className="map-bottom-left">
              <div className="map-tools-row" ref={mapToolsRef}>
                <div className="layer-button-wrap">
                  {silkRoadGuide && visualization === 'map' && (
                    <div className="route-note" data-inactive={!showRoutes || undefined}>
                      {showRoutes ? (
                        <>
                          陆上丝路<span>节点连接</span>示意
                        </>
                      ) : (
                        '本年未显示陆路'
                      )}
                    </div>
                  )}
                  <button
                    className={`layers-button ${layersOpen ? 'active' : ''}`}
                    onClick={() => setLayersOpen((v) => !v)}
                    aria-expanded={layersOpen}
                    aria-controls={layersOpen ? 'map-layers' : undefined}
                  >
                    <Layers size={16} />
                    地图图层
                    <ChevronRight size={12} />
                  </button>
                  {layersOpen && (
                    <div
                      id="map-layers"
                      role="group"
                      aria-label="地图图层"
                      className="layers-popover"
                      ref={layersPopoverRef}
                    >
                      <span className="eyebrow">地图图层</span>
                      {[
                        ['历史事件', showEvents, () => setShowEvents((v) => !v)],
                        ['城市与都城', showCities, () => setShowCities((v) => !v)],
                      ].map(([label, active, toggle]) => (
                        <button
                          key={String(label)}
                          role="switch"
                          aria-checked={Boolean(active)}
                          onClick={toggle as () => void}
                        >
                          <span>{label as string}</span>
                          <span className={`switch ${active ? 'on' : ''}`}>
                            <i />
                          </span>
                        </button>
                      ))}
                      <small>✦ 表示本版收录的都城</small>
                      <div className="layer-polities" aria-label="全部政权图层">
                        {polities.map((item) => (
                          <button
                            key={item.name}
                            aria-pressed={!hiddenPolities.includes(item.name)}
                            onClick={() =>
                              setHiddenPolities((items) =>
                                items.includes(item.name)
                                  ? items.filter((name) => name !== item.name)
                                  : [...items, item.name],
                              )
                            }
                          >
                            <span>
                              <i style={{ background: item.color }} />
                              {layerCaption(item)}
                            </span>
                            {!hiddenPolities.includes(item.name) && <Check size={13} />}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                {visualization === 'map' && focusMode && (
                  <div
                    className="visualization-switch map-mode-shortcut"
                    role="group"
                    aria-label="画布模式切换"
                  >
                    <button onClick={() => switchVisualization('pillar')} title="切换到时空柱">
                      <Layers3 size={15} />
                      <span>时空柱</span>
                      <ArrowRight size={14} />
                    </button>
                  </div>
                )}
              </div>
              <div className="map-legend" aria-label="政权图例" hidden={trail?.overview}>
                {(year <= TERRITORY_MAX_YEAR ? polities : [])
                  .filter((item) => !mapBounds || insideBounds(item.label, mapBounds))
                  .sort((a, b) =>
                    worldBrowsing
                      ? Number(!!worldPolityForMap(b.name, year)) -
                          Number(!!worldPolityForMap(a.name, year)) || b.area - a.area
                      : 0,
                  )
                  .filter((item) => item.nameZh !== item.name || item.area > 90)
                  .slice(0, 7)
                  .map((item) => (
                    <button
                      key={item.name}
                      className={hiddenPolities.includes(item.name) ? 'hidden-polity' : ''}
                      aria-pressed={!hiddenPolities.includes(item.name)}
                      title={`显示或隐藏 ${layerCaption(item)}`}
                      onClick={() =>
                        setHiddenPolities((items) =>
                          items.includes(item.name)
                            ? items.filter((name) => name !== item.name)
                            : [...items, item.name],
                        )
                      }
                    >
                      <span style={{ background: item.color }} />
                      {layerCaption(item)}
                    </button>
                  ))}
                {(year > TERRITORY_MAX_YEAR || polities.length === 0) && (
                  <span className="legend-empty">
                    {mapLoadState === 'loading'
                      ? '正在读取地图资料'
                      : mapLoadState === 'error'
                        ? '地图资料加载失败，可在地图中重试'
                        : year > TERRITORY_MAX_YEAR
                          ? '地点与事件 · 疆界待补'
                          : '这一年暂无可用疆域轮廓。'}
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      </main>

      {!tracksActive &&
        visualization === 'map' &&
        !playing &&
        !focusMode &&
        year >= -475 &&
        year <= TERRITORY_MAX_YEAR &&
        compareYear === null &&
        !selection &&
        !lifeId &&
        !articleId &&
        !tourState &&
        mode === 'events' &&
        (latest ? (
          <a className="home-resume" href={latest.hash}>
            <span>继续上次阅读</span>
            <strong>{latest.title}</strong>
            <ArrowRight size={16} />
          </a>
        ) : (
          !initial.contextHash &&
          year === defaultPreferences.year &&
          !layersOpen &&
          !explorationOpen &&
          !searchOpen &&
          !moreOpen && <ReadingHint base={siteBase} />
        ))}

      <div
        className="story-panel"
        role={!trackPage && (topicReading || !canvasEnabled) ? 'main' : 'complementary'}
        aria-label="历史内容"
      >
        <MobileSheetHandle
          view={mobileView}
          title={
            (trackPage ? trackMap?.sheetTitle : undefined) ??
            selectedEvent?.title ??
            selectedPerson?.name ??
            selectedPlace?.name ??
            selectedDynasty?.name ??
            selectedPolity?.nameZh ??
            tour?.name ??
            (mode === 'events' && visualization === 'map'
              ? `${exploration.range ? '所选时段' : period.short} · ${filteredEvents.length} 件史事`
              : '历史资料')
          }
          panelRef={panelRef}
          onView={changeMobileView}
        />
        {archiveTabsVisible && (
          <div className="panel-toolbar">
            <div className="panel-tabs">
              <button
                className={!trackPage && displayedPanel === 'events' ? 'active' : ''}
                aria-pressed={!trackPage && displayedPanel === 'events'}
                onClick={() => navigateMode('events')}
              >
                <Flag size={14} />
                事件
              </button>
              <button
                className={!trackPage && displayedPanel === 'people' ? 'active' : ''}
                aria-pressed={!trackPage && displayedPanel === 'people'}
                onClick={() => navigateMode('people')}
              >
                <Users size={14} />
                人物
              </button>
              <button
                className={!trackPage && displayedPanel === 'dynasties' ? 'active' : ''}
                aria-pressed={!trackPage && displayedPanel === 'dynasties'}
                onClick={() => navigateMode('dynasties')}
              >
                <BookOpen size={14} />
                {worldBrowsing ? '政权' : '朝代'}
              </button>
              <button
                className={!trackPage && displayedPanel === 'places' ? 'active' : ''}
                aria-pressed={!trackPage && displayedPanel === 'places'}
                onClick={() => navigateMode('places')}
              >
                <MapPin size={14} />
                地点
              </button>
            </div>
            {readerToggle}
          </div>
        )}
        {!trackPage && playbackReading && !trail && !tour && (
          <div className="playback-reading-toggle">
            <span>{followYear ? '随年份阅读' : '已固定阅读'}</span>
            <button
              aria-pressed={!followYear}
              disabled={followYear && !currentYearEvents.length}
              onClick={() => {
                if (followYear && currentYearEvents[0])
                  setSelection({ type: 'event', id: currentYearEvents[0].id })
                setFollowYear((v) => !v)
              }}
            >
              <Pin size={12} />
              {followYear ? '固定阅读' : '跟随年份'}
            </button>
          </div>
        )}
        <div
          id="history-reading-content"
          data-topic-directory={(!tracksActive && topicReading && !readingArticle) || undefined}
          className="panel-scroll"
          ref={bindReadingPanel}
          onScroll={trackPage ? undefined : navigation.save}
        >
          {!trackPage &&
            !articleId &&
            location.pathname === siteBase &&
            trail &&
            visualization !== 'pillar' && <QuestionTrail />}
          {trackPage ? null : liveReading ? (
            <section className="live-reading" aria-label="当前年份的历史事件">
              <span className="eyebrow">
                {playing ? '正在播放' : '已暂停'} · {formatYear(year)}
              </span>
              <h2>{currentYearEvents[0]?.title ?? '这一年，暂未收录新事件'}</h2>
              {currentYearEvents[0] ? (
                <>
                  <p className="live-date">
                    {formatEventDate(currentYearEvents[0])} · {currentYearEvents[0].location}
                  </p>
                  <p>{currentYearEvents[0].summary}</p>
                  <p>{liveEvent?.details?.[0]}</p>
                  <button
                    className="live-read-more"
                    onClick={() => openEvent(currentYearEvents[0].id)}
                  >
                    暂停并阅读全文 <ChevronRight size={14} />
                  </button>
                  <ReadingStatus {...liveEventReading} />
                  <Sources sources={liveEvent.sources} />
                  {currentYearEvents.length > 1 && (
                    <>
                      <h3>同时期的其他记录 · {currentYearEvents.length - 1}</h3>
                      {currentYearEvents.slice(1).map(eventCard)}
                    </>
                  )}
                </>
              ) : (
                <p>
                  新的已收录事件出现时，这里会随年份更新；你也可以使用时间轴的“下一个历史事件”跳到下一处节点。
                </p>
              )}
            </section>
          ) : (
            <>
              {selection && !readingArticle && (
                <div className="detail-navigation">
                  <button onClick={back}>
                    <ArrowLeft size={14} />
                    {navigation.previous?.trailPerson
                      ? `返回${personById.get(navigation.previous.trailPerson)?.name ?? '人物'}行迹`
                      : navigation.previous?.selection?.type === 'dynasty'
                        ? '返回朝代'
                        : navigation.previous?.selection?.type === 'person'
                          ? '返回人物'
                          : navigation.previous?.selection?.type === 'event'
                            ? '返回事件'
                            : navigation.previous?.selection?.type === 'place'
                              ? '返回地点'
                              : navigation.previous?.mode === 'saved'
                                ? '返回收藏'
                                : navigation.previous?.mode === 'comparison'
                                  ? '返回对比'
                                  : tour?.hasChapters
                                    ? '返回专题'
                                    : '返回列表'}
                  </button>
                  <div>{selection.type !== 'polity' && saveButton(selection)}</div>
                </div>
              )}
              {readingArticle ? (
                <WorkspaceTopicPanel
                  key={readingArticle.id}
                  request={articleTarget}
                  topic={readingArticle}
                  eventById={eventById}
                  onEvent={openTopicEvent}
                  progress={
                    readingArticle.guideId ? progress.topics[readingArticle.guideId] : undefined
                  }
                  onResume={
                    readingArticle.guideId ? () => resumeTopic(readingArticle.guideId!) : undefined
                  }
                  panelRef={panelRef}
                  onLibrary={() => {
                    if (
                      navigation.previous?.mode === 'tours' &&
                      !navigation.previous.articleId &&
                      !navigation.previous.tourState &&
                      !navigation.previous.selection
                    )
                      back()
                    else navigateMode('tours')
                  }}
                  bookmarked={bookmarks.includes(`topic:${readingArticle.id}`)}
                  onBookmark={() => {
                    if (!toggleSaved(`topic:${readingArticle.id}`))
                      setToast('浏览器无法保存，收藏变更只在本页有效。')
                  }}
                  onShare={share}
                  onMapOverview={
                    readingArticle.mapOverview && readingArticle.guideId
                      ? openTopicOverview
                      : undefined
                  }
                />
              ) : tour?.hasChapters && tourState?.step === -1 ? (
                <article className="topic-map-summary">
                  <span className="eyebrow">历史专题 · 地点一览</span>
                  <h2>{tour.name}</h2>
                  <p>{tour.description}</p>
                  {tour.steps.some((id) => eventById.get(id)!.year > MAX_YEAR) && (
                    <p className="topic-reading-help">
                      地点按相关史事定位。{MAX_YEAR}年后的史事可在时空柱中查看。
                    </p>
                  )}
                  <button
                    className="outline-action"
                    onClick={() => {
                      openArticle(tour.id)
                    }}
                  >
                    <BookOpen size={16} />
                    返回专题文章
                    <ArrowRight size={15} />
                  </button>
                  <button className="outline-action" onClick={() => openTourChapter(0)}>
                    <Compass size={16} />
                    开始地图学习
                    <ArrowRight size={15} />
                  </button>
                </article>
              ) : selectedPlace ? (
                <>
                  <PlacePanel
                    key={selectedPlace.id}
                    place={selectedPlace}
                    period={archiveFilters.period}
                    onPeriod={(period) => setArchiveFilters((old) => ({ ...old, period }))}
                    events={events}
                    people={personById}
                    journeys={[...journeyByPerson.values()]}
                    onEvent={openEvent}
                    onPerson={(id) => openPerson(id, { type: 'place', id: selectedPlace.id })}
                    onLocate={() => {
                      switchVisualization('map')
                      setFocus({
                        coordinates: selectedPlace.coordinates,
                        zoom: 5,
                        token: Date.now(),
                      })
                    }}
                  />
                  <TrackReadingLinks
                    label="从这里看轨迹"
                    links={linksToTracks('place', selectedPlace.id, siteBase)}
                  />
                </>
              ) : selectedEvent ? (
                <article className="event-detail">
                  <div className="detail-kicker">
                    <span className="category-badge">
                      <span style={{ background: categoryColors[selectedEvent.category] }} />
                      {selectedEvent.category}
                    </span>
                    <span>{formatEventDate(selectedEvent)}</span>
                  </div>
                  <h2>{selectedEvent.title}</h2>
                  <p className="detail-location">
                    <MapPin size={14} />
                    {selectedEvent.location}
                  </p>
                  <p className="detail-lead">{selectedEvent.summary}</p>
                  {visualization === 'map' && selectedEventYear > MAX_YEAR && (
                    <p className="evidence-note modern-map-note" role="note">
                      {selectedEvent.endYear ? '时空柱观察年份为' : '本事件发生于'}
                      {selectedEventYear}年。当前地图为{year}年的地点参照。
                    </p>
                  )}
                  <button
                    className="event-map-link"
                    onClick={() => {
                      rememberView()
                      setCanvasEnabled(true)
                      setTopicEntrySelected(false)
                      const nextMode = visualization === 'pillar' ? 'map' : 'pillar'
                      const at = selectedEventYear
                      if (nextMode === 'map') {
                        setLifeId(null)
                        setYear(clampYear(at))
                        setExploration((old) =>
                          old.range &&
                          (old.range[1] > MAX_YEAR || at < old.range[0] || at > old.range[1])
                            ? { ...old, range: null }
                            : old,
                        )
                        if (at > MAX_YEAR) setToast(`地图已切回${MAX_YEAR}年供地点参考。`)
                      } else {
                        if (at > MAX_YEAR) setYear(clampPillarYear(at))
                        restorePillarRange(at)
                      }
                      setScope(readScopePreferences(initial.preferences.scope)[nextMode])
                      setVisualization(nextMode)
                      setPlaying(false)
                      setFocus({
                        coordinates: selectedEvent.coordinates,
                        zoom: 4.6,
                        token: Date.now(),
                      })
                      setMobileView('split')
                    }}
                  >
                    {visualization === 'pillar' ? <MapIcon size={15} /> : <Layers3 size={15} />}
                    {visualization === 'pillar' ? '在地图中查看' : '在时空柱中对照'}
                  </button>
                  <div className="detail-rule" />
                  {(selectedEvent.dateNote || visibleLocationNote(selectedEvent.locationNote)) && (
                    <div className="evidence-note">
                      <Info size={14} />
                      <div>
                        {selectedEvent.dateNote && <p>{selectedEvent.dateNote}</p>}
                        {visibleLocationNote(selectedEvent.locationNote) && (
                          <p>{visibleLocationNote(selectedEvent.locationNote)}</p>
                        )}
                      </div>
                    </div>
                  )}
                  {tour?.hasChapters && tourState && tourState.step >= 0 && (
                    <section className="topic-chapter-context">
                      <span className="eyebrow">
                        {tour.name} · 第 {tourState.step + 1} / {tour.steps.length} 章
                      </span>
                      <TopicChapterText guideId={tour.id} step={tourState.step} />
                      <div className="topic-chapter-links">
                        {!canvasEnabled ? (
                          <button
                            onClick={() => {
                              rememberView()
                              switchVisualization(visualization)
                              if (visualization === 'map') fitTopicMap()
                            }}
                          >
                            {visualization === 'map' ? '在地图中查看' : '在时空柱中对照'}
                          </button>
                        ) : (
                          visualization === 'map' && (
                            <button onClick={() => fitTopicMap()}>重新定位专题地点</button>
                          )
                        )}
                        <button onClick={() => openTourChapter(-1)}>专题导读与目录</button>
                        {(!canvasEnabled || visualization === 'pillar') && (
                          <>
                            <button
                              aria-label="专题上一章"
                              disabled={tourState.step === 0}
                              onClick={() => tourStep(-1)}
                            >
                              上一章
                            </button>
                            <button
                              className="tour-next"
                              aria-label={
                                tourState.step < tour.steps.length - 1 ? '专题下一章' : undefined
                              }
                              onClick={() => tourStep(1)}
                            >
                              {tourState.step === tour.steps.length - 1 ? '完成旅程' : '下一章'}
                            </button>
                            <button onClick={stopTour}>退出导览</button>
                          </>
                        )}
                        <button
                          className="chapter-read"
                          aria-pressed={!!progress.topics[tour.id]?.read.includes(tourState.step)}
                          onClick={markChapterRead}
                        >
                          {progress.topics[tour.id]?.read.includes(tourState.step)
                            ? '本章已读 · 取消标记'
                            : '标记本章已读'}
                        </button>
                      </div>
                    </section>
                  )}
                  <ReadingStatus {...eventReading} />
                  {selectedEvent.narrative && (
                    <EventNarrative narrative={selectedEvent.narrative} />
                  )}
                  {!selectedEvent.narrative && selectedEvent.details && (
                    <section className="detail-section event-narrative">
                      <span className="section-number">01</span>
                      <h3>事情是怎样发生的？</h3>
                      {selectedEvent.details.map((text, index) => (
                        <p key={index}>{text}</p>
                      ))}
                    </section>
                  )}
                  {!selectedEvent.narrative && eventReading.record && (
                    <>
                      <div className="detail-section">
                        <span className="section-number">
                          {selectedEvent.details ? '02' : '01'}
                        </span>
                        <h3>当时是什么局势？</h3>
                        <p>{selectedEvent.background}</p>
                      </div>
                      <div className="detail-section">
                        <span className="section-number">
                          {selectedEvent.details ? '03' : '02'}
                        </span>
                        <h3>它改变了什么？</h3>
                        <p>{selectedEvent.impact}</p>
                      </div>
                    </>
                  )}
                  <EventTopicPaths
                    paths={topicPathsByEvent.get(selectedEvent.id) ?? []}
                    activeTopicId={tour?.id}
                    onRead={resumeTopic}
                  />
                  <TrackReadingLinks
                    label="在地图上接着看"
                    links={linksToTracks('event', selectedEvent.id, siteBase)}
                  />
                  {relatedEvents.length > 0 && (
                    <section className="event-relations" aria-labelledby="event-relations-heading">
                      <h3 id="event-relations-heading">相关事件</h3>
                      <ul role="list">
                        {relatedEvents.map((relation, index) => (
                          <li key={`${relation.event.id}-${index}`}>
                            <ReadingLink
                              href={eventUrl(relation.event.id)}
                              onNavigate={() => openEvent(relation.event.id)}
                            >
                              <span className="event-relation-meta">
                                {relation.label} · {formatEventDate(relation.event)}
                              </span>
                              <strong>{relation.event.title}</strong>
                              {relation.note && <small>{relation.note}</small>}
                              <ChevronRight size={15} aria-hidden="true" />
                            </ReadingLink>
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}
                  {selectedEvent.people.length > 0 && (
                    <div className="related-people">
                      <h3>
                        故事中的人物<span>{selectedEvent.people.length}</span>
                      </h3>
                      {selectedEvent.people.map((id) => {
                        const person = personById.get(id)!
                        return (
                          <Fragment key={id}>
                            <ReadingLink
                              href={personUrl(id)}
                              data-participant={id}
                              onNavigate={() =>
                                openPerson(id, { type: 'event', id: selectedEvent.id })
                              }
                            >
                              <Avatar id={id} />
                              <span>
                                <strong>{person.name}</strong>
                                <small>{selectedEvent.peopleNotes?.[id] ?? person.role}</small>
                              </span>
                              <ChevronRight size={14} />
                            </ReadingLink>
                            <RoleSources
                              label={person.name}
                              sources={selectedEvent.roleSources?.[id]}
                            />
                          </Fragment>
                        )
                      })}
                    </div>
                  )}
                  {places.some((place) => eventAtPlace(selectedEvent, place)) && (
                    <section className="related-places">
                      <h3>继续探索这个地方</h3>
                      {places
                        .filter((place) => eventAtPlace(selectedEvent, place))
                        .map((place) => (
                          <ReadingLink
                            href={placeUrl(place.id)}
                            className="outline-action"
                            key={place.id}
                            onNavigate={() => openPlace(place.id)}
                          >
                            <MapPin size={15} />
                            {place.name} · 历代记录
                            <ArrowRight size={14} />
                          </ReadingLink>
                        ))}
                    </section>
                  )}
                  <Sources sources={selectedEvent.sources} />
                  <button
                    className="outline-action"
                    onClick={() => exploreEventYear(selectedEvent, selectedEventYear)}
                  >
                    <Compass size={16} />
                    {selectedEventYear > MAX_YEAR ? '回到这一年的时空柱' : '回到这一年的地图'}
                    <ArrowRight size={14} />
                  </button>
                </article>
              ) : selectedPerson ? (
                <article
                  className={`person-detail ${trail?.personId === selectedPerson.id ? 'journey-open' : ''}`}
                >
                  <div className="person-hero">
                    <Avatar id={selectedPerson.id} size="large" />
                    <span className="eyebrow">人物档案</span>
                    <h2>
                      {selectedPerson.name}
                      {selectedPerson.courtesy && <small>字 {selectedPerson.courtesy}</small>}
                    </h2>
                    <p>
                      {lifeDates(selectedPerson)} <span>·</span> {selectedPerson.role}
                    </p>
                  </div>
                  {selectedPerson.lifeDateNote && (
                    <p className="person-date-note">{selectedPerson.lifeDateNote}</p>
                  )}
                  <ReadingStatus {...personReading} />
                  {trail?.personId !== selectedPerson.id && (
                    <ReadingText
                      className="detail-lead person-biography"
                      text={selectedPerson.biography}
                    />
                  )}
                  {selectedPerson.id === 'kangxi' &&
                    Object.values(kangxiViews).map((view) => (
                      <a key={view.hash} className="outline-action" href={siteBase + view.hash}>
                        {view.title} · {view.sub} <ArrowRight size={14} />
                      </a>
                    ))}
                  {selectedEra && !trail && (
                    <a
                      className="outline-action person-era-action"
                      href={personEraUrl(siteBase, selectedPerson.id, selectedEra)}
                    >
                      看人物生活的时代 · 时空柱 <ArrowRight size={14} />
                    </a>
                  )}
                  {trail?.personId !== selectedPerson.id && (
                    <>
                      <PersonPair
                        id={selectedPerson.id}
                        onPerson={openPerson}
                        onEvent={openEvent}
                      />
                      <PersonFurtherReading person={selectedPerson} />
                    </>
                  )}
                  <TrackReadingLinks
                    label="相关航程"
                    links={linksToTracks('person', selectedPerson.id, siteBase)}
                  />
                  {journeyByPerson.has(selectedPerson.id) &&
                  !(trail?.personId === selectedPerson.id) ? (
                    <>
                      <p className="person-record-status">
                        已核对 {journeyByPerson.get(selectedPerson.id)!.nodes.length} 条行迹记录 ·
                        可按年查看
                      </p>
                      <button
                        className="outline-action person-trail-action"
                        onClick={() => startTrail(selectedPerson.id)}
                      >
                        <Route size={16} />
                        在地图上看人物经历
                        <ArrowRight size={14} />
                      </button>
                    </>
                  ) : !journeyByPerson.has(selectedPerson.id) ? (
                    <p className="person-record-status">
                      {selectedPerson.recordKind === 'catalog' ? '基础人物档案' : '人物简介'} ·
                      本版尚未整理逐年行迹图。
                    </p>
                  ) : null}
                  {trail && personJourney && trail.personId === selectedPerson.id && (
                    <JourneyPanel
                      journey={personJourney}
                      biography={selectedPerson.biography}
                      view={trail}
                      year={year}
                      onNode={selectJourneyNode}
                      onStep={stepJourney}
                      onPlay={togglePlayback}
                      context={journeyContext}
                      onEvent={(id) => {
                        const event = eventById.get(id)
                        const spansYear = event && eventObservationYear(event, year) === year
                        openEvent(id, false, false, spansYear)
                      }}
                      onOverview={showJourneyOverview}
                      furtherReading={<PersonFurtherReading person={selectedPerson} />}
                      relatedTrackReading={
                        <TrackReadingLinks
                          label="沿行迹接着读"
                          links={linksFromTrack('person-' + trail.personId, siteBase, (type, id) =>
                            recordUrl({ type, id })!,
                          )}
                        />
                      }
                      relatedStopReading={
                        trail.activeId && (
                          <TrackReadingLinks
                            label="从这一站接着读"
                            links={linksFromTrack(
                              'person-' + trail.personId,
                              siteBase,
                              (type, id) => recordUrl({ type, id })!,
                              trail.activeId,
                            )}
                          />
                        )
                      }
                    />
                  )}
                  <div className="person-events">
                    <h3>
                      相关历史事件 <small>{selectedPersonEvents.length} 条</small>
                    </h3>
                    <p className="person-relation-note">
                      按时间排列，含亲历、决策及相关联的重要史事。
                    </p>
                    {!selectedPersonEvents.length && (
                      <p className="person-coverage">
                        本版尚未整理可定位的关联事件，可先阅读人物简介与参考资料。未确定年代的事迹不会强行标到地图上。
                      </p>
                    )}
                    {selectedPersonEvents.map((event) => (
                      <Fragment key={event.id}>
                        <ReadingLink
                          href={eventUrl(event.id)}
                          onNavigate={() => openEvent(event.id)}
                        >
                          <span className="person-event-year">
                            {event.dateLabel ?? compactYear(event.year)}
                          </span>
                          <span>
                            <strong>{event.title}</strong>
                            <small>{event.location}</small>
                            <span className="person-event-summary">
                              {event.peopleNotes?.[selectedPerson.id] ?? event.summary}
                            </span>
                          </span>
                          <ArrowRight size={14} />
                        </ReadingLink>
                        <RoleSources
                          label={event.title}
                          sources={selectedPerson.roleSources?.[event.id]}
                        />
                      </Fragment>
                    ))}
                  </div>
                  {(selectedPerson.birth === null || selectedPerson.death === null) && (
                    <p className="uncertain-date">? 表示本版未采用确定的生卒年份。</p>
                  )}
                  <Sources sources={selectedPerson.sources} />
                </article>
              ) : selectedDynasty ? (
                <DynastyPanel
                  key={selectedDynasty.id}
                  dynasty={selectedDynasty}
                  onPerson={(id) => openPerson(id)}
                  world={worldPolityById.has(selectedDynasty.id)}
                  query={archiveFilters.query}
                  onQuery={(query) => setArchiveFilters((old) => ({ ...old, query }))}
                  onYear={changeYear}
                  events={
                    worldPolityById.has(selectedDynasty.id)
                      ? events.filter((event) => eventRegion(event) !== 'china')
                      : events
                  }
                  onEvent={(id) => {
                    openEvent(id)
                  }}
                />
              ) : selection?.type === 'polity' ? (
                <article className="polity-detail">
                  <span className="eyebrow">疆域档案</span>
                  <span
                    className="polity-swatch"
                    style={{ background: selectedPolity?.color ?? '#aab8ac' }}
                  />
                  <h2>{selectedPolity?.nameZh ?? polityDynasty?.name ?? selection.id}</h2>
                  <p className="polity-english">{selectedPolity?.name}</p>
                  {polityDynasty && (
                    <>
                      <DynastyIntroduction dynasty={polityDynasty} />
                      <ReadingLink
                        className="outline-action"
                        href={dynastyUrl(polityDynasty.id)}
                        onNavigate={() => openDynasty(polityDynasty.id)}
                      >
                        阅读完整政权档案 <ArrowRight size={14} />
                      </ReadingLink>
                    </>
                  )}
                  {selectedPolity ? (
                    <>
                      <div className="polity-facts">
                        <span>
                          当前浏览年份<strong>{formatYear(year)}</strong>
                        </span>
                        <span>
                          来源中的适用区间
                          <strong>
                            {formatSourceRange(selectedPolity.from, selectedPolity.to)}
                          </strong>
                        </span>
                      </div>
                      <p className="detail-lead">
                        这一图层来自 Cliopatria / Seshat
                        的历史疆域重建。边界以虚线显示，代表资料中的近似范围。
                      </p>
                      <div className="evidence-note">
                        <Info size={14} />
                        <div>
                          {selectedPolity.displayNote && <p>{selectedPolity.displayNote}</p>}
                          <p>
                            数据源的政权分组与起止年份可能不同于常见的建国、灭亡纪年。这里保留来源区间；它不等于政权实际存续时间。
                          </p>
                          <p>全球轮廓经过几何简化，中国及周边保留较高精度，适合观察大势。</p>
                        </div>
                      </div>
                      <Sources
                        sources={[
                          ...(polityDynasty?.sources ?? []),
                          {
                            title: 'Cliopatria · 数据与方法',
                            url: 'https://github.com/Seshat-Global-History-Databank/cliopatria',
                          },
                          ...(selectedPolity.nameSource
                            ? [{ title: '地图名称与考证', url: selectedPolity.nameSource }]
                            : selectedPolity.nameSource === undefined && selectedPolity.wikidata
                              ? [
                                  {
                                    title: 'Wikidata · 政权关联记录',
                                    url: `https://www.wikidata.org/wiki/${selectedPolity.wikidata}`,
                                  },
                                ]
                              : []),
                        ]}
                      />
                    </>
                  ) : (
                    <>
                      <p className="empty-description">
                        当前年份没有这一政权的地图记录。选择其他年份，继续探索。
                      </p>
                      {polityDynasty && <Sources sources={polityDynasty.sources} />}
                    </>
                  )}
                </article>
              ) : mode === 'comparison' && compareYear !== null ? (
                <ComparisonPanel
                  year={year}
                  reference={compareYear}
                  referenceNote={referenceNote}
                  all={archiveFilters.allChanges}
                  onAll={(allChanges) => setArchiveFilters((old) => ({ ...old, allChanges }))}
                  events={explorationEvents}
                  dynasties={historyDynasties}
                  showChineseGeography={historySide !== 'world'}
                  scopeLabel={
                    historySide === 'china'
                      ? '中国历史'
                      : historySide === 'world'
                        ? `世界历史 · ${historyRegions[historyRegion as keyof typeof historyRegions] ?? '所有地区'}`
                        : '中外历史'
                  }
                  onEvent={openEvent}
                  onDynasty={openDynasty}
                />
              ) : mode === 'places' ? (
                <PlaceDirectory query={placeQuery} onQuery={setPlaceQuery} onPlace={openPlace} />
              ) : mode === 'overview' ? (
                <article className="period-overview">
                  <button className="overview-back" onClick={() => navigateMode('events')}>
                    <ArrowLeft size={14} />
                    返回事件
                  </button>
                  <span className="eyebrow">{period.name} · 学习概览</span>
                  <h2>{profile.question}</h2>
                  <p className="detail-lead">{profile.context}</p>
                  <div className="focus-info">
                    <strong>代表年份：{formatYear(period.focus)}</strong>
                    <p>{profile.focusReason}</p>
                    <button
                      className="outline-action"
                      onClick={() =>
                        period.from > MAX_YEAR ? changeYear(period.focus) : jumpPeriod(period.id)
                      }
                    >
                      {period.from > MAX_YEAR ? '在时空柱中查看这一年' : '在地图上观察这一年'}
                      <Compass size={14} />
                    </button>
                  </div>
                  <div className="evidence-note">
                    <Info size={14} />
                    <p>{profile.chronologyNote}</p>
                  </div>
                  {profile.polities.length > 0 && (
                    <>
                      <h3>{period.from < -2070 ? '文化与文明区域' : '这一时期的主要政权'}</h3>
                      <div className="overview-polities">
                        {profile.polities.map((name) => (
                          <span key={name}>{name}</span>
                        ))}
                      </div>
                    </>
                  )}
                  <div className="overview-heading">
                    <h3>沿着关键节点学习</h3>
                    {periodCourse && (
                      <button onClick={() => startTour(periodCourse.id)}>
                        从开篇学习
                        <ArrowRight size={13} />
                      </button>
                    )}
                  </div>
                  <div className="overview-steps">
                    {profile.steps.map((id, index) => {
                      const event = eventById.get(id)!
                      return (
                        <ReadingLink href={eventUrl(id)} key={id} onNavigate={() => openEvent(id)}>
                          <span>{String(index + 1).padStart(2, '0')}</span>
                          <div>
                            <small>{formatEventDate(event)}</small>
                            <strong>{event.title}</strong>
                          </div>
                          <ArrowRight size={14} />
                        </ReadingLink>
                      )
                    })}
                  </div>
                  {profile.people.length > 0 && <h3>相关人物</h3>}
                  <div className="overview-people">
                    {profile.people.map((id) => (
                      <ReadingLink href={personUrl(id)} key={id} onNavigate={() => openPerson(id)}>
                        <Avatar id={id} />
                        {personById.get(id)!.name}
                      </ReadingLink>
                    ))}
                  </div>
                  <EventSources
                    group={`period-${period.id}`}
                    eventIds={profile.steps}
                    initialLimit={6}
                  />
                </article>
              ) : mode === 'tours' ? (
                <TopicDirectory
                  preferences={directoryPreferences}
                  setPreferences={setDirectoryPreferences}
                  topics={readingArticles}
                  progress={progress}
                  onOpen={startTour}
                  onResume={startTour}
                />
              ) : mode === 'saved' ? (
                <div className="saved-panel">
                  <h2>我的阅读</h2>
                  <section className="resume-reading">
                    <h3>继续阅读</h3>
                    <p>记录保存在当前浏览器，继续阅读可回到专题的上次章节。</p>
                    {recentReading.length ? (
                      recentReading.map((item) => (
                        <button key={item.key} onClick={() => continueReading(item)}>
                          {item.title}
                          <ArrowRight size={14} />
                        </button>
                      ))
                    ) : (
                      <p>打开一个事件、人物、地点或专题后，会在这里留下入口。</p>
                    )}
                  </section>
                  <span className="eyebrow">留住感兴趣的线索</span>
                  <h2>
                    我的收藏<span className="heading-count">{bookmarks.length}</span>
                  </h2>
                  {bookmarks.length === 0 ? (
                    <div className="empty-state">
                      <Bookmark size={36} strokeWidth={1} />
                      <h3>把历史，留到下次</h3>
                      <p>
                        打开事件或人物详情，点击收藏。
                        <br />
                        记录保存在当前浏览器。
                      </p>
                      <button className="outline-action" onClick={() => navigateMode('tours')}>
                        从一个专题开始
                        <ArrowRight size={14} />
                      </button>
                    </div>
                  ) : (
                    bookmarks.map((key) => {
                      const [type, ...rest] = key.split(':')
                      const id = rest.join(':')
                      const topic = articleById.get(id)
                      if (type === 'topic' && topic)
                        return (
                          <button
                            key={key}
                            className="person-list-card"
                            onClick={() => startTour(id)}
                          >
                            <BookOpen size={18} />
                            <span>
                              <strong>{topic.name}</strong>
                              <small>{topic.subject}</small>
                            </span>
                            <ArrowRight size={15} />
                          </button>
                        )
                      const event = eventById.get(id),
                        person = personById.get(id)
                      if (type === 'event' && event) return eventCard(event)
                      if (type === 'person' && person)
                        return (
                          <ReadingLink
                            href={personUrl(id)}
                            key={key}
                            className="person-list-card"
                            onNavigate={() => openPerson(id)}
                          >
                            <Avatar id={id} />
                            <span>
                              <strong>{person.name}</strong>
                              <small>{person.role}</small>
                            </span>
                            <ArrowRight size={15} />
                          </ReadingLink>
                        )
                      const place = placeById.get(id)
                      if (type === 'place' && place)
                        return (
                          <ReadingLink
                            href={placeUrl(id)}
                            key={key}
                            className="person-list-card"
                            onNavigate={() => openPlace(id)}
                          >
                            <MapPin size={18} />
                            <span>
                              <strong>{place.name}</strong>
                              <small>{place.modern}</small>
                            </span>
                          </ReadingLink>
                        )
                      const dynasty = dynastyById.get(id) ?? worldPolityById.get(id)
                      if (type === 'dynasty' && dynasty)
                        return (
                          <ReadingLink
                            href={dynastyUrl(id)}
                            key={key}
                            className="dynasty-list-card"
                            onNavigate={() => openDynasty(id)}
                          >
                            <strong>{dynasty.name}</strong>
                            <small>
                              {compactYear(dynasty.from)}—{compactYear(dynasty.to)}
                            </small>
                            <p>{dynasty.summary}</p>
                          </ReadingLink>
                        )
                      return null
                    })
                  )}
                  <ReadingBackup
                    bookmarks={bookmarks}
                    progress={progress}
                    catalog={allTours}
                    onImport={(backup) => {
                      const known = consolidateBookmarks(
                        backup.bookmarks,
                        canonicalArticleId,
                      ).filter((key) => {
                        const colon = key.indexOf(':')
                        const id = key.slice(colon + 1)
                        switch (key.slice(0, colon)) {
                          case 'topic':
                            return articleById.has(id)
                          case 'event':
                            return eventById.has(id)
                          case 'person':
                            return personById.has(id)
                          case 'place':
                            return placeById.has(id)
                          case 'dynasty':
                            return dynastyById.has(id) || worldPolityById.has(id)
                          default:
                            return false
                        }
                      })
                      const saved = updateBookmarks((old) => [...new Set([...old, ...known])])
                      const imported = consolidateArticleProgress(
                        backup.progress,
                        allTours,
                        canonicalArticleId,
                      )
                      return updateProgress((old) => mergeReading(old, imported)) && saved
                    }}
                  />
                </div>
              ) : mode === 'dynasties' ? (
                <div className="dynasties-panel">
                  <span className="eyebrow">
                    {worldBrowsing ? '世界政权' : '朝代与政权'} · 各有自己的历史
                  </span>
                  <h2>读懂山河背后的时代</h2>
                  <p className="panel-intro">
                    建国、都城、时代背景和参考资料分别说明；政权存续年与地图来源区间分开阅读。
                  </p>
                  <select
                    aria-label="朝代档案范围"
                    value={dynastyRange}
                    onChange={(event) => setDynastyRange(event.target.value as 'period' | 'all')}
                  >
                    <option value="period">当前时期政权</option>
                    <option value="all">
                      全部档案（
                      {historyDynasties.length}）
                    </option>
                  </select>
                  {historyDynasties
                    .filter(
                      (dynasty) =>
                        dynastyRange === 'all' ||
                        (dynasty.from <= (worldBrowsing ? worldPeriod.to : period.to) &&
                          dynasty.to >= (worldBrowsing ? worldPeriod.from : period.from)),
                    )
                    .map((dynasty) => (
                      <ReadingLink
                        href={dynastyUrl(dynasty.id)}
                        key={dynasty.id}
                        className="dynasty-list-card"
                        onNavigate={() => openDynasty(dynasty.id)}
                      >
                        <strong>{dynasty.name}</strong>
                        <small>
                          {compactYear(dynasty.from)}—{compactYear(dynasty.to)}
                        </small>
                        <p>{dynasty.summary}</p>
                        <span>
                          阅读档案 <ArrowRight size={12} />
                        </span>
                      </ReadingLink>
                    ))}
                </div>
              ) : mode === 'people' ? (
                <div className="people-panel">
                  <span className="eyebrow">{period.name} · 相关人物</span>
                  {worldBrowsing && (
                    <p className="people-time-note">
                      人物目录目前以中国历史为主，不随世界地区筛选。世界政权与事件可从相应目录阅读。
                    </p>
                  )}
                  <h2>谁在这段历史里？</h2>
                  <p className="panel-intro">通过人物的经历，走进事件背后的选择。</p>
                  <p className="people-time-note">
                    按生卒年、整理分期和事件关系查找；不表示每个人都在当前年活动。
                  </p>
                  <div className="people-catalog-controls">
                    <select
                      aria-label="人物库范围"
                      value={peopleRange}
                      onChange={(event) => {
                        setPeopleRange(event.target.value as 'period' | 'all')
                        setPeopleLimit(80)
                      }}
                    >
                      <option value="period">当前时期人物</option>
                      <option value="all">全部人物（{people.length}）</option>
                    </select>
                    <input
                      aria-label="筛选人物"
                      placeholder="姓名、别名或身份"
                      value={peopleQuery}
                      onChange={(event) => {
                        setPeopleQuery(event.target.value)
                        setPeopleLimit(80)
                      }}
                    />
                  </div>
                  <div className="people-depth-filter" role="group" aria-label="人物资料深度">
                    {(
                      [
                        { id: 'all', label: '全部档案' },
                        { id: 'reading', label: '人物介绍' },
                        { id: 'journey', label: '可播放行迹' },
                      ] as const
                    ).map(({ id, label }) => (
                      <button
                        key={id}
                        aria-pressed={peopleDepth === id}
                        onClick={() => {
                          setPeopleDepth(id)
                          setPeopleLimit(80)
                          if (id === 'journey') setPeopleRange('all')
                        }}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  <p className="catalog-count">
                    找到 {periodPeople.length} 人 · 详细年谱{' '}
                    {periodPeople.filter((person) => journeyByPerson.has(person.id)).length} 份
                  </p>
                  {periodPeople.length ? (
                    periodPeople.slice(0, peopleLimit).map((person) => (
                      <a
                        key={person.id}
                        className="person-list-card"
                        href={personUrl(person.id)}
                        onClick={(event) => {
                          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
                            return
                          event.preventDefault()
                          openPerson(person.id)
                        }}
                      >
                        <Avatar id={person.id} />
                        <span>
                          <strong>
                            {person.name}
                            <small>{person.courtesy ? `字 ${person.courtesy}` : ''}</small>
                          </strong>
                          <small>{person.role}</small>
                          <span className="person-depth">
                            {journeyByPerson.has(person.id)
                              ? '可播放行迹'
                              : person.recordKind === 'curated'
                                ? '人物介绍'
                                : '简要档案'}
                          </span>
                        </span>
                        <ChevronRight size={15} />
                      </a>
                    ))
                  ) : (
                    <div className="empty-state">
                      <Users size={30} />
                      <p>
                        当前筛选下没有匹配的人物。
                        <br />
                        试试其他姓名、全部档案或扩大到全部时期。
                      </p>
                      <button
                        className="outline-action"
                        onClick={() => {
                          setPeopleDepth('all')
                          setPeopleRange('all')
                          setPeopleQuery('')
                        }}
                      >
                        查看全部人物
                      </button>
                    </div>
                  )}
                  {periodPeople.length > peopleLimit && (
                    <button
                      className="outline-action"
                      onClick={() => setPeopleLimit((value) => value + 80)}
                    >
                      再显示 80 人（余 {periodPeople.length - peopleLimit} 人）
                    </button>
                  )}
                </div>
              ) : lifeView === 'chronology' && lifePerson && era && visualization === 'pillar' ? (
                <section className="events-panel" aria-label="当前人物资料">
                  <h2>{lifePerson.name}</h2>
                  <p>
                    {lifePerson.role} · {era.dates}
                  </p>
                  <p className="detail-lead">{lifePerson.summary}</p>
                  <ReadingLink
                    className="outline-action"
                    href={personUrl(lifePerson.id)}
                    onNavigate={() => openPerson(lifePerson.id)}
                  >
                    查看人物档案 <ArrowRight size={14} />
                  </ReadingLink>
                  <PersonFurtherReading person={lifePerson} />
                </section>
              ) : lifeOnly && lifePerson && era && visualization === 'pillar' ? (
                <section className="events-panel life-reading-list" aria-label="人物生平目录">
                  <h2>{lifePerson.name}的生平</h2>
                  <p>
                    {era.dates} · {lifeStops.length} 个节点
                  </p>
                  <ol>
                    {lifeStops.map((stop) => (
                      <li key={stop.key}>
                        <button
                          aria-current={stop.key === lifeStop ? 'step' : undefined}
                          onClick={() => focusLifeStop(stop.key, stop.year, Math.min(era.span, 12))}
                        >
                          <small>
                            {compactYear(stop.year)}年 · {stop.group}
                          </small>
                          <strong>{stop.title}</strong>
                        </button>
                        {stop.key === lifeStop && (
                          <a
                            href={stop.href}
                            target={stop.external ? '_blank' : undefined}
                            rel={stop.external ? 'noreferrer' : undefined}
                          >
                            {stop.linkText}
                          </a>
                        )}
                      </li>
                    ))}
                  </ol>
                </section>
              ) : (
                <div className="events-panel">
                  {historySide !== 'world' && (
                    <div className="period-brief">
                      <button onClick={() => navigateMode('overview')}>
                        <BookOpen size={15} />
                        <span>{period.name}概览</span>
                        <ChevronRight size={13} />
                      </button>
                      {periodCourse && (
                        <button
                          className="begin-learning"
                          onClick={() => startTour(periodCourse.id)}
                        >
                          从开篇学习
                          <ArrowRight size={13} />
                        </button>
                      )}
                    </div>
                  )}
                  {worldBrowsing && (
                    <section className="world-history-brief">
                      <span className="eyebrow">
                        世界历史 ·{' '}
                        {pillarRegion === 'all'
                          ? '中国之外'
                          : historyRegions[pillarRegion as keyof typeof historyRegions]}
                      </span>
                      <h3>{worldPeriod.name}</h3>
                      <p>{worldPeriod.summary}</p>
                      <button className="outline-action" onClick={() => navigateMode('dynasties')}>
                        阅读主要政权档案 <ArrowRight size={13} />
                      </button>
                    </section>
                  )}
                  <ExplorationFilters
                    count={filteredEvents.length}
                    visualization={visualization}
                    scope={scope}
                    onScope={updateScope}
                    year={year}
                    category={category}
                    onCategory={(value) => {
                      setSidebarFirstEvent(undefined)
                      setCategory(value)
                    }}
                    value={exploration}
                    open={explorationOpen}
                    onOpen={setExplorationOpen}
                    onChange={updateExploration}
                    bounds={mapBounds}
                  />
                  {filteredEvents.length ? (
                    <PagedEventList
                      events={filteredEvents}
                      firstId={sidebarFirstEvent}
                      onPage={setSidebarFirstEvent}
                      renderEvent={eventCard}
                    />
                  ) : (
                    <div className="empty-state">
                      <Flag size={30} strokeWidth={1} />
                      <h3>
                        {category !== '全部'
                          ? `这个范围暂无${category}事件`
                          : scope === 'year'
                            ? '这一年，暂未收录事件'
                            : scope === 'nearby'
                              ? '附近几年，暂未收录事件'
                              : '这一时期，暂未收录事件'}
                      </h3>
                      <p>
                        资料的空白不代表历史的空白。
                        <br />
                        查看整个时期，继续寻找线索。
                      </p>
                      <button
                        className="outline-action"
                        onClick={() => {
                          setSidebarFirstEvent(undefined)
                          setScope('period')
                          setCategory('全部')
                          setExploration(emptyExploration)
                          if (visualization === 'pillar') {
                            const range = worldBrowsing ? worldPeriod : period
                            setYear(
                              fromOrdinal(
                                Math.round((toOrdinal(range.from) + toOrdinal(range.to)) / 2),
                              ),
                            )
                            setPillarSpan(Math.max(4, toOrdinal(range.to) - toOrdinal(range.from)))
                          }
                        }}
                      >
                        查看这一时期
                        <ArrowRight size={14} />
                      </button>
                    </div>
                  )}
                  <div className="end-note">
                    <Sparkles size={13} />
                    历史的细节，还在不断补充
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {trackPage ? null : visualization === 'pillar' ? (
        <section className="timeline" aria-hidden="true" inert />
      ) : (
        <Timeline
          compact={compactTimeline}
          onToggleCompact={() => setTimelinePreference(!compactTimeline)}
          historyPeriods={worldBrowsing ? worldPeriods : undefined}
          selectedId={trail?.activeId ?? (selection?.type === 'event' ? selection.id : undefined)}
          year={year}
          playing={playing}
          events={trail ? trailTimelineEvents : tour?.hasChapters ? mapEvents : explorationEvents}
          range={exploration.range}
          playbackMode={playbackMode}
          onPlaybackMode={(value) => {
            setPlaybackMode(value)
            setPlaying(false)
          }}
          onYear={navigateYear}
          onJumpYear={jumpTimelineYear}
          onPlay={togglePlayback}
          onEvent={trail ? selectJourneyNode : (id) => selectMap({ type: 'event', id })}
          onSpeed={setSpeed}
          speed={speed}
          onPeriod={jumpPeriod}
          onOverview={() => (worldBrowsing ? navigateMode('events') : navigateMode('overview'))}
          readerCollapsed={readerCollapsed}
          onExpandReader={() => setReaderCollapsed(false)}
          comparing={compareYear !== null}
          onCompare={() => {
            if (compareYear === null && mobileView === 'reading') setMobileView('split')
            toggleComparison()
          }}
          topic={
            tour?.hasChapters && tourState
              ? {
                  name: tour.name,
                  from: eventById.get(tour.steps[0])!.year,
                  to: eventById.get(tour.steps.at(-1)!)!.year,
                  canPrevious: tourState.step >= 0,
                  canNext: tourState.step < tour.steps.length - 1,
                  onPrevious: () => tourStep(-1),
                  onNext: () => tourStep(1),
                }
              : undefined
          }
          journey={
            trail
              ? {
                  name: trail.name,
                  territory: trailTerritory,
                  territoryDisabled: !!journeyTerritoryReason,
                  layerStatus: journeyLayerStatus,
                  onToggleTerritory: () => setTrailTerritory(!trailTerritory),
                  from: trail.nodes[0].year,
                  to: trail.nodes.at(-1)!.year,
                  canPrevious: trail.nodes.findIndex((node) => node.id === trail.activeId) > 0,
                  canNext:
                    trail.nodes.findIndex((node) => node.id === trail.activeId) <
                    trail.nodes.length - 1,
                  onPrevious: () => stepJourney(-1),
                  onNext: () => stepJourney(1),
                }
              : undefined
          }
        />
      )}
    </>,
  )
}
