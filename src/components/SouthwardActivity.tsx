import { useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { storyPath } from '../data/topic-stories'
import { campaigns } from '../stories/southward-geography'
import '../twin-cities.css'

const battlefields = [
  [
    ['曹军北岸营寨', 215, 47],
    ['黄盖', 215, 216],
  ],
  [
    ['三峡', 61, 57],
    ['夏口', 195, 57],
    ['建业', 362, 57],
    ['王濬的船队', 112, 218],
    ['吴军设铁链', 320, 218],
  ],
  [
    ['横江', 71, 51],
    ['广陵', 355, 51],
    ['采石', 71, 219],
    ['建康', 215, 192],
    ['京口', 355, 219],
  ],
] as const
const paths = [['M215 169V84'], ['M64 119H354'], ['M71 79V164', 'M355 79V164']]
function Boat({ x, y }: { x: number; y: number }) {
  return (
    <g
      transform={'translate(' + x + ' ' + y + ')'}
      stroke="#683b1e"
      strokeWidth={3}
      strokeLinejoin="round"
    >
      <path d="M-26 0Q0 4 26 0L15 10H-16Z" fill="#a25034" />
      <path d="M-6 -26V1M-6 -23Q16 -19 18 -5H-6Z" fill="#f6d69b" />
    </g>
  )
}
function River({ year, after }: { year: number; after: boolean }) {
  const [title, before, result] = campaigns[year]
  return (
    <svg
      className="river-battle"
      viewBox="0 0 430 250"
      role="img"
      aria-label={title + '。' + (after ? result : before)}
    >
      <rect width={430} height={250} fill="#e8d8b3" />
      <path
        d="M0 70C155 95 270 61 430 67V174C226 151 126 195 0 171Z"
        stroke="#afaa7f"
        strokeWidth={7}
        fill="#367982"
      />
      <path
        d="M0 104Q105 122 259 99T460 100M0 153C166 173 278 123 430 146"
        fill="none"
        stroke="#aad5c9"
        strokeWidth={2}
        opacity=".65"
      />
      {year === 1 && (
        <path
          d="M267 77V164"
          strokeWidth={6}
          strokeDasharray="4 4"
          stroke="#292831"
          opacity={after ? 0.26 : 1}
        />
      )}
      {after &&
        paths[year].map((d, i) => (
          <g key={d} stroke="#fff4c6" fill="none" strokeWidth="5">
            <path d={d} className="twin-traffic" />
            <path
              d="M-13 -9L0 0L-13 9"
              strokeLinecap="round"
              strokeLinejoin="round"
              transform={
                year === 0
                  ? 'translate(215 84)rotate(-90)'
                  : year === 1
                    ? 'translate(354 119)'
                    : 'translate(' + (i ? 355 : 71) + ' 164)rotate(90)'
              }
            />
          </g>
        ))}
      {year === 0 ? (
        <Boat x={215} y={after ? 119 : 167} />
      ) : year === 1 ? (
        <>
          <Boat x={after ? 311 : 49} y={122} />
          <Boat x={after ? 241 : 119} y={141} />
        </>
      ) : (
        <>
          <Boat x={71} y={after ? 124 : 90} />
          <Boat x={355} y={after ? 124 : 90} />
        </>
      )}
      {year === 0 && after && (
        <path
          d="M300 51Q288 41 301 27Q301 37 308 35Q304 20 313 13Q311 26 322 33Q330 46 318 52Z"
          fill="#bc4820"
        />
      )}
      {battlefields[year].map(([name, x, y]) => (
        <text className="twin-city-label" key={name} x={x} y={y} textAnchor="middle">
          {name}
        </text>
      ))}
    </svg>
  )
}

export default function SouthwardActivity() {
  const [year, choose] = useState(0)
  const [after, toggle] = useState(false)
  const [name, before, result] = campaigns[year]
  return (
    <div className="twin-inline">
      <div role="group" aria-label="比较长江上的三场仗">
        {campaigns.map(([label], i) => (
          <button type="button" key={label} aria-pressed={year === i} onClick={() => choose(i)}>
            {label}
          </button>
        ))}
      </div>
      <River year={year} after={after} />
      <div role="group" aria-label="查看交战前后">
        <button type="button" aria-pressed={!after} onClick={() => toggle(false)}>
          交锋前
        </button>
        <button type="button" aria-pressed={after} onClick={() => toggle(true)}>
          船往哪边走
        </button>
      </div>
      <p role="status">{after ? result : before}</p>
      <small>两岸关系示意，北岸在上，水流向右。每一仗选取不同江段，河道和间距均作简化。</small>
      <a
        href={import.meta.env.BASE_URL + storyPath('southward') + '#campaign=' + year + '&scene=5'}
      >
        在地形图上看{name} <ArrowUpRight size={15} />
      </a>
    </div>
  )
}
