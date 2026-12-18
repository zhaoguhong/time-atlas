import { taiwanReturnedByYearEnd } from '../data/modern-map-places'
import {
  compactYear,
  formatEventDate,
  MAX_YEAR,
  TERRITORY_MAX_YEAR,
  toOrdinal,
} from '../lib/history'
import type { HistoryEvent } from '../types'
import type { PolitySummary } from '../data/polity-catalog'

export default function ComparisonPanel({
  year,
  reference,
  referenceNote,
  events,
  dynasties,
  onEvent,
  onDynasty,
  all,
  onAll,
  scopeLabel = '中外历史',
  showChineseGeography = true,
}: {
  year: number
  reference: number
  referenceNote: string
  events: HistoryEvent[]
  dynasties: PolitySummary[]
  onEvent: (id: string) => void
  onDynasty: (id: string) => void
  all: boolean
  onAll: (value: boolean) => void
  scopeLabel?: string
  showChineseGeography?: boolean
}) {
  const from = Math.min(year, reference),
    to = Math.max(year, reference)
  const interval = events.filter(
    (event) => event.year <= to && (event.endYear ?? event.year) >= from,
  )
  const visible = all ? interval : interval.filter((event) => event.importance >= 4)
  const polities = dynasties.filter((dynasty) => dynasty.from <= to && dynasty.to >= from)
  const duration = Math.max(1, toOrdinal(to) - toOrdinal(from))
  return (
    <article className="comparison-reading">
      <span className="eyebrow">年份对比 · {scopeLabel}</span>
      <h2>
        {compactYear(from)}—{compactYear(to)}年
      </h2>
      <p>
        相隔 {Math.abs(toOrdinal(to) - toOrdinal(from))} 年。
        {referenceNote}
      </p>
      <div className="comparison-years">
        {[from, to].map((value, index) => (
          <section key={index}>
            <h3>{compactYear(value)}年</h3>
            {showChineseGeography && value > TERRITORY_MAX_YEAR && value <= MAX_YEAR && (
              <p>
                台湾、澎湖年末状态 ·
                {taiwanReturnedByYearEnd(value) ? ' 中国' : ' 仍处于日本殖民统治时期'}
              </p>
            )}
            <p>本版档案阅读区间包含此年的朝代 / 政权</p>
            {dynasties
              .filter((dynasty) => dynasty.from <= value && dynasty.to >= value)
              .map((dynasty) => (
                <button key={dynasty.id} onClick={() => onDynasty(dynasty.id)}>
                  {dynasty.name}
                </button>
              ))}
          </section>
        ))}
      </div>
      <h3>同时期的朝代 / 政权</h3>
      <p className="person-relation-note">
        时间带表示档案阅读区间，具体建立、变迁与存续纪年请参阅档案说明，不代表疆域面积或统治范围。地图资料的适用区间可能不同。
      </p>
      <div className="polity-timebands">
        {polities.map((dynasty) => (
          <button key={dynasty.id} onClick={() => onDynasty(dynasty.id)}>
            <span>
              {dynasty.name}
              <small>
                {compactYear(dynasty.from)}—{compactYear(dynasty.to)}
              </small>
            </span>
            <span className="polity-timeband">
              <i
                style={{
                  left: `${(Math.max(0, toOrdinal(dynasty.from) - toOrdinal(from)) / duration) * 100}%`,
                  width: `${Math.max(1, ((Math.min(toOrdinal(to), toOrdinal(dynasty.to)) - Math.max(toOrdinal(from), toOrdinal(dynasty.from))) / duration) * 100)}%`,
                }}
              />
            </span>
          </button>
        ))}
      </div>
      <h3>这段时间的历史线索 · {interval.length} 件</h3>
      <p>史事按年份排列，并随当前历史范围、地区和筛选条件更新。</p>
      <label className="check-label">
        <input type="checkbox" checked={all} onChange={(e) => onAll(e.target.checked)} />
        显示全部记录（默认主要节点）
      </label>
      {!visible.length && <p>当前筛选没有主要节点，可显示全部记录或调整对比年份。</p>}
      <div className="archive-event-list">
        {visible.map((event) => (
          <button key={event.id} onClick={() => onEvent(event.id)}>
            <small>
              {formatEventDate(event)} · {event.category}
            </small>
            <strong>{event.title}</strong>
            <span>{event.summary}</span>
          </button>
        ))}
      </div>
    </article>
  )
}
