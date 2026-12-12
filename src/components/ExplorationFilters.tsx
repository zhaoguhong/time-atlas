import { useEffect, useState } from 'react'
import { ArrowDown } from 'lucide-react'
import { eventCategories as categories, type EventCategoryFilter } from '../lib/event-categories'
import { places } from '../lib/exploration'
import { compactYear, MAX_YEAR, MIN_YEAR, PILLAR_MAX_YEAR, scopeDescription } from '../lib/history'
import type { EventScope, ExplorationFilter, MapBounds } from '../types'

interface RangeProps {
  value: ExplorationFilter
  onChange: (value: ExplorationFilter) => void
  bounds: MapBounds | null
  open: boolean
  onOpen: (value: boolean) => void
}

export default function ExplorationFilters({
  value: exploration,
  bounds,
  open,
  onOpen,
  onChange,
  year,
  visualization,
  scope,
  category,
  count,
  onCategory,
  onScope,
}: RangeProps & {
  year: number
  visualization: 'map' | 'pillar'
  scope: EventScope
  category: EventCategoryFilter
  count: number
  onCategory: (value: EventCategoryFilter) => void
  onScope: (scope: EventScope) => void
}) {
  const maximum = visualization === 'pillar' ? PILLAR_MAX_YEAR : MAX_YEAR
  const scopeOptions: [EventScope, string][] =
    visualization === 'pillar'
      ? [
          ['period', '当前画布'],
          ['nearby', '前后5年'],
          ['year', '仅当年'],
        ]
      : [
          ['year', '仅当年'],
          ['nearby', '前后5年'],
          ['period', '整个时期'],
        ]
  return (
    <>
      <div className="event-list-controls">
        <div className="event-list-heading">
          <h3>
            {exploration.range
              ? '自定时间段'
              : scope === 'year'
                ? '当年事件'
                : scope === 'nearby'
                  ? compactYear(year) + ' 年附近'
                  : visualization === 'pillar'
                    ? '当前画布'
                    : '这一时期'}
            <span>{count} 件</span>
          </h3>
        </div>
        <div className="mobile-event-filters">
          <select
            aria-label="筛选事件时间范围"
            value={exploration.range ? 'custom' : scope}
            onChange={(event) => onScope(event.target.value as EventScope)}
          >
            {exploration.range && (
              <option value="custom" disabled>
                自定时间段
              </option>
            )}
            {scopeOptions.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          <select
            aria-label="筛选事件类别"
            value={category}
            onChange={(event) => onCategory(event.target.value as EventCategoryFilter)}
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item === '全部' ? '全部类别' : item}
              </option>
            ))}
          </select>
        </div>
        <div className="event-scope" role="group" aria-label="事件时间范围">
          {scopeOptions.map(([value, label]) => (
            <button
              key={value}
              aria-pressed={!exploration.range && scope === value}
              className={!exploration.range && scope === value ? 'active' : ''}
              onClick={() => onScope(value)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="category-filters" role="group" aria-label="事件类别">
        {categories.map((item) => (
          <button
            key={item}
            className={category === item ? 'active' : ''}
            aria-pressed={category === item}
            onClick={() => onCategory(item)}
          >
            {item}
          </button>
        ))}
      </div>
      <p className="list-description">
        {exploration.range
          ? `${compactYear(exploration.range[0])}—${compactYear(exploration.range[1])}年`
          : visualization === 'pillar' && scope === 'period'
            ? '当前时间范围内的全部已收录事件，画布仅展示部分节点'
            : scopeDescription(year, scope, maximum)}{' '}
        · {exploration.range || scope === 'period' ? '按时间顺序' : '距当前年份由近及远'}
        <ArrowDown size={11} />
      </p>
      {visualization === 'map' && (
        <div className="map-event-scope">
          <button
            aria-pressed={!!exploration.bounds}
            disabled={!exploration.bounds && !bounds}
            onClick={() =>
              onChange({
                ...exploration,
                bounds: exploration.bounds ? null : bounds,
                place: '',
              })
            }
          >
            {exploration.bounds ? '取消地图范围限制' : '只看当前地图范围'}
          </button>
          <small>
            {exploration.bounds
              ? '已固定选取范围；移动地图后可在“地点与时间段”重新选取。'
              : exploration.place
                ? '当前按所选地点筛选。'
                : scope === 'nearby' && !exploration.range
                  ? '“附近”指时间相近，地点不限。'
                  : '当前显示各地史事。'}
          </small>
        </div>
      )}
      <PlaceAndRange
        value={exploration}
        onChange={onChange}
        bounds={visualization === 'map' ? bounds : null}
        open={open}
        onOpen={onOpen}
        maximum={maximum}
      />
    </>
  )
}

function PlaceAndRange({
  value,
  onChange,
  bounds,
  open,
  onOpen,
  maximum,
}: RangeProps & { maximum: number }) {
  const [from, setFrom] = useState(String(value.range?.[0] ?? ''))
  const [to, setTo] = useState(String(value.range?.[1] ?? ''))
  const [error, setError] = useState('')
  useEffect(() => {
    setError('')
    setFrom(String(value.range?.[0] ?? ''))
    setTo(String(value.range?.[1] ?? ''))
  }, [value.range])
  const active = !!value.place || !!value.range || !!value.bounds
  return (
    <details
      className="exploration-filters"
      open={open}
      onToggle={(event) => onOpen(event.currentTarget.open)}
    >
      <summary>
        地点与时间段
        {value.range
          ? ` · ${compactYear(value.range[0])}—${compactYear(value.range[1])}年`
          : active
            ? ' · 筛选中'
            : ''}
      </summary>
      <div>
        <label>
          地点
          <select
            aria-label="筛选事件地点"
            value={value.place}
            onChange={(e) => onChange({ ...value, place: e.target.value, bounds: null })}
          >
            <option value="">全部地点</option>
            {places.map((place) => (
              <option value={place.id} key={place.id}>
                {place.name}
              </option>
            ))}
          </select>
        </label>
        {bounds && value.bounds && (
          <button onClick={() => onChange({ ...value, bounds, place: '' })}>
            按当前地图重新选取范围
          </button>
        )}
        {value.bounds && (
          <p>
            已限定地图范围。
            <button onClick={() => onChange({ ...value, bounds: null })}>取消范围</button>
          </p>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault()
            const a = Number(from),
              b = Number(to)
            if (
              ![from, to].every((s) => /^-?\d+$/.test(s)) ||
              ![a, b].every(
                (n) => Number.isInteger(n) && n !== 0 && n >= MIN_YEAR && n <= maximum,
              ) ||
              a > b
            ) {
              setError(`请按先后输入前10000至${maximum}年，公元前用负数，没有0年。`)
              return
            }
            setError('')
            onChange({ ...value, range: [a, b] })
          }}
        >
          <label>
            起年
            <input
              aria-label="筛选起始年份"
              inputMode="text"
              value={from}
              placeholder="例如 618"
              onChange={(e) => setFrom(e.target.value)}
            />
          </label>
          <label>
            止年
            <input
              aria-label="筛选结束年份"
              inputMode="text"
              value={to}
              placeholder="例如 907"
              onChange={(e) => setTo(e.target.value)}
            />
          </label>
          <button type="submit">应用时间段</button>
        </form>
        {error && <p role="alert">{error}</p>}
        {value.range && (
          <p>
            {compactYear(value.range[0])}—{compactYear(value.range[1])}年 · 代替“当年 / 前后五年 /
            整个时期”范围
          </p>
        )}
        {active && (
          <button
            onClick={() => {
              onChange({ place: '', range: null, bounds: null })
              setError('')
            }}
          >
            清除地点与时间段
          </button>
        )}
      </div>
    </details>
  )
}
