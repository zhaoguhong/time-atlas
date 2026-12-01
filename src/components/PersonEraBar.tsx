import { compactYear } from '../lib/history'
import { personUrl } from '../lib/record-url'
import { type PersonEra, type LifeStop } from '../lib/person-era'
import type { Person } from '../types'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'

interface Props {
  person: Person
  era: PersonEra
  stops: LifeStop[]
  stop: string
  onFocus: (id: string, year: number, span: number) => void
  only: boolean
  onOnly: (value: boolean) => void
  onExit: () => void
}

export default function PersonEraBar({
  person,
  era,
  stops,
  stop,
  onFocus,
  only,
  onOnly,
  onExit,
}: Props) {
  const index = stops.findIndex((item) => item.key === stop)
  const active = stops[index]
  function reset() {
    onFocus('', era.year, era.span)
  }
  function select(id: string) {
    const item = stops.find((item) => item.key === id)
    if (item) onFocus(id, item.year, Math.min(era.span, 12))
    else reset()
  }
  return (
    <section className="person-era-bar" aria-label="人物与同时代史事">
      <div className="person-era-heading">
        <a href={personUrl(person.id)} title={`返回${person.name}人物档案`}>
          {person.name}的时代
        </a>
        <span>
          {era.label} · {era.dates}
        </span>
        <button
          type="button"
          className="end-life"
          aria-label="退出人物时空柱"
          title="退出人物时空柱"
          onClick={onExit}
        >
          <X size={16} />
        </button>
      </div>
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
        <button type="button" onClick={reset}>
          纵览全段
        </button>
      </div>
      <div className="life-display-row">
        <div role="group" aria-label="人物事件显示范围" className="life-display-switch">
          <button aria-pressed={!only} onClick={() => onOnly(false)}>
            同看时代
          </button>
          <button aria-pressed={only} onClick={() => onOnly(true)}>
            只看此人
          </button>
        </div>
        {!only && (
          <span className="life-key">
            <i aria-hidden="true" />
            人物关联史事
          </span>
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
    </section>
  )
}
