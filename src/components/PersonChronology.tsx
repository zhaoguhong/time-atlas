import { useLayoutEffect, useMemo, useRef } from 'react'
import { ChevronDown } from 'lucide-react'
import { compactYear } from '../lib/history'
import type { LifeStop } from '../lib/person-era'

interface Props {
  visible: boolean
  stops: LifeStop[]
  selected: string
  onSelect: (stop: LifeStop) => void
}

export default function PersonChronology({ visible, stops, selected, onSelect }: Props) {
  const active = useRef<HTMLLIElement>(null)
  const years = useMemo(() => {
    const groups = new Map<number, LifeStop[]>()
    for (const stop of stops) {
      const group = groups.get(stop.year)
      if (group) group.push(stop)
      else groups.set(stop.year, [stop])
    }
    return Array.from(groups)
  }, [stops])

  useLayoutEffect(() => {
    if (visible) active.current?.querySelector('button')?.scrollIntoView({ block: 'nearest' })
  }, [selected, visible])

  return (
    <section
      hidden={!visible}
      className="person-chronology"
      aria-label="按年份逐条看事件"
      tabIndex={0}
    >
      {years.length === 0 && <p>这个人物暂时没有可展示的纪年记录。</p>}
      <ol className="chronology-years">
        {years.map(([year, records]) => (
          <li key={year} className="chronology-year">
            <h3>{compactYear(year)}年</h3>
            <ul>
              {records.map((stop) => {
                const open = selected === stop.key
                return (
                  <li key={stop.key} ref={open ? active : undefined}>
                    <button aria-expanded={open} onClick={() => onSelect(stop)}>
                      <span>
                        <small>{stop.group}</small>
                        <strong>{stop.title}</strong>
                      </span>
                      <ChevronDown size={16} aria-hidden="true" />
                    </button>
                    {open && (
                      <div className="chronology-detail">
                        {stop.detail && <p>{stop.detail}</p>}
                        <a
                          href={stop.href}
                          target={stop.external ? '_blank' : undefined}
                          rel={stop.external ? 'noreferrer' : undefined}
                        >
                          {stop.linkText}
                        </a>
                      </div>
                    )}
                  </li>
                )
              })}
            </ul>
          </li>
        ))}
      </ol>
    </section>
  )
}
