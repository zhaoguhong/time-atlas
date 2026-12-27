import { useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { storyPath } from '../data/topic-stories'
import { regionProjector, terrainSource } from '../stories/regions'
import type { Position } from '../stories/StoryMap'
import { sichuanMap, outcomes } from '../stories/sichuan-geography'
import { routePointer } from '../stories/route-pointer'
import '../twin-cities.css'

const plane = regionProjector('sichuan', null, 0)
const {
  grid: { km },
  photo,
} = terrainSource('sichuan')
const u = 344,
  v = 222
function plot(p: Position) {
  const { x, y } = plane(p)
  return { x: x + u, y: y + v }
}

function Comparison({ year }: { year: number }) {
  const { stops, lines } = sichuanMap(5, year)
  const [title, note] = outcomes[year]
  return (
    <svg
      className="pass-comparison"
      viewBox="0 0 424 348"
      role="img"
      aria-label={title + '。' + note}
    >
      <image href={photo} x={u - km / 2} y={v - km / 2} width={km} height={km} />
      {lines.map((line) => {
        const points = line.points.map(plot)
        const arrow = routePointer(points, true)
        const path = points.map(({ x, y }) => x + ',' + y).join(' ')
        return (
          <g key={line.id} fill="none" strokeLinecap="round" strokeLinejoin="round">
            <polyline points={path} stroke="#fff6dc" strokeWidth="7" />
            <polyline
              points={path}
              stroke={line.color}
              strokeWidth="4"
              strokeDasharray="6 8"
              className="twin-traffic"
            />
            {arrow && (
              <path
                d="M-10 -6L0 0L-10 6"
                stroke={line.color}
                strokeWidth="5"
                transform={'translate(' + arrow.x + ' ' + arrow.y + ') rotate(' + arrow.angle + ')'}
              />
            )}
          </g>
        )
      })}
      {stops.map(({ key, name, point, color, selected }) => {
        const { x, y } = plot(point)
        const left =
          ['chengdu', 'you', 'fu', 'yin', 'jian'].includes(key) || (year === 2 && key === 'pass')
        const dy = key === 'jian' ? 18 : key === 'pass' ? -6 : 8
        return (
          <g transform={'translate(' + x + ' ' + y + ')'} key={key}>
            {selected && <circle r={13} fill="none" stroke={color} strokeWidth={2} />}
            <circle r={selected ? 8 : 6} stroke="#fff6dc" strokeWidth={3} fill={color} />
            <text
              className="twin-city-label"
              x={left ? -18 : 18}
              y={dy}
              textAnchor={left ? 'end' : 'start'}
            >
              {name}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
export default function SichuanActivity() {
  const [year, choose] = useState(0)
  return (
    <div className="twin-inline">
      <div role="group" aria-label="比较三次剑门战事">
        {outcomes.map(([name], i) => (
          <button type="button" key={name} onClick={() => choose(i)} aria-pressed={i === year}>
            {name}
          </button>
        ))}
      </div>
      <Comparison year={year} />
      <p role="status">{outcomes[year][1]}</p>
      <small>
        北在上，虚线只示意进军方向。底图用现代地形。{year === 2 ? '来苏小路的具体位置未标出。' : ''}
      </small>
      <a href={import.meta.env.BASE_URL + storyPath('sichuan') + '#contest=' + year + '&scene=6'}>
        带着{outcomes[year][0]}的战局看立体地形 <ArrowUpRight size={15} />
      </a>
    </div>
  )
}
