import { useId, useState } from 'react'
import { ArrowUpRight, BookOpen, RotateCcw } from 'lucide-react'
import {
  shipwreckDatingClues,
  shipwreckDatingFinding,
  shipwreckDatingSources,
} from '../data/shipwreck-dating'
import '../shipwreck-dating.css'

const firstYear = 1123
const lastYear = 1243
type Clue = (typeof shipwreckDatingClues)[number]['id']
type Selection = Record<Clue, boolean>
const emptySelection: Selection = { jar: false, coin: false, pottery: false }
const position = (year: number) => `${((year - firstYear) / (lastYear - firstYear)) * 100}%`

function interpret({ jar, coin, pottery }: Selection, year: number | null) {
  if (!coin) {
    if (!jar && !pottery)
      return year
        ? `你把界线放在 ${year} 年。选一件船货，看看它能给这个判断添什么依据。`
        : '先选一条线索，观察它在时间轴上留下的是一个年份、几个年份，还是一段时间。'
    if (jar && pottery)
      return year === 1183
        ? '你选的这一轮癸卯接近瓷碗的大致年代。相似的碗可以烧造多年，再看看船上铜钱有没有能与这两字对照的年号。'
        : '瓷碗的大致年代让 1183 年这一轮癸卯更值得查。器物样式可以沿用很多年，再看看钱币上有没有能对照的年号。'
    if (pottery)
      return '相近的碗能帮助辨认一个时期。即使把某年放在这段时间里，凭器形也说不出船最早是哪一年出发的。'
    return year !== null && (year - firstYear) % 60 !== 0
      ? `${year} 年没有轮到癸卯。罐子可以写好后再装船，但仅凭这两个字，无法把出航界线放到 ${year} 年。`
      : '1123、1183 和 1243 年都是癸卯，前后还有别的癸卯年。只读罐上的字，还选不出它指的是哪一轮。'
  }

  if (year === null)
    return jar
      ? '淳熙年间也有一轮癸卯。钱和罐可以相隔多年才上同一条船。试着标出研究者把罐款系在淳熙年间时，出航最早能到哪一年。'
      : '淳熙元宝要到这个年号启用以后才会出现。移动界线，看看钱面年号能把出航时间推到哪一年以后。'
  if (year < 1174)
    return `${year} 年，淳熙这个年号还没有启用。只凭这枚钱，就能断定船最早也要到 1174 年才可能带着它出航。`
  if (!jar)
    return year === 1174
      ? '1174 年是淳熙元年。钱面年号能给出这条界线。要知道这枚钱究竟在哪一年铸造、何时上船，还需别的线索。'
      : `船可能在 ${year} 年出航。只凭钱面年号，最早只能推到 1174 年。${pottery ? '瓷碗的样式另给了一个大致时期。' : '旧钱还能继续使用。'}`
  if (year < 1183)
    return `只看钱的年号，${year} 年已经可以出航。若像研究者那样把罐款系在淳熙十年，那时罐上的字还没写，界线就要推到 1183 年。钱的年号本身定不了旧罐的题写年代。`
  if (year > 1183)
    return `船可能在 ${year} 年出航。依罐款为淳熙十年的推定，1183 年就已可能出航。要把界线再往后移，还需要能排除中间那些年份的材料。`
  return shipwreckDatingFinding + (pottery ? '瓷碗的样式与这个大致时期相合。' : '')
}

// Jar and coin outlines follow the atlas's original nanhai-dating.svg teaching illustration.
function VesselSketch({ clue }: { clue: Clue }) {
  return (
    <svg
      className="wreck-dating__sketch"
      viewBox="0 0 160 110"
      aria-hidden="true"
      focusable="false"
      strokeLinejoin="round"
    >
      {clue === 'jar' && (
        <g transform="translate(80 55) scale(.83) translate(-454 -160)">
          <path
            d="M424 107h58l-3 18q30 21 27 51l-8 31q-43 14-89 0l-7-31q-3-30 25-51z"
            fill="#e7ddc4"
            stroke="#827355"
            strokeWidth="3"
          />
          <path d="M423 114h60m-62 22q31 12 63 0" fill="none" stroke="#8c8064" strokeWidth="2.6" />
          <text x="454" y="177" fill="#4a493e" textAnchor="middle" fontFamily="serif" fontSize="22">
            癸卯
          </text>
        </g>
      )}
      {clue === 'coin' && (
        <g transform="translate(80 55) scale(.86) translate(-133 -158)">
          <circle cx="133" cy="158" r="49" fill="#c2ad74" stroke="#78683f" strokeWidth="3.5" />
          <circle cx="133" cy="158" r="42" fill="none" stroke="#8c7c50" strokeWidth="2" />
          <rect
            x="121"
            y="146"
            width="24"
            height="24"
            fill="var(--wreck-card)"
            stroke="#75643a"
            strokeWidth="3"
          />
        </g>
      )}
      {clue === 'pottery' && (
        <g stroke="#698581" strokeWidth="2.5">
          <path d="M27 41q5 33 42 44l1 6q10 4 21 0l1-6q35-11 41-44z" fill="#bed3cb" />
          <ellipse cx="80" cy="41" rx="53" ry="10" fill="#e4ece2" />
          <path
            d="M44 54q8 14 18 18m-5-15q4 9 12 15m1-14q2 8 6 14m-6 11q10 4 21 0"
            fill="none"
            stroke="#839f94"
            strokeWidth="2"
          />
        </g>
      )}
    </svg>
  )
}

export default function ShipwreckDating() {
  const id = useId()
  const [selected, setSelected] = useState<Selection>(emptySelection)
  const [year, setYear] = useState<number | null>(null)
  const count = Object.values(selected).filter(Boolean).length

  return (
    <section className="wreck-dating" aria-label="南海Ⅰ号断代实验">
      <fieldset className="wreck-dating__clues">
        <legend>
          选取要比较的船货 <small>器物示意</small>
        </legend>
        <div className="wreck-dating__cards">
          {shipwreckDatingClues.map(({ id: clue, label }) => (
            <label key={clue} className="wreck-dating__card" data-active={selected[clue]}>
              <VesselSketch clue={clue} />
              <span className="wreck-dating__card-title">
                <input
                  type="checkbox"
                  aria-label={label}
                  aria-describedby={selected[clue] ? `${id}-${clue}` : undefined}
                  checked={selected[clue]}
                  onChange={(event) => {
                    const checked = event.currentTarget.checked
                    setSelected((previous) => ({ ...previous, [clue]: checked }))
                  }}
                />
                <strong>{label}</strong>
              </span>
            </label>
          ))}
        </div>
        {count > 0 && (
          <ul className="wreck-dating__observations">
            {shipwreckDatingClues
              .filter(({ id: clue }) => selected[clue])
              .map(({ id: clue, observation }) => (
                <li key={clue} id={`${id}-${clue}`}>
                  {observation}
                </li>
              ))}
          </ul>
        )}
      </fieldset>

      <figure className="wreck-dating__figure" aria-label="船货年代对照">
        <figcaption>你认为船最早能在哪一年出航？</figcaption>
        <div
          className="wreck-dating__chart"
          role="img"
          aria-label={[
            '时间轴从 1123 年到 1243 年。',
            selected.jar && '癸卯见于 1123、1183、1243 年。',
            selected.coin && '淳熙年号从 1174 年到 1189 年。',
            selected.pottery && '瓷器样式约在十二世纪末到十三世纪初。',
            year && `你的界线在 ${year} 年。`,
          ]
            .filter(Boolean)
            .join('')}
        >
          <span />
          <div className="wreck-dating__scale">
            <span>1123</span>
            <span>1183</span>
            <span>1243</span>
          </div>
          <span>癸卯</span>
          <div className="wreck-dating__lane">
            {selected.jar &&
              [1123, 1183, 1243].map((y) => (
                <i className="wreck-dating__point" style={{ left: position(y) }} key={y} />
              ))}
          </div>
          <span>淳熙年间</span>
          <div className="wreck-dating__lane">
            {selected.coin && (
              <i className="wreck-dating__era" style={{ left: position(1174), width: '12.5%' }} />
            )}
          </div>
          <span>瓷器样式</span>
          <div className="wreck-dating__lane">
            {selected.pottery && <i className="wreck-dating__period" />}
          </div>
          {year !== null && (
            <div className="wreck-dating__marker">
              <i style={{ left: position(year) }} />
            </div>
          )}
        </div>
        <div className="wreck-dating__slider">
          <label htmlFor={`${id}-year`}>出航界线</label>
          <input
            id={`${id}-year`}
            type="range"
            aria-label="出航年份下限"
            aria-valuetext={year === null ? '尚未判断，滑块在起点 1123 年' : `不早于 ${year} 年`}
            min={firstYear}
            max={lastYear}
            step={1}
            value={year ?? firstYear}
            onChange={(event) => setYear(event.currentTarget.valueAsNumber)}
            onPointerUp={(event) => setYear(event.currentTarget.valueAsNumber)}
            onKeyUp={(event) => {
              if (
                [
                  'Home',
                  'End',
                  'ArrowLeft',
                  'ArrowRight',
                  'ArrowUp',
                  'ArrowDown',
                  'PageUp',
                  'PageDown',
                ].includes(event.key)
              )
                setYear(event.currentTarget.valueAsNumber)
            }}
          />
        </div>
        <div className="wreck-dating__fine">
          <span>{year === null ? '移动滑块选择年份' : `${year} 年`}</span>
          <button
            type="button"
            aria-label="提前一年"
            disabled={(year ?? firstYear) === firstYear}
            onClick={() => setYear(Math.max(firstYear, (year ?? firstYear) - 1))}
          >
            − 一年
          </button>
          <button
            type="button"
            aria-label="推后一年"
            disabled={year === lastYear}
            onClick={() => setYear(Math.min(lastYear, (year ?? firstYear) + 1))}
          >
            ＋ 一年
          </button>
        </div>
      </figure>
      <div className="wreck-dating__result" role="status" aria-atomic="true">
        <strong>{year === null ? '对照线索' : `你的判断 · 不早于 ${year} 年`}</strong>
        <span>{interpret(selected, year)}</span>
      </div>
      <div className="wreck-dating__footer">
        <details>
          <summary>
            <BookOpen size={15} aria-hidden="true" />
            查看研究出处
          </summary>
          <ul>
            {shipwreckDatingSources.map((source) => (
              <li key={source.href}>
                <a href={source.href} target="_blank" rel="noreferrer">
                  {source.label} <ArrowUpRight size={13} aria-hidden="true" />
                </a>
                <span>{source.detail}</span>
              </li>
            ))}
          </ul>
        </details>
        <button
          type="button"
          disabled={count === 0 && year === null}
          onClick={() => {
            setSelected(emptySelection)
            setYear(null)
          }}
        >
          <RotateCcw size={15} aria-hidden="true" />
          重新推断
        </button>
      </div>
    </section>
  )
}
