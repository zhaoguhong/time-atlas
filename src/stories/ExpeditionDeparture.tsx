import { useMemo, useState } from 'react'
import {
  campSnapshot,
  lastDeparture,
  supplyNames,
  tons,
  wayHome,
  type Outcome,
} from '../lib/expedition'
import { locationName, makeRoute } from './expedition-path'
import { StoryRange } from './StoryRange'
import './expedition-departure.css'

// Both columns use elapsed days from departure. Arrival is day zero of camp.
export function lastSafeDay(m: Outcome) {
  const camp = lastDeparture(m, 'camp')
  return camp === null ? (lastDeparture(m, 'march') ?? 0) : m.days + camp
}
function journey(m: Outcome, day: number) {
  return day > m.days ? wayHome(m, 'camp', day - m.days) : wayHome(m, 'march', day)
}
export function firstDifference(a: Outcome, b: Outcome) {
  const limit = Math.max(a.days + a.hold, b.days + b.hold)
  for (let day = 1; day <= limit; day++) {
    if ((journey(a, day)?.shortfall === 0) !== (journey(b, day)?.shortfall === 0)) return day
  }
  return null
}
export function storeBalances(m: Outcome, elapsed: number) {
  const km = m.march[elapsed]?.km ?? m.distance
  return {
    江口: km < m.middle ? m.middleStore : m.leftMiddle,
    斜峪关: km < m.north ? m.northStore : campSnapshot(m, Math.max(0, elapsed - m.days)).unreceived,
  }
}
function verdict(m: Outcome, day: number) {
  if (day > m.days + m.hold) return '第 ' + (m.days + m.hold) + ' 天后就断粮了。'
  const trip = journey(m, day)
  if (!trip) return '运队还在途中，今天不能全军折返。'
  if (!trip.km) return '全军尚未出发。'
  const last = trip.legs[trip.legs.length - 1]
  const first = trip.legs[0]
  const stop = first.draw ? '先在' + first.to + '补 ' + tons(first.draw) + ' 吨。' : ''
  if (trip.shortfall) return stop + '回到' + last.to + '还差 ' + tons(trip.shortfall) + ' 吨。'
  return stop + '能回到' + m.origin + '，余 ' + tons(trip.stock) + ' 吨。'
}

type Locate = (day: number) => void
export function PredictDeparture({ m, locate }: { m: Outcome; locate: Locate }) {
  const [guess, change] = useState(Math.max(1, Math.floor(m.loaded / m.daily / 3)))
  const [checked, check] = useState(false)
  const last = checked ? lastSafeDay(m) : 0
  return (
    <details className="march-prediction">
      <summary>出发前猜一猜，最晚哪天要回头？</summary>
      <p>
        从{m.origin}出发，{supplyNames[m.plan.supply]}，带粮 {tons(m.loaded)} 吨。每天吃{' '}
        {tons(m.daily)} 吨，过江口后{m.plan.delay ? '受阻 ' + m.plan.delay + ' 天' : '一路畅通'}
        。去程、停留和驻营都算在内。
      </p>
      <label>
        预计收队日<b>第 {guess} 天</b>
        <StoryRange
          min={1}
          max={m.days + m.hold}
          aria-label="预计折返日"
          value={guess}
          onChange={(e) => {
            change(e.target.valueAsNumber)
            check(false)
          }}
        />
      </label>
      <div className="choice-row">
        <button onClick={() => check(true)}>核对回程粮</button>
      </div>
      {checked && (
        <>
          <p role="status" className="story-note">
            {guess === last
              ? '猜中了。'
              : (guess < last ? '早了 ' : '晚了 ') + Math.abs(guess - last) + ' 天。'}
            第 {guess} 天收队，{verdict(m, guess)}
            {last !== guess && '最晚可以在第 ' + last + ' 天收队。'}
          </p>
          <div className="choice-row">
            <button onClick={() => locate(last)}>在地图上看最晚折返日</button>
            {guess !== last && <button onClick={() => locate(guess)}>看我选的那天</button>}
          </div>
        </>
      )}
    </details>
  )
}

function Force({ m, label, day }: { m: Outcome; label: string; day: number }) {
  const route = useMemo(() => makeRoute(m.origin), [m.origin])
  const record = m.march[day] ?? m.camp[day - m.days - 1]
  if (!record)
    return (
      <div>
        <b>{label}</b> · {verdict(m, day)}
      </div>
    )
  const balance = storeBalances(m, day)
  const x = (km: number) => (km * 100) / m.length + '%'
  const elevation = route.points.map(([, , z], i) => i + ',' + (74 - (z - 400) * 0.046)).join(' ')
  return (
    <div className="march-position">
      <b>{label}</b> · {locationName(route, record.km)} · 余 {tons(record.stock)} 吨
      <div className="march-position-chart" aria-hidden="true">
        <svg viewBox={'0 0 ' + (route.points.length - 1) + ' 80'} preserveAspectRatio="none">
          <polygon
            points={'0,80 ' + elevation + ' ' + (route.points.length - 1) + ',80'}
            fill="currentColor"
            opacity=".25"
          />
          <polyline
            points={elevation}
            stroke="currentColor"
            fill="none"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        {m.plan.supply > 0 && (
          <>
            <i style={{ left: x(m.middle) }} />
            <i style={{ left: x(m.north) }} />
          </>
        )}
        <span style={{ left: x(record.km) }} />
      </div>
      <small>
        {m.origin}起行 {Math.floor(record.km)} 公里 ·{' '}
        {m.plan.supply
          ? '江口 ' + tons(balance.江口) + ' 吨 · 斜峪关 ' + tons(balance.斜峪关) + ' 吨'
          : '沿途无仓'}
      </small>
      {verdict(m, day)}
    </div>
  )
}

export function DepartureComparison({
  split,
  day,
  set,
  syncMarch,
  prior,
  current,
  locate,
}: {
  split: number | null
  day: number
  set: Locate
  syncMarch: boolean
  prior: Outcome
  current: Outcome
  locate: Locate
}) {
  return (
    <div className="story-module march-departures">
      <h3>
        {split === null ? '两军能折返的日子相同' : '第 ' + split + ' 天，第一次只有一支队伍能返回'}
      </h3>
      <small>按出发后的天数对齐，含驻营。圆点是军队，竖线是仓。粮数按当天收队时计算。</small>
      <label>
        从出发算起<b>第 {day} 天</b>
        <StoryRange
          min={1}
          max={Math.max(prior.days + prior.hold, current.days + current.hold)}
          aria-label="对照日次"
          value={day}
          onChange={(e) => set(e.target.valueAsNumber)}
        />
      </label>
      <div aria-live="polite" aria-atomic="true">
        <Force m={prior} day={day} label="对照" />
        <Force m={current} day={day} label="当前" />
      </div>
      {syncMarch && (
        <small>
          {day <= current.days
            ? '拖动日次，地图会跟随当前方案。'
            : current.reached
              ? '行军图停在抵达当天。驻营期间请打开驻营图查看接运。'
              : '当前方案已停步，行军图停在最后一天。'}
        </small>
      )}
      <div className="choice-row">
        {split !== null && <button onClick={() => set(split)}>回到这一天</button>}
        <button onClick={() => set(lastSafeDay(prior))}>对照方案最晚折返</button>
        <button onClick={() => set(lastSafeDay(current))}>当前方案最晚折返</button>
        {(!syncMarch || day > current.days) && day <= current.days + current.hold && (
          <button
            onClick={(e) => {
              e.currentTarget.closest('dialog')?.close()
              locate(day)
            }}
          >
            在地图看当前方案
          </button>
        )}
      </div>
    </div>
  )
}
