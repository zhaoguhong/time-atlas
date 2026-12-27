import { questionFor } from '../data/topic-questions'
import {
  BookOpen,
  CalendarDays,
  ChevronRight,
  Compass,
  Flag,
  Landmark,
  MapPin,
  Route,
  Search,
  Users,
  X,
} from 'lucide-react'
import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type RefObject,
} from 'react'
import { useReadingCatalog } from '../data/catalog-context'
import { worldPolityById } from '../data/polity-catalog'
import { createGlobalSearch, type GlobalSearchResult } from '../lib/global-search'
import { MIN_YEAR, PILLAR_MAX_YEAR, formatYear } from '../lib/history'
import { civilYear, dateQuestion, qualifiedYear, invalidReignHint } from '../lib/year-search'
import { prepareQuery } from '../lib/search-text'
import { whereaboutsSubject } from '../lib/search-actions'

const resultTypes = {
  question: { label: '推荐阅读', icon: BookOpen },
  view: { label: '探索', icon: Compass },
  rulers: { label: '皇帝名单', icon: BookOpen },
  journey: { label: '人物行迹', icon: Route },
  track: { label: '历史轨迹', icon: Route },
  event: { label: '事件', icon: Flag },
  person: { label: '人物', icon: Users },
  dynasty: { label: '朝代', icon: Landmark },
  place: { label: '地点', icon: MapPin },
  topic: { label: '专题', icon: BookOpen },
  year: { label: '年份', icon: CalendarDays },
}

const initialLimit = 12
const pageSize = 24
type SearchType = GlobalSearchResult['type']

function emptySearch(query: string, search: ReturnType<typeof createGlobalSearch>) {
  const prepared = prepareQuery(query)
  const question = questionFor(prepared.text)
  if (question?.scope === '待补')
    return {
      message: question.note,
      alternatives: (question.suggestions ?? []).filter((t) => search(t).length),
    }
  const filter = qualifiedYear(prepared)
  const date = filter?.date ?? dateQuestion(prepared.text)
  const year = civilYear(date)
  const reignHint = invalidReignHint(date)
  const person = filter && whereaboutsSubject(prepareQuery(filter.context).text)
  let message = '没有找到匹配的记录。可以缩短名称，或用空格分开人名和地点。'
  if (year === 0) message = '没有公元 0 年。试试“公元前 1 年”或“公元 1 年”。'
  else if (year !== undefined && (year < MIN_YEAR || year > PILLAR_MAX_YEAR))
    message = `可查阅的年份从${formatYear(MIN_YEAR)}到${formatYear(PILLAR_MAX_YEAR)}。`
  else if (reignHint) message = reignHint.message
  else if (filter?.candidates.length && person) message = '没有查到这位人物在这一年的行迹记录。'

  // Keep the explicit request for a timeline when broadening an unsuccessful year search.
  if (civilYear(dateQuestion(prepared.text)) !== undefined) return { message, alternatives: [] }
  const terms = filter ? [person ?? filter.context, filter.date] : prepared.terms.slice(0, 3)
  const alternatives: string[] = reignHint ? [reignHint.alternative] : []
  for (const term of new Set(terms)) {
    if (term.length > 32 || term === prepared.text) continue
    if (
      term === person &&
      search(term + '年谱').some((hit) => hit.type === 'journey' && !hit.point)
    )
      alternatives.push(term + '年谱')
    else if (search(term).length) alternatives.push(term)
  }
  return { message, alternatives }
}

// Keep live typing local to the popup. Navigation reads the latest value synchronously
// when taking a snapshot, even if a result is chosen on the very next keypress.
export function createSearchQuery() {
  let value = ''
  const listeners = new Set<() => void>()
  return {
    get: () => value,
    set(next: string) {
      if (value === next) return
      value = next
      listeners.forEach((notify) => notify())
    },
    subscribe(notify: () => void) {
      listeners.add(notify)
      return () => {
        listeners.delete(notify)
      }
    },
  }
}

interface Props {
  containerRef: RefObject<HTMLDivElement | null>
  searchQuery: ReturnType<typeof createSearchQuery>
  open: boolean
  onOpen: (open: boolean) => void
  onChoose: (result: GlobalSearchResult) => void
}

export default function GlobalSearch({ containerRef, searchQuery, open, onOpen, onChoose }: Props) {
  const query = useSyncExternalStore(searchQuery.subscribe, searchQuery.get)
  const onQuery = searchQuery.set
  const catalog = useReadingCatalog()
  const search = useMemo(() => createGlobalSearch(catalog), [catalog])
  const matches = useMemo(() => search(query), [search, query])
  const [kind, setKind] = useState<SearchType | null>(null)
  const counts = useMemo(() => {
    const counts = new Map<SearchType, number>()
    if (matches.length > initialLimit) {
      for (const { type } of matches) counts.set(type, (counts.get(type) ?? 0) + 1)
    }
    return counts
  }, [matches])
  const results = useMemo(
    () => (kind ? matches.filter((result) => result.type === kind) : matches),
    [matches, kind],
  )
  const empty = useMemo(
    () => (matches.length ? null : emptySearch(query, search)),
    [matches, query, search],
  )
  const [limit, setLimit] = useState(initialLimit)
  const [index, setIndex] = useState(-1)
  const input = useRef<HTMLInputElement>(null)
  const popup = useRef<HTMLDivElement>(null)
  const selected = open && index >= 0 && index < results.length ? index : -1

  // Query text belongs to browser history. Filtering and focus are local to the popup.
  useLayoutEffect(() => {
    setKind(null)
  }, [query, open])

  useLayoutEffect(() => {
    setIndex(-1)
    setLimit(initialLimit)
    if (popup.current) popup.current.scrollTop = 0
  }, [query, kind])

  useEffect(() => {
    if (!open) {
      setIndex(-1)
      setLimit(initialLimit)
      return
    }
    function closeOutside(event: Event) {
      if (!containerRef.current?.contains(event.target as Node)) onOpen(false)
    }
    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('focusin', closeOutside)
    return () => {
      document.removeEventListener('pointerdown', closeOutside)
      document.removeEventListener('focusin', closeOutside)
    }
  }, [containerRef, open, onOpen])

  useLayoutEffect(() => {
    if (selected < 0) return
    const item = document.getElementById(`history-search-${selected}`)
    const container = popup.current
    if (!item || !container) return
    // Keep rounding of fractional line heights from clipping either edge of the option.
    const bounds = item.getBoundingClientRect()
    const top = container.getBoundingClientRect().top + container.clientTop
    const bottom = top + container.clientHeight
    const inset = 2
    if (bounds.top < top + inset) container.scrollTop += bounds.top - top - inset
    else if (bounds.bottom > bottom - inset) container.scrollTop += bounds.bottom - bottom + inset
  }, [selected])

  function choose(result: GlobalSearchResult) {
    onOpen(false)
    input.current?.blur()
    onChoose(result)
  }

  return (
    <div
      className="top-search"
      ref={containerRef}
      data-search-open={open}
      onKeyDown={(event) => {
        if (event.nativeEvent.isComposing || event.key !== 'Escape') return
        onOpen(false)
        if (event.target instanceof HTMLElement) event.target.blur()
      }}
    >
      <Search size={16} aria-hidden="true" />
      <input
        ref={input}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={open}
        aria-controls={open ? 'history-search-options' : undefined}
        aria-activedescendant={selected >= 0 ? `history-search-${selected}` : undefined}
        placeholder="搜人物、事件、轨迹或年份…"
        aria-label="搜索历史事件、人物或地名"
        autoComplete="off"
        enterKeyHint="search"
        value={query}
        onChange={(event) => {
          onQuery(event.target.value)
          onOpen(true)
        }}
        onFocus={() => onOpen(true)}
        onClick={() => onOpen(true)}
        onKeyDown={(event) => {
          if (event.nativeEvent.isComposing) return
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault()
            onOpen(true)
            if (!results.length) return
            const next = Math.max(
              0,
              Math.min(results.length - 1, selected + (event.key === 'ArrowDown' ? 1 : -1)),
            )
            if (next >= limit) setLimit(limit + pageSize)
            setIndex(next)
          }
          if (event.key === 'Enter' && open && results.length) {
            event.preventDefault()
            choose(results[Math.max(0, selected)])
          }
        }}
      />
      {query ? (
        <button
          className="search-clear"
          aria-label="清空搜索"
          onClick={() => {
            onQuery('')
            input.current?.focus()
            onOpen(false)
          }}
        >
          <X size={15} aria-hidden="true" />
        </button>
      ) : (
        <kbd title="聚焦搜索">/</kbd>
      )}
      <button
        className="search-dismiss"
        onClick={(event) => {
          onOpen(false)
          event.currentTarget.blur()
        }}
      >
        取消搜索
      </button>
      {open && (
        <div className="search-results" ref={popup} id="history-search-results">
          <span className="eyebrow" role="status">
            {query.trim()
              ? `找到 ${results.length} 项${kind ? resultTypes[kind].label : '结果'}`
              : '试试人名加行动，如“荀攸 留守大营”'}
          </span>
          {counts.size > 1 && (
            <div className="search-types" role="group" aria-label="按类型筛选搜索结果">
              {([null, ...counts.keys()] as const).map((type) => (
                <button
                  key={type ?? 'all'}
                  aria-pressed={kind === type}
                  onClick={(event) => {
                    setKind(type)
                    if (event.detail === 0 || !window.matchMedia('(pointer: coarse)').matches)
                      input.current?.focus({ preventScroll: true })
                  }}
                >
                  {type ? resultTypes[type].label : '全部'}{' '}
                  {type ? counts.get(type) : matches.length}
                </button>
              ))}
            </div>
          )}
          {empty && (
            <div className="search-empty">
              <p role="status">{empty.message}</p>
              {empty.alternatives.map((term) => (
                <button
                  key={term}
                  onClick={() => {
                    onQuery(term)
                    input.current?.focus({ preventScroll: true })
                  }}
                >
                  只查“{term}”<ChevronRight size={15} aria-hidden="true" />
                </button>
              ))}
            </div>
          )}
          <div role="listbox" id="history-search-options" aria-label="历史搜索结果">
            {results.slice(0, limit).map((result, position) => {
              const { icon: Icon, label } = resultTypes[result.type]
              const key = result.type === 'journey' ? (result.point ?? result.id) : result.id
              return (
                <button
                  key={`${result.type}-${key}`}
                  id={`history-search-${position}`}
                  role="option"
                  tabIndex={-1}
                  aria-setsize={results.length}
                  aria-posinset={position + 1}
                  aria-selected={position === selected}
                  className={position === selected ? 'search-active' : ''}
                  onClick={() => choose(result)}
                >
                  <span className="search-result-icon">
                    <Icon size={16} aria-hidden="true" />
                  </span>
                  <span>
                    <strong>{result.title}</strong>
                    <small>
                      {result.type === 'dynasty' && worldPolityById.has(result.id) ? '政权' : label}{' '}
                      · {result.sub}
                    </small>
                    {'reason' in result && result.reason && <small>{result.reason}</small>}
                  </span>
                  <ChevronRight size={14} aria-hidden="true" />
                </button>
              )
            })}
          </div>
          {results.length > limit && (
            <button className="search-more" onClick={() => setLimit((count) => count + pageSize)}>
              继续显示（余 {results.length - limit} 项）
            </button>
          )}
        </div>
      )}
    </div>
  )
}
