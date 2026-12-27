import type { TopicDirectoryPreferences } from './topic-directory'
import { parseEventCategory, type EventCategoryFilter } from './event-categories'
import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import type { Camera } from '../components/HistoryMap'
import type { EventScope, ExplorationFilter, PanelMode, Selection } from '../types'
import { MIN_YEAR, MAX_YEAR, PILLAR_MAX_YEAR } from './history'
import { clampSpan, historyRegions, type PillarSide } from './time-pillar'
import type { PersonEraView } from './person-era'
import { createHistoryWriter } from './history-writer'

export interface ArchiveFilters {
  query: string
  period: string
  allChanges: boolean
}
export interface NavigationView {
  trackPage?: string | null
  canvasEnabled?: boolean
  visualization?: 'map' | 'pillar'
  pillarSide?: PillarSide
  pillarRegion?: string
  lifeView?: PersonEraView
  lifeOnly?: boolean // Older navigation snapshots.
  lifeStop?: string
  lifeId?: string | null
  pillarSpan?: number
  selection: Selection | null
  mode: PanelMode
  year: number
  scope: EventScope
  category: EventCategoryFilter
  exploration: ExplorationFilter
  explorationOpen: boolean
  camera: Camera | null
  compareYear: number | null
  tourState: { id: string; step: number } | null
  articleId?: string | null
  topicEntrySelected?: boolean
  trailPerson: string | null
  trailPoint: string | null
  trailOverview?: boolean
  trailTerritory?: number | boolean | null
  showFutureJourney: boolean
  showCities: boolean
  showEvents: boolean
  hiddenPolities: string[]
  mobileView: 'split' | 'map' | 'reading'
  peopleRange: 'period' | 'all'
  peopleQuery: string
  peopleDepth: 'all' | 'reading' | 'journey'
  peopleLimit: number
  sidebarFirstEvent?: string
  dynastyRange: 'period' | 'all'
  query: string
  playbackMode: 'years' | 'events'
  archiveFilters: ArchiveFilters
  scrollTop?: number
  topicLink?: string
  directory?: TopicDirectoryPreferences
}

const navigationCacheKey = 'time-atlas:session-navigation'
function readingAddress(url: string) {
  const address = new URL(url, window.location.href)
  const params = new URLSearchParams(address.hash.slice(1))
  for (const key of ['lng', 'lat', 'zoom']) params.delete(key)
  address.hash = params.toString()
  return address.href
}
function initialNavigationStack(): NavigationView[] {
  // WebKit can lose the just-replaced native state during an immediate reload.
  // Only recover this tab's matching reading entry on reload, never a new link
  // or browser back/forward navigation.
  if (
    (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming)?.type ===
    'reload'
  ) {
    try {
      const saved = JSON.parse(sessionStorage.getItem(navigationCacheKey) ?? 'null')
      if (
        saved?.version === 1 &&
        Array.isArray(saved.stack) &&
        readingAddress(saved.url) === readingAddress(window.location.href)
      )
        return saved.stack.slice(-32)
    } catch {
      // Session storage is optional (private browsing or quota restrictions).
    }
  }
  const state = window.history.state?.timeAtlas
  return state?.version === 1 && Array.isArray(state.stack) ? state.stack.slice(-32) : []
}

/** Deliberate visits create history entries; camera and playback updates replace them. */
export function useNavigationHistory(
  view: Omit<NavigationView, 'query'>,
  panel: RefObject<HTMLDivElement | null>,
  onRestore: (view: NavigationView) => void,
  readQuery: () => string,
  enabled = true,
) {
  const viewRef = useRef(view)
  viewRef.current = view
  const restoreRef = useRef(onRestore)
  restoreRef.current = onRestore
  const [initialStack] = useState(initialNavigationStack)
  const stack = useRef<NavigationView[]>(initialStack)
  const [previous, setPrevious] = useState<NavigationView | null>(stack.current.at(-1) ?? null)
  const popHash = useRef<string | null>(null)
  const [writer] = useState(() => createHistoryWriter(window.history, () => window.location.href))
  const localBack = useRef<NavigationView[]>([])
  const cached = useRef<{ url: string; stack: NavigationView[] } | null>(null)
  const snapshot = useCallback(
    () => ({ ...viewRef.current, query: readQuery(), scrollTop: panel.current?.scrollTop ?? 0 }),
    [panel, readQuery],
  )
  const cache = useCallback((url: string) => {
    const address = readingAddress(url)
    if (cached.current?.url === address && cached.current.stack === stack.current) return
    try {
      sessionStorage.setItem(
        navigationCacheKey,
        JSON.stringify({ version: 1, url: address, stack: stack.current }),
      )
      cached.current = { url: address, stack: stack.current }
    } catch {
      // Native history remains usable when storage is unavailable.
    }
  }, [])
  const saveView = useCallback(
    (current: NavigationView) => {
      writer.replace({
        ...history.state,
        timeAtlas: { version: 1, view: current, stack: stack.current },
      })
      cache(writer.url())
    },
    [writer, cache],
  )
  const save = useCallback(() => saveView(snapshot()), [saveView, snapshot])
  const setUrl = useCallback(
    (url: string, immediate = false) => {
      writer.setUrl(url, immediate)
      cache(writer.url())
    },
    [writer, cache],
  )
  const remember = useCallback(
    (topicLink?: string) => {
      // Track filters and stations write their own query parameters. Flush the current
      // address, never a queued camera address from the previous map view.
      if (viewRef.current.trackPage != null) writer.discard()
      const current = { ...snapshot(), topicLink }
      saveView(current)
      const nextStack = [...stack.current, current].slice(-32)
      if (
        !localBack.current.length &&
        writer.push({ timeAtlas: { version: 1, view: current, stack: nextStack } })
      )
        stack.current = nextStack
      else localBack.current = [...localBack.current, current].slice(-32)
      setPrevious(current)
    },
    [saveView, snapshot, writer],
  )
  const clear = useCallback(() => {
    writer.discard()
    localBack.current = []
    stack.current = []
    setPrevious(null)
  }, [writer])
  const lastFirstEvent = useRef(view.sidebarFirstEvent)
  useEffect(() => {
    if (enabled) {
      save()
      // A page choice should survive an immediate reload, unlike transient camera moves.
      if (lastFirstEvent.current !== view.sidebarFirstEvent) writer.flush()
    } else writer.discard()
    lastFirstEvent.current = view.sidebarFirstEvent
  }, [view, save, enabled, writer])
  useEffect(() => {
    const pop = (event: PopStateEvent) => {
      writer.discard()
      localBack.current = []
      const state = event.state?.timeAtlas
      if (state?.version !== 1 || !state.view) return
      stack.current = Array.isArray(state.stack) ? state.stack : []
      setPrevious(stack.current.at(-1) ?? null)
      popHash.current = window.location.hash
      restoreRef.current(state.view)
    }
    window.addEventListener('popstate', pop)
    // Semantic destinations are already saved synchronously. A late camera URL
    // rewrite during pagehide can invalidate WebKit's pending reload/history
    // state, so drop only the queued background update when leaving the page.
    const leave = () => writer.discard()
    window.addEventListener('pagehide', leave)
    return () => {
      window.removeEventListener('popstate', pop)
      window.removeEventListener('pagehide', leave)
      writer.discard()
    }
  }, [writer])
  return {
    remember,
    previous,
    save,
    clear,
    setUrl,
    url: writer.url,
    back: () => {
      const local = localBack.current.pop()
      if (local) {
        writer.discard()
        restoreRef.current(local)
        setPrevious(localBack.current.at(-1) ?? stack.current.at(-1) ?? null)
        return true
      }
      if (!stack.current.length) return false
      save()
      writer.flush()
      window.history.back()
      return true
    },
    consumeHashChange: () => {
      const handled = popHash.current === window.location.hash
      popHash.current = null
      return handled
    },
  }
}

const modes: PanelMode[] = [
  'events',
  'people',
  'dynasties',
  'places',
  'tours',
  'saved',
  'overview',
  'comparison',
]
function parsePersonEraView(value: string | null): PersonEraView {
  return value === 'chronology' || value === 'person' ? value : 'era'
}

export function parseViewParams(hash: string) {
  const params = new URLSearchParams(hash.replace(/^#/, ''))
  const category = params.get('category')
  const bool = (key: string) =>
    params.get(key) === '1' ? true : params.get(key) === '0' ? false : undefined
  const maximum = params.get('visual') === 'pillar' ? PILLAR_MAX_YEAR : MAX_YEAR
  const pair = params.get('range')?.split(',').map(Number)
  const validYear = (n: number) => Number.isInteger(n) && n !== 0 && n >= MIN_YEAR && n <= maximum
  const range: [number, number] | null =
    pair?.length === 2 && pair.every(validYear) && pair[0] <= pair[1] ? [pair[0], pair[1]] : null
  const box = params.get('bounds')?.split(',').map(Number)
  const bounds: ExplorationFilter['bounds'] =
    box?.length === 4 &&
    box.every(Number.isFinite) &&
    box[1] >= -90 &&
    box[3] <= 90 &&
    box[1] < box[3] &&
    Math.abs(box[0]) <= 720 &&
    Math.abs(box[2]) <= 720
      ? [box[0], box[1], box[2], box[3]]
      : null
  return {
    visualization: params.get('visual') === 'pillar' ? ('pillar' as const) : ('map' as const),
    pillarSide: (['world', 'china'].includes(params.get('side') ?? '')
      ? params.get('side')
      : 'compare') as PillarSide,
    pillarRegion:
      params.get('region') !== 'china' && Object.hasOwn(historyRegions, params.get('region') ?? '')
        ? params.get('region')!
        : 'all',
    lifeId: params.get('life'),
    lifeView: parsePersonEraView(params.get('lifeView')),
    lifeStop: params.get('lifeStop') ?? '',
    pillarSpan: params.has('span') ? clampSpan(Number(params.get('span'))) : 600,
    category: parseEventCategory(category),
    cities: bool('cities'),
    events: bool('events'),
    hidden: params
      .getAll('hide')
      .slice(0, 256)
      .filter((s) => s.length < 150),
    mode: modes.includes(params.get('view') as PanelMode)
      ? (params.get('view') as PanelMode)
      : undefined,
    place: params.get('place'),
    polity: params.get('polity'),
    exploration: { place: params.get('area') ?? '', range, bounds },
    playbackMode: params.get('play') === 'events' ? ('events' as const) : ('years' as const),
    archiveFilters: {
      query: (params.get('archiveQuery') ?? '').slice(0, 200),
      period: params.get('archivePeriod') ?? 'all',
      allChanges: bool('changes') ?? false,
    },
  }
}
