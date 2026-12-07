import { compactYear } from '../lib/history'
import { personUrl } from '../lib/record-url'
import { type PersonEra, type PersonEraView, type LifeStop } from '../lib/person-era'
import type { Person } from '../types'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'

const views = [
  ['era', '同看时代'],
  ['chronology', '人物年表'],
  ['person', '生平时间轴'],
] as const

export default function PersonEraBar({
  person,
  era,
  view,
  onView,
  onPeople,
  onNodes,
  onExit,
}: {
  person: Person
  era: PersonEra
  view: PersonEraView
  onView: (value: PersonEraView) => void
  onPeople: (trigger: HTMLElement) => void
  onNodes: (trigger: HTMLElement) => void
  onExit: () => void
}) {
  return (
    <section className="person-era-bar" aria-label="人物与同时代史事">
      <div className="person-era-heading">
        <div className="person-era-identity">
          <a href={personUrl(person.id)} aria-label={`查看${person.name}的人物档案`}>
            {person.name}
          </a>
          <span title={era.label}>{era.dates}</span>
        </div>
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={(event) => onPeople(event.currentTarget)}
        >
          换人
        </button>
        <button
          type="button"
          aria-haspopup="dialog"
          className="life-node-trigger"
          aria-label="查找人物记录"
          onClick={(event) => onNodes(event.currentTarget)}
        >
          找记录
        </button>
        <button
          type="button"
          className="end-life"
          aria-label="退出人物时空柱"
          title="退出人物时空柱"
          onClick={onExit}
        >
          <X size={17} aria-hidden="true" />
        </button>
      </div>
      <div role="group" aria-label="人物视图" className="life-display-switch">
        {views.map(([id, label]) => (
          <button key={id} aria-pressed={view === id} onClick={() => onView(id)}>
            {label}
          </button>
        ))}
      </div>
    </section>
  )
}

export function PersonEraTools({
  era,
  stops,
  stop,
  onFocus,
  onReset,
  onDone,
  reading,
}: {
  era: PersonEra
  stops: LifeStop[]
  stop: string
  onFocus: (id: string, year: number, span: number) => void
  onReset: () => void
  onDone: () => void
  reading: boolean
}) {
  const index = stops.findIndex((item) => item.key === stop)
  const active = stops[index]
  function select(id: string) {
    const item = stops.find((item) => item.key === id)
    if (item) onFocus(id, item.year, Math.min(era.span, 12))
    else onReset()
  }
  return (
    <div className="person-era-node-panel">
      <div className="person-era-tools">
        {stops.length > 0 && (
          <select
            aria-label="定位人物年谱或关联史事"
            value={stop}
            onChange={(e) => select(e.target.value)}
          >
            <option value="">选择人物节点</option>
            {(['档案纪年', '已核对的年谱', '关联史事'] as const).map((group) => {
              const items = stops.filter((s) => s.group === group)
              return (
                items.length > 0 && (
                  <optgroup key={group} label={group}>
                    {items.map((s) => (
                      <option key={s.key} value={s.key}>
                        {compactYear(s.year)}年 · {s.title}
                      </option>
                    ))}
                  </optgroup>
                )
              )
            })}
          </select>
        )}
        {stops.length > 0 && (
          <div className="life-step-buttons">
            <button
              type="button"
              disabled={index <= 0}
              aria-label="上一个人物节点"
              title="上一个人物节点"
              onClick={() => select(stops[index - 1].key)}
            >
              <ChevronLeft size={15} />
            </button>
            <button
              type="button"
              disabled={index >= stops.length - 1}
              aria-label="下一个人物节点"
              title="下一个人物节点"
              onClick={() => select(stops[index + 1].key)}
            >
              <ChevronRight size={15} />
            </button>
          </div>
        )}
      </div>
      {active && (
        <p className="person-era-detail">
          {active.detail && <>{active.detail} </>}
          <a
            href={active.href}
            target={active.external ? '_blank' : undefined}
            rel={active.external ? 'noreferrer' : undefined}
          >
            {active.linkText}
          </a>
        </p>
      )}
      <div className="person-era-node-actions">
        {!reading && (
          <button
            onClick={() => {
              onReset()
              onDone()
            }}
          >
            恢复完整生平时段
          </button>
        )}
        <button onClick={onDone}>返回{reading ? '年表' : '时间轴'}</button>
      </div>
    </div>
  )
}
