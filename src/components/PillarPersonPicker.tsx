import { useMemo, useState } from 'react'
import { ChevronDown, UserRound } from 'lucide-react'
import { useReadingCatalog } from '../data/catalog-context'
import { journeyByPerson } from '../data/journeys'
import { matchesPerson } from '../lib/journeys'
import { personEra, type PersonEra } from '../lib/person-era'
import type { Person } from '../types'

export default function PillarPersonPicker({
  current,
  standalone = false,
  onChoose,
}: {
  current?: Person
  standalone?: boolean
  onChoose: (person: Person, era: PersonEra) => void
}) {
  const { people } = useReadingCatalog()
  const [open, setOpen] = useState(standalone)
  const [query, setQuery] = useState('')
  const [limit, setLimit] = useState(12)
  const candidates = useMemo(
    () =>
      open
        ? people
            .flatMap((person) => {
              const era = personEra(person, journeyByPerson.get(person.id))
              return era ? [{ person, era }] : []
            })
            .sort(
              (a, b) =>
                Number(journeyByPerson.has(b.person.id)) -
                  Number(journeyByPerson.has(a.person.id)) || a.era.from - b.era.from,
            )
        : [],
    [open],
  )
  const results = useMemo(
    () => candidates.filter(({ person }) => matchesPerson(person, query)),
    [candidates, query],
  )
  return (
    <section className="pillar-person-picker" data-standalone={standalone || undefined}>
      {!standalone && (
        <button className="life-picker-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
          <UserRound size={19} aria-hidden="true" />
          <span>
            <strong>{current ? '更换人物' : '选择人物'}</strong>
            <small>{current ? current.name : '跟随一个人的一生'}</small>
          </span>
          <ChevronDown size={16} aria-hidden="true" />
        </button>
      )}
      {open && (
        <div className="life-picker-body">
          <input
            type="search"
            aria-label="查找时空柱人物"
            placeholder="输入姓名、字号或别名"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setLimit(12)
            }}
          />
          <div className="life-picker-results">
            {results.slice(0, limit).map(({ person, era }) => (
              <button
                key={person.id}
                aria-pressed={person.id === current?.id}
                onClick={() => onChoose(person, era)}
              >
                <strong>{person.name}</strong>
                <small>{era.dates}</small>
              </button>
            ))}
            {results.length > limit && (
              <button className="life-picker-more" onClick={() => setLimit(limit + 24)}>
                显示更多人物
              </button>
            )}
          </div>
          {!results.length && <p role="status">没有找到有纪年记录的匹配人物。</p>}
        </div>
      )}
    </section>
  )
}
