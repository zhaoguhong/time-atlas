import type { readTransect, Transect } from './regions'
import { StoryRange } from './StoryRange'
import './terrain-section.css'

export interface SectionControl {
  line: Transect
  index: number
  change: (i: number) => void
}
export function TerrainSection({
  control: { line, index, change },
  points,
}: {
  control: SectionControl
  points: ReturnType<typeof readTransect>
}) {
  const { km, meters } = points[index]
  const top = Math.ceil(Math.max(...points.map((p) => p.meters)) / 100) * 100
  const screenY = (z: number) => 98 - (z * 91) / top
  const ridge = points.map(({ meters }, i) => i + ',' + screenY(meters)).join(' ')
  const label = '距起点约 ' + km + ' 公里，海拔约 ' + Math.round(meters / 10) * 10 + ' 米'
  return (
    <div className="terrain-section">
      <div>
        <span>{line.labels[0]}</span>
        <b>
          {km} 公里 · 约 {Math.round(meters / 10) * 10} 米
        </b>
        <span>{line.labels[1]}</span>
      </div>
      <div className="terrain-ridge">
        <svg aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 100 100">
          <polygon points={'0,100 ' + ridge + ' 100,100'} fill="#edc37e" fillOpacity=".62" />
          <polyline
            points={ridge}
            stroke="#ffe4a3"
            strokeWidth="1.6"
            vectorEffect="non-scaling-stroke"
            fill="none"
          />
          <path
            d={'M' + index + ' 0v100'}
            stroke="white"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <StoryRange
          aria-label="地形剖面位置"
          aria-valuetext={label}
          max={100}
          value={index}
          onChange={(e) => change(e.currentTarget.valueAsNumber)}
        />
      </div>
    </div>
  )
}
