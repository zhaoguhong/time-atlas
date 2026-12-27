import { StoryRange } from './StoryRange'
import { siteBase } from '../lib/article-url'
import type { ReactNode } from 'react'

export function Choices({
  label,
  items,
  value,
  change,
}: {
  label: string
  items: readonly string[]
  value: number
  change: (index: number) => void
}) {
  return (
    <div className="story-options">
      <h3>{label}</h3>
      <div className="choice-row" role="group" aria-label={label}>
        {items.map((name, i) => (
          <button type="button" key={name} aria-pressed={i === value} onClick={() => change(i)}>
            {name}
          </button>
        ))}
      </div>
    </div>
  )
}
export function Scale({
  label,
  unit,
  value,
  min,
  max,
  step = 1,
  change,
}: {
  label: string
  unit: string
  value: number
  min: number
  max: number
  step?: number
  change: (value: number) => void
}) {
  const number = value.toLocaleString('zh-CN') + ' ' + unit
  return (
    <label>
      {label}
      <b>{number}</b>
      <StoryRange
        min={min}
        max={max}
        step={step}
        value={value}
        aria-label={label}
        aria-valuetext={number}
        onChange={(e) => change(e.currentTarget.valueAsNumber)}
      />
    </label>
  )
}
export function SourceCredit({ path, children }: { path: string; children: ReactNode }) {
  return (
    <p>
      {children}{' '}
      <a href={siteBase + 'images/topic-films/' + path} target="_blank" rel="noreferrer">
        图源与许可
      </a>
    </p>
  )
}
export function MapMode({
  flat,
  set,
  profile,
  profileLabel,
  hint,
}: {
  flat: boolean
  set: (v: Record<string, number>) => void
  profile?: boolean
  profileLabel?: string
  hint?: string
}) {
  return (
    <>
      <Choices
        label="地形视角"
        items={['斜看山势', '俯视路线']}
        value={Number(flat)}
        change={(flat) => set({ flat })}
      />
      {profile !== undefined && (
        <>
          <div className="choice-row">
            <button
              type="button"
              aria-pressed={profile}
              onClick={() => set({ profile: Number(!profile) })}
            >
              {profile ? '收起地形剖面' : profileLabel}
            </button>
          </div>
          {profile && <p>{hint} 横轴表示距剖面起点的距离，纵向起伏按本段高差绘制。</p>}
        </>
      )}
    </>
  )
}
export function RegionCredit({
  factor,
  coastal,
  detail,
}: {
  factor: number
  coastal?: boolean
  detail?: number
}) {
  return (
    <p>
      现代地形按{' '}
      <a target="_blank" rel="noreferrer" href="https://registry.opendata.aws/terrain-tiles/">
        Mapzen / Tilezen Terrain Tiles
      </a>{' '}
      的美国地质调查局 SRTM{coastal ? '、GMTED2010 和美国国家海洋和大气管理局 ETOPO1' : ''}{' '}
      高程绘制。斜视时起伏放大 {factor} 倍{detail ? '，切到近景地形后放大 ' + detail + ' 倍' : ''}
      。地名按今地约位标注，线条示意走向。
    </p>
  )
}
