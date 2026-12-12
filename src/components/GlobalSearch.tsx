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
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { useReadingCatalog } from '../data/catalog-context'
import { worldPolityById } from '../data/world-polities'
import { createGlobalSearch, type GlobalSearchResult } from '../lib/global-search'
import { MIN_YEAR, PILLAR_MAX_YEAR, formatYear } from '../lib/history'
import { civilYear } from '../lib/year-search'

const resultTypes = {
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
function emptyMessage(query: string) {
  const year = civilYear(query)
  if (year === 0) return '没有公元 0 年。试试“公元前 1 年”或“公元 1 年”。'
  if (year !== undefined)
    return `可查阅的年份从${formatYear(MIN_YEAR)}到${formatYear(PILLAR_MAX_YEAR)}。`
  return '没有找到匹配的记录。试试更短的名称，或用空格分开人名和地点，如“苏轼 黄州”。'
}

interface Props {
  containerRef: RefObject<HTMLDivElement | null>
  query: string
  open: boolean
  onQuery: (value: string) => void
  onOpen: (open: boolean) => void
  onChoose: (result: GlobalSearchResult) => void
}

export default function GlobalSearch({
  containerRef,
  query,
  open,
  onQuery,
  onOpen,
  onChoose,
}: Props) {
  const catalog = useReadingCatalog()
  const search = useMemo(() => createGlobalSearch(catalog), [catalog])
  const results = useMemo(() => search(query), [search, query])
  const [limit, setLimit] = useState(initialLimit)
  const [index, setIndex] = useState(-1)
  const input = useRef<HTMLInputElement>(null)
  const popup = useRef<HTMLDivElement>(null)
  const selected = open && index >= 0 && index < results.length ? index : -1

  // Query text belongs to browser history. A highlight belongs only to this popup.
  useLayoutEffect(() => {
    setIndex(-1)
    setLimit(initialLimit)
    if (popup.current) popup.current.scrollTop = 0
  }, [query])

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
            {query.trim() ? `找到 ${results.length} 项结果` : '试着查一查'}
          </span>
          {results.length === 0 && (
            <p className="search-empty" role="status">
              {emptyMessage(query)}
            </p>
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
