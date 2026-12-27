import { useEffect, useMemo, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Pause, Play, ArrowRight } from 'lucide-react'
import {
  campMilestones,
  campSnapshot,
  carriers,
  encodeComparison,
  homeLog,
  initialPlan,
  lastDeparture,
  marchGap,
  origins,
  planFromParams,
  planRanges,
  readComparison,
  seasons,
  simulate,
  supplyNames,
  tons,
  wayHome,
  type Plan,
  type Outcome,
} from '../lib/expedition'
import { siteBase } from '../lib/article-url'
import { challengeStores, readChallenge, type Challenge } from '../lib/expedition-challenge'
import { ChallengeEntry, ChallengePanel, stopChallenge, trialResult } from './ExpeditionChallenge'
import { PredictDeparture, storeBalances } from './ExpeditionDeparture'
import { ExpeditionMap } from './ExpeditionMap'
import { ComparisonReport, PlanComparison } from './PlanComparison'
import { makeRoute, locationName, type ExpeditionRoute } from './expedition-path'
import { numberParam, type StoryRenderer, type StoryControls } from './StoryReader'
import { StoryRange } from './StoryRange'
import './expedition.css'

type Adjust = (options: Partial<Plan>) => void

function Param({
  field,
  plan,
  adjust,
  label,
  value,
}: {
  field: keyof Plan
  plan: Plan
  adjust: Adjust
  label: string
  value: string
}) {
  const [min, max, step] = planRanges[field]
  return (
    <label className="march-field">
      {label}
      <b>{value}</b>
      <StoryRange
        aria-label={label}
        aria-valuetext={value}
        min={min}
        max={max}
        step={step}
        value={plan[field]}
        onChange={(e) => adjust({ [field]: e.target.valueAsNumber })}
      />
    </label>
  )
}
function Options({
  label,
  choices,
  field,
  plan,
  adjust,
}: {
  label: string
  choices: string[]
  field: keyof Plan
  plan: Plan
  adjust: Adjust
}) {
  return (
    <div className="march-options">
      <b>{label}</b>
      <div className="choice-row" role="group" aria-label={label}>
        {choices.map((item, i) => (
          <button
            key={item}
            aria-pressed={plan[field] === i}
            onClick={() => adjust({ [field]: i })}
          >
            {item}
          </button>
        ))}
      </div>
    </div>
  )
}
function PlanControls({ result: m, adjust }: { result: Outcome; adjust: Adjust }) {
  const { plan } = m
  const group = { plan, adjust }
  const carrier = carriers[plan.carrier]
  const unit = ['名', '头', '辆'][plan.carrier]
  return (
    <div className="story-module march-settings">
      <div className="march-start">
        <label>
          出发地
          <select
            aria-label="出发地"
            value={plan.origin}
            onChange={(e) => adjust({ origin: Number(e.target.value) })}
          >
            {origins.map(({ name }, i) => (
              <option key={name} value={i}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label>
          季节
          <select
            value={plan.season}
            aria-label="季节"
            onChange={(e) => adjust({ season: Number(e.target.value) })}
          >
            {seasons.map(({ name }, i) => (
              <option key={name} value={i}>
                {name}季
              </option>
            ))}
          </select>
        </label>
      </div>
      <Param {...group} field="troops" label="士卒人数" value={plan.troops + ' 万人'} />
      <Options {...group} label="运输方式" field="carrier" choices={carriers.map((c) => c.name)} />
      <Param
        {...group}
        label={['运夫人数', '驮畜数量', '手推车数'][plan.carrier]}
        field="teams"
        value={m.teams.toLocaleString('zh-CN') + ' ' + unit}
      />
      <small>
        {carrier.crew}，每{unit}负重 {carrier.load} 公斤。
        {plan.carrier === 1 ? '每头每日另计精料 2.4 公斤，草料沿途取得。' : ''}
        {!plan.teams ? '只计士卒自行背粮，按步行脚程计算。' : ''}
      </small>
      <Options {...group} label="补给方式" field="supply" choices={supplyNames} />
      <small>
        {
          [
            '出发时按负重带粮，路上不再补充。',
            '装完随军粮后，余粮先存江口，再存斜峪关。到仓时能装多少就补多少。',
            m.teams
              ? '沿途设仓。到五丈原后，原来的运粮队往返北口接粮。'
              : '沿途可以取粮。当前没有运粮队，入营后无人往返接运。',
          ][plan.supply]
        }
      </small>
      <details>
        <summary>口粮、总粮和停运天数</summary>
        <Param {...group} label="每人每天口粮" field="ration" value={plan.ration + ' 克'} />
        <Param {...group} label="备粮总量" field="grain" value={tons(m.budget) + ' 吨'} />
        <Param {...group} label="过江口后受阻" field="delay" value={plan.delay + ' 天'} />
      </details>
    </div>
  )
}
function Method({ result: m, undecided }: { result: Outcome; undecided?: boolean }) {
  return (
    <details className="march-method">
      <summary>查看计算方法与假设</summary>
      <p>
        地图使用今地作参照。褒谷口至斜峪关约235公里，另设{m.origin}至南口 {m.feeder}{' '}
        公里，北口至五丈原15公里，合计 {m.length}{' '}
        公里。中间各段按示意线比例分配。行军和驻营天数未扣除回程口粮。自由推演中展开「回程粮」可另算哪天还来得及折返。
      </p>
      <p>
        士卒每人负粮8公斤。运夫每人背30公斤，驮畜每头载80公斤，两头配一人，手推车每辆载60公斤，两人推一车。三种运法分别假定山路日行18、21、15公里，不据此推定流马的样式。运夫与士卒吃同一份额，驮畜每日另计2.4公斤精料。
      </p>
      <p>
        春、夏、秋、冬的脚程分别取100%、85%、105%、75%。按眼下条件，山路每天走{' '}
        {Number(m.pace.toFixed(2))}{' '}
        公里。两端平地取125%，太白至桃川翻岭取70%，桃川到北口取90%。当日剩余时间可以接着走下一段。过江口后如遇阻，从次日开始停步耗粮。
      </p>
      <p>
        每天先发足一天的粮再走，剩粮不足一天便停。设仓时，先从总粮中装足出发所需，再把至多一整批负重放在江口，其余放在斜峪关。当天到仓，当晚补粮。设仓前的运送成本另计，模型只分配已经到位的粮，没有从结果反推历史上的仓址和库存。
      </p>
      <p>
        接运从到达翌日开始。单程天数按15公里除以平地脚程向上取整，往返再加一天装卸。每个完整周期结束时交粮，
        {undecided ? '运量以运夫的负重为限' : '最多 ' + tons(m.convoy) + ' 吨'}
        ，不能超过北口余粮。粮到营时才从北口扣账，图上按单程天数均分路程。运夫与牲畜的往返用粮随全军每天扣一次。未计战损、霉耗、临时征粮和屯田收成。
      </p>
      <p>
        回程假定当晚全队集结，次晨沿原路出发。各段速度、最大负重和每日用粮不变，不再遇阻，也不再向营地送粮。营粮超过运力的部分留下。经过沿途粮仓时可取当时的剩粮，仍要先付足当天口粮。运队在途的日子不能全军出发。
      </p>
    </details>
  )
}
function shortageText(m: Outcome) {
  const gap = marchGap(m)
  if (!gap) return ''
  const distance =
    gap.to === '五丈原' ? '' : `前方约 ${Math.ceil(gap.km - m.distance)} 公里才有粮可取。`
  const wait = gap.wait ? `（含受阻 ${gap.wait} 天）` : ''
  const need = `${distance}到${gap.to}还需 ${gap.days} 天${wait}，口粮差 ${tons(gap.shortfall)} 吨。`
  if (m.atHome) {
    const store =
      m.distance < m.middle ? '队伍还没走到江口，在那里设仓也接不上。' : '可以试试沿途设仓。'
    return `${need}出发时已经满载，${m.origin}还存 ${tons(m.atHome)} 吨。${store}`
  }
  if (!gap.spare) return `${need}在${gap.from}已经装满。只给这里添粮，队伍也带不走。`
  if (gap.spare < gap.shortfall)
    return `${need}在${gap.from}最多还能多装 ${tons(gap.spare)} 吨，装满也不够。`
  return `${need}要是在${gap.from}多备这份粮，队伍还带得动。`
}
function OutcomeNote({ m }: { m: Outcome }) {
  return (
    <div className="story-note march-outcome" aria-live="polite">
      <h3>
        {m.reached
          ? '第 ' + m.days + ' 天抵达五丈原'
          : '离五丈原还差约 ' + Math.ceil(m.length - m.distance) + ' 公里'}
      </h3>
      <span>
        随军带粮 {tons(m.loaded)} 吨，途中用了 {tons(m.consumed)} 吨，
        {m.reached ? '入营时' : '停步时'}还剩 {tons(m.remaining)} 吨。
      </span>
      {m.plan.supply > 0 && (
        <span>
          沿途共补 {tons(m.consumed + m.remaining - m.loaded)} 吨。江口还存 {tons(m.leftMiddle)}{' '}
          吨，北口还存 {tons(m.afterMarch)} 吨。
        </span>
      )}
      {!m.reached && <span>{shortageText(m)}</span>}
    </div>
  )
}
function Homeward({ m, controls, index }: { m: Outcome; controls: StoryControls; index: number }) {
  const camp = index === 4
  const from = camp ? 'camp' : 'march'
  const limit = camp ? m.hold : m.days
  const day = numberParam(controls.params, from, camp ? 0 : limit, 0, limit)
  const latest = lastDeparture(m, from)
  const trip = wayHome(m, from, day)
  const viewing = controls.scene === index && !!returningArmy(m, controls)
  const detail = useRef<HTMLDetailsElement>(null)
  useEffect(() => {
    // A shared return journey should open with the corresponding grain account.
    const el = detail.current
    if (viewing && el && !el.open) {
      el.open = true
      el.scrollIntoView({ block: 'start' })
    }
  }, [viewing])
  const stamp = day ? (camp ? '驻营' : '行军') + '第' + day + '天' : camp ? '入营当天' : '出发前'
  const headline =
    latest === null
      ? '入营后无法全队返回'
      : camp
        ? latest
          ? '最多驻营 ' + latest + ' 天'
          : '入营当天就得折返'
        : latest === limit && m.reached
          ? '抵达当天可以返回'
          : '最晚在第 ' + latest + ' 天掉头'
  function seek(value: number) {
    if (controls.scene === index) controls.set({ [from]: value, home: null })
    else controls.go(index, { [from]: value, home: null })
  }
  return (
    <details className="march-return" ref={detail}>
      <summary>回程粮 · {headline}</summary>
      <div className="choice-row">
        {latest === null ? (
          <button onClick={() => controls.go(3, { march: lastDeparture(m, 'march') })}>
            查看途中折返点
          </button>
        ) : (
          <>
            <button aria-pressed={day === latest} onClick={() => seek(latest)}>
              {camp ? '最晚离营日' : '最晚折返点'}
            </button>
            {latest < limit && (
              <button aria-pressed={day === latest + 1} onClick={() => seek(latest + 1)}>
                再晚一天
              </button>
            )}
          </>
        )}
      </div>
      <div role="status" aria-atomic="true">
        {!trip ? (
          <p>{stamp}，运队还在路上。全军得等运队归营后才能一起出发。</p>
        ) : !trip.km ? (
          <p>还在{m.origin}。拖动地图下方的日次，看看哪一天还来得及回家。</p>
        ) : (
          <>
            <p>
              {stamp}，离{m.origin}约 {Math.floor(trip.km)} 公里。回程需走 {trip.days} 天，共用粮{' '}
              {tons(trip.days * m.daily)} 吨。现在能带走 {tons(trip.loaded)} 吨。
              {trip.available > trip.loaded &&
                '另有 ' + tons(trip.available - trip.loaded) + ' 吨超出运力，留在营中。'}
            </p>
            <ol>
              {trip.legs.map((leg, i) => (
                <li key={leg.to}>
                  <b>{leg.to}</b>
                  {leg.days > 0 ? '需走 ' + leg.days + ' 天' : '原地'}
                  {trip.shortfall && i === trip.legs.length - 1 ? (
                    <strong>到这里还差 {tons(trip.shortfall)} 吨</strong>
                  ) : leg.draw ? (
                    <span>补粮 {tons(leg.draw)} 吨</span>
                  ) : (
                    <span>余粮 {tons(leg.stock)} 吨</span>
                  )}
                </li>
              ))}
            </ol>
            {trip.shortfall > 0 && (
              <p>
                {trip.fundedDays ? '回程只能走 ' + trip.fundedDays + ' 天' : '回程第一天就走不了'}
                {`，余粮 ${tons(trip.stock)} 吨，次晨要发 ${tons(m.daily)} 吨。`}
              </p>
            )}
          </>
        )}
      </div>
      {trip && trip.fundedDays > 0 && (
        <div className="choice-row">
          <button
            onClick={() =>
              controls.scene === index
                ? controls.set({ home: viewing ? null : 0 })
                : controls.go(index, { home: 0 })
            }
          >
            {viewing ? '结束回程演示' : '在地图上看回程'}
          </button>
        </div>
      )}
      <small>
        {viewing && '地图上青线是已经走过的回程，橙线是剩下的路。'}
        按这天收队时的余粮另算。明早沿原路按原速返回，途中不再受阻，只能从经过的仓里补粮。
      </small>
    </details>
  )
}
function MarchLog({ m, controls, index }: { m: Outcome; controls: StoryControls; index: number }) {
  const day = numberParam(controls.params, 'march', m.days, 0, m.days)
  function seek(march: number) {
    if (controls.scene === index) controls.set({ march, home: null })
    else controls.go(index, { march })
  }
  return (
    <details className="march-log">
      <summary>逐日粮账 · {m.days} 天</summary>
      <table className="march-table">
        <caption>点日次看地图。里程为累计公里，取粮和余粮以吨计。</caption>
        <thead>
          <tr>
            <th>日次</th>
            <th>行程</th>
            <th>取粮</th>
            <th>余粮</th>
          </tr>
        </thead>
        <tbody>
          {m.march.map((d) => (
            <tr key={d.day} data-chosen={day === d.day}>
              <th scope="row">
                <button
                  type="button"
                  aria-pressed={day === d.day}
                  aria-label={d.day ? '查看行军第' + d.day + '天' : '查看出发当天'}
                  onClick={() => seek(d.day)}
                >
                  {d.day || '出发'}
                </button>
              </th>
              <td>
                {Math.floor(d.km)}
                {d.state === '受阻' && ' 停'}
              </td>
              <td>
                {d.at}
                {d.draw ? ' +' + tons(d.draw) : '—'}
              </td>
              <td>{tons(d.stock)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  )
}

function Profile({
  route,
  km,
  choose,
}: {
  route: ExpeditionRoute
  km: number
  choose: (n: number) => void
}) {
  const h = Math.round(route.at(km)[2] / 10) * 10
  const y = (z: number) => 72 - (z - 400) * 0.046
  const points = route.points
    .map((p, i) => (i / (route.points.length - 1)) * 900 + ',' + y(p[2]))
    .join(' ')
  const progress = (km / route.length) * 100 + '%'
  return (
    <div className="march-profile">
      <div>
        <b>{locationName(route, km)}</b>
        <span>
          约 {km} 公里 · 海拔约 {h} 米
        </span>
      </div>
      <div className="march-cross-section">
        <svg
          viewBox="0 0 900 78"
          width="100%"
          height="100%"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <polygon points={'0,78 ' + points + ' 900,78'} fill="#88b9a2" opacity=".36" />
          <polyline
            points={points}
            fill="none"
            stroke="#ffd38e"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <i style={{ left: progress }} />
        <StoryRange
          aria-label="地形剖面里程"
          aria-valuetext={km + ' 公里，海拔约 ' + h + ' 米'}
          max={route.length}
          value={km}
          onChange={(e) => choose(e.target.valueAsNumber)}
        />
      </div>
      <div>
        <span>{route.origin}</span>
        <span>拖动剖面</span>
        <span>五丈原</span>
      </div>
    </div>
  )
}

function marchReading(m: Outcome, day: number) {
  const record = m.march[day]
  const status =
    day === m.days
      ? m.reached
        ? '抵达'
        : '粮不足一天'
      : record.state === '受阻'
        ? '受阻'
        : record.at
          ? record.at
          : day
            ? '行军'
            : m.origin
  return {
    label: (day ? '第' + day + '天' : '出发') + ' · ' + status,
    amount: Math.floor(record.km) + ' 公里 · 余 ' + tons(record.stock) + ' 吨',
  }
}

function DailyScrub({
  days,
  day,
  seek,
  action,
  reading,
}: {
  days: number
  day: number
  seek: (n: number) => void
  action: '行军' | '驻营' | '回程'
  reading: { label: string; amount: string }
}) {
  const [playing, play] = useState(false)
  const control = useRef<HTMLButtonElement>(null)
  const { label, amount } = reading
  const latest = useRef(seek)
  latest.current = seek
  useEffect(() => {
    if (!playing) return
    if (day >= days) {
      play(false)
      return
    }
    const timer = window.setTimeout(() => latest.current(day + 1), 710)
    const stop = (event: Event) => {
      if (!control.current?.contains(event.target as Node)) play(false)
    }
    for (const type of ['pointerdown', 'keydown', 'wheel', 'visibilitychange'])
      document.addEventListener(type, stop, true)
    return () => {
      clearTimeout(timer)
      for (const type of ['pointerdown', 'keydown', 'wheel', 'visibilitychange'])
        document.removeEventListener(type, stop, true)
    }
  }, [days, day, playing])
  return (
    <div className="march-scrub">
      <button
        aria-label={(playing ? '暂停' : '逐日') + action}
        ref={control}
        onClick={() => {
          if (!playing && day === days) seek(0)
          play(!playing)
        }}
      >
        {playing ? <Pause /> : <Play />}
      </button>
      <div>
        <div>
          <b>{label}</b>
          <span>{amount}</span>
        </div>
        <StoryRange
          aria-label={action + '日次'}
          aria-valuetext={label + '，' + amount}
          max={days}
          value={day}
          onChange={(e) => {
            play(false)
            seek(e.target.valueAsNumber)
          }}
        />
      </div>
      <button aria-label="前一天" disabled={day === 0} onClick={() => seek(day - 1)}>
        <ChevronLeft />
      </button>
      <button aria-label="后一天" disabled={day === days} onClick={() => seek(day + 1)}>
        <ChevronRight />
      </button>
    </div>
  )
}

function returnReading(m: Outcome, log: ReturnType<typeof homeLog>, index: number) {
  const entry = log[index]
  const stranded = entry.km > 0 && index === log.length - 1
  const status = entry.draw
    ? entry.at + (stranded ? '补粮后仍不足一天' : '补粮')
    : !entry.km
      ? '回到' + m.origin
      : stranded
        ? '粮不足一天'
        : ''
  return {
    label: (index ? '回程第' + index + '天' : '折返点') + (status ? ' · ' + status : ''),
    amount:
      (entry.km ? '距' + m.origin + ' ' + Math.max(1, Math.floor(entry.km)) + ' 公里 · ' : '') +
      '余 ' +
      tons(entry.stock) +
      ' 吨',
  }
}

function campReading(camp: ReturnType<typeof campSnapshot>) {
  return {
    label: (camp.day ? '第' + camp.day + '天 · ' : '') + camp.status,
    amount: '余 ' + tons(camp.stock) + ' 吨',
  }
}

function returningArmy(m: Outcome, { scene, params }: StoryControls) {
  if (!params.has('home') || scene < 2 || scene > 4) return
  const from = scene === 4 ? 'camp' : 'march'
  const day =
    scene === 4
      ? numberParam(params, 'camp', 0, 0, m.hold)
      : numberParam(params, 'march', m.days, 0, m.days)
  const trip = wayHome(m, from, day)
  if (!trip || !trip.km) return
  const log = homeLog(m, trip)
  if (log.length < 2) return
  const index = numberParam(params, 'home', -1, 0, log.length - 1)
  if (index < 0) return
  return { log, index, entry: log[index], reading: returnReading(m, log, index) }
}

function ChallengeProfile({ route, at }: { route: ExpeditionRoute; at: number }) {
  const [km, choose] = useState(at)
  return (
    <div className="march-trial-profile">
      <Profile route={route} km={km} choose={choose} />
    </div>
  )
}

function challengeStage(
  route: ExpeditionRoute,
  { task, selected, day }: Challenge,
  { set, inspect, params, dark, expanded }: StoryControls,
) {
  const flat = params.get('view') === 'top'
  const common = {
    route,
    dark,
    expanded,
    inspect,
    flat,
    supply: true,
    toggle: () => set({ view: flat ? null : 'top' }),
    choose: (km: number) =>
      inspect({
        title: '汉中至五丈原 · 地形剖面',
        content: <ChallengeProfile route={route} at={km} />,
      }),
  }
  if (!selected)
    return (
      <ExpeditionMap {...common} scene={0} km={route.length}>
        <div className="march-summary">
          <b>汉中 → 五丈原 → 汉中</b>
          <span>
            驻守百日 · {task.delay ? '去程过江口后受阻 ' + task.delay + ' 天' : '往返道路畅通'}
          </span>
        </div>
      </ExpeditionMap>
    )
  const { m, gap, log, reason, days } = selected
  const stores = challengeStores(selected, day)
  const returning = log.length > 1
  const camp = returning || gap ? undefined : campSnapshot(m, day)
  const km = returning ? log[day].km : gap ? m.march[day].km : m.length
  const blocked =
    day !== days || reason === 'success'
      ? undefined
      : gap
        ? { from: km, to: gap.km }
        : { from: m.length, to: reason === 'shortage' ? m.middle : m.north }
  const nearCamp =
    (camp && (reason !== 'shortage' || camp.convoyKm !== undefined)) || (gap && blocked)
  return (
    <ExpeditionMap
      {...common}
      scene={nearCamp ? 4 : 3}
      km={km}
      convoyKm={camp?.convoyKm}
      home={returning ? { from: m.length } : undefined}
      blocked={blocked}
      stocks={{ 江口: tons(stores.middle) + ' 吨', 斜峪关: tons(stores.north) + ' 吨' }}
      readout={day === days ? trialResult(selected) : '全队日耗 ' + tons(m.daily) + ' 吨'}
    >
      <DailyScrub
        key={task.id + selected.teams}
        action={gap ? '行军' : camp ? '驻营' : '回程'}
        days={days}
        day={day}
        reading={gap ? marchReading(m, day) : camp ? campReading(camp) : returnReading(m, log, day)}
        seek={(replay) => set({ replay })}
      />
    </ExpeditionMap>
  )
}

function locateDay(controls: StoryControls, m: Outcome, day: number) {
  const camp = day > m.days
  const values = {
    ...stopChallenge,
    home: null,
    march: Math.min(day, m.days),
    camp: camp ? day - m.days : null,
  }
  const scene = camp ? 4 : 2
  if (controls.scene === scene) controls.set(values)
  else controls.go(scene, values)
}

function ExpeditionStage({
  controls,
  m,
  home,
  challenge,
}: {
  controls: StoryControls
  m: Outcome
  home: ReturnType<typeof returningArmy>
  challenge?: Challenge
}) {
  const { params, scene, set, go } = controls
  const origin = scene === 5 || challenge ? '汉中' : m.origin
  const route = useMemo(() => makeRoute(origin), [origin])
  if (challenge) return challengeStage(route, challenge, controls)
  const day = numberParam(params, 'march', m.days, 0, m.days)
  const camp =
    scene === 4 && m.hold > 0 ? campSnapshot(m, numberParam(params, 'camp', 0, 0, m.hold)) : null
  const profileKm = numberParam(params, 'profile', m.feeder + 188, 0, m.length)
  const traveling = scene === 2 || scene === 3
  const saved = params.get('compare')
  const previous =
    (traveling || scene === 4) &&
    !home &&
    saved !== encodeComparison(m.plan) &&
    readComparison(saved)
  const balances =
    previous && m.plan.supply ? storeBalances(m, traveling ? day : m.days + (camp?.day ?? 0)) : null
  const position =
    scene === 1 ? profileKm : traveling ? m.march[day].km : scene === 4 ? m.distance : route.length
  const flat = params.get('view') === 'top'
  const choose = (km: number) =>
    scene === 1
      ? set({ profile: km })
      : go(1, { profile: km === 0 ? 0 : km + m.length - route.length })
  return (
    <ExpeditionMap
      {...{ route, km: home?.entry.km ?? position, flat, choose }}
      scene={home || (scene === 4 && !m.reached) ? 3 : scene}
      convoyKm={home ? undefined : camp?.convoyKm}
      home={home && { from: home.log[0].km, exit: () => set({ home: null }) }}
      stocks={
        balances
          ? { 江口: tons(balances.江口) + ' 吨', 斜峪关: tons(balances.斜峪关) + ' 吨' }
          : undefined
      }
      supply={scene >= 2 && scene <= 4 && m.plan.supply > 0}
      dark={controls.dark}
      expanded={controls.expanded}
      inspect={controls.inspect}
      comparison={
        previous
          ? {
              summary:
                scene === 4
                  ? m.reached
                    ? '驻营可供 ' + m.hold + ' 天'
                    : '未到五丈原'
                  : day < m.days
                    ? '已用 ' + tons(m.daily * day) + ' 吨'
                    : '日耗 ' + tons(m.daily) + ' 吨',
              open: () =>
                controls.inspect({
                  title: '两次推演对照',
                  content: (
                    <ComparisonReport
                      prior={simulate(previous)}
                      current={m}
                      locate={(day) => locateDay(controls, m, day)}
                    />
                  ),
                }),
            }
          : undefined
      }
      readout={
        traveling
          ? '日耗 ' + tons(m.daily) + ' 吨 · 已用 ' + tons(m.daily * day) + ' 吨'
          : camp
            ? '驻营可供 ' + m.hold + ' 天'
            : undefined
      }
      toggle={() => set({ view: flat ? null : 'top' })}
    >
      {home ? (
        <DailyScrub
          key="home"
          action="回程"
          days={home.log.length - 1}
          day={home.index}
          reading={home.reading}
          seek={(home) => set({ home })}
        />
      ) : scene === 1 ? (
        <Profile route={route} km={profileKm} choose={choose} />
      ) : traveling ? (
        <DailyScrub
          key={scene}
          action="行军"
          days={m.days}
          day={day}
          reading={marchReading(m, day)}
          seek={(march) => set({ march })}
        />
      ) : camp ? (
        <DailyScrub
          key={scene}
          action="驻营"
          days={m.hold}
          day={camp.day}
          reading={campReading(camp)}
          seek={(camp) => set({ camp })}
        />
      ) : (
        <div className="march-summary">
          {scene === 0 ? (
            <>
              <b>{m.origin} → 五丈原</b>
              <span>全程约 {m.length} 公里 · 两谷口间约 235 公里</span>
            </>
          ) : scene === 4 ? (
            <>
              <b>{m.reached ? '驻营可供 ' + m.hold + ' 天' : '粮不足一天，未抵营地'}</b>
              <span>
                {m.reached
                  ? '入营 ' + tons(m.remaining) + ' 吨 · 每日消耗 ' + tons(m.daily) + ' 吨'
                  : '已走 ' + Math.floor(m.distance) + ' 公里 · 调整补给再试'}
              </span>
            </>
          ) : (
            <>
              <b>建兴十二年 · 五丈原</b>
              <span>从斜谷出兵，到渭水南岸屯田</span>
            </>
          )}
        </div>
      )}
    </ExpeditionMap>
  )
}

function SupplyComparison({
  m,
  adjust,
  controls,
}: {
  m: Outcome
  adjust: Adjust
  controls: StoryControls
}) {
  const variants = supplyNames.map((name, supply) => ({
    name,
    outcome: simulate({ ...m.plan, supply }),
  }))
  return (
    <div className="story-module">
      <Param
        label="受阻天数"
        plan={m.plan}
        value={m.plan.delay + ' 天'}
        field="delay"
        adjust={adjust}
      />
      <p>
        {m.plan.delay
          ? m.stopped
            ? '已经停了 ' +
              m.stopped +
              ' 天，耗粮 ' +
              tons(m.stopped * m.daily) +
              ' 吨。' +
              (m.stopped < m.plan.delay ? '粮没能撑到复通。' : '')
            : m.distance >= m.middle
              ? '到了江口一带，余粮已经不够等上一天。'
              : '粮在过江口前已经不够，尚未遇到断路。'
          : '当前道路畅通。试着让队伍停四天。'}
      </p>
      <table className="march-table">
        <caption>点选补给方式，地图会跟着切换</caption>
        <thead>
          <tr>
            <th>补给</th>
            <th>行程</th>
            <th>行军</th>
            <th>驻营</th>
          </tr>
        </thead>
        <tbody>
          {variants.map(({ name, outcome }, i) => (
            <tr key={name} data-chosen={m.plan.supply === i}>
              <th scope="row">
                <button aria-pressed={m.plan.supply === i} onClick={() => adjust({ supply: i })}>
                  {name}
                </button>
              </th>
              <td>{Math.floor(outcome.distance)} 公里</td>
              <td>{outcome.days} 天</td>
              <td>{outcome.reached ? outcome.hold + ' 天' : '未到'}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <small>
        行军天数含中途停留。三种方案共用 {tons(m.budget)} 吨已备粮食，接运只影响到达以后的供应。
      </small>
      <OutcomeNote m={m} />
      <Homeward m={m} controls={controls} index={3} />
      <MarchLog m={m} controls={controls} index={3} />
      <Method result={m} />
    </div>
  )
}

function CampLedger({ m, day, seek }: { m: Outcome; day: number; seek: (day: number) => void }) {
  const current = campSnapshot(m, day)
  const stocks = [m.remaining, ...m.camp.map((d) => d.stock)]
  const max = Math.max(...stocks)
  const coords = stocks
    .map(
      (stock, i) => ((i * 800) / m.hold).toFixed(2) + ',' + (100 - (stock * 100) / max).toFixed(2),
    )
    .join(' ')
  const nextDelivery = m.camp.find((d) => d.day > m.days + day && d.draw)
  const stamp = day ? '驻营第' + day + '天' : '入营当天'
  const balance = '营中余粮 ' + tons(current.stock) + ' 吨'
  return (
    <div className="camp-ledger">
      <h3>
        {stamp} · {balance}
      </h3>
      <div className="camp-plot">
        <svg
          viewBox="0 0 800 100"
          width="100%"
          height="100%"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <polygon points={'0,100 ' + coords + ' 800,100'} fill="currentColor" opacity=".13" />
          <polyline
            points={coords}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <i style={{ left: (day * 100) / m.hold + '%' }}>
          <span style={{ bottom: (current.stock * 100) / max + '%' }} />
        </i>
        <StoryRange
          aria-label="查看营中存粮曲线"
          max={m.hold}
          value={day}
          aria-valuetext={stamp + '，' + balance}
          onChange={(e) => seek(e.target.valueAsNumber)}
        />
      </div>
      <div className="camp-axis">
        <span>入营</span>
        <span>最高 {tons(max)} 吨</span>
        <span>第{m.hold}天</span>
      </div>
      <p>
        每日用粮 {tons(m.daily)} 吨，驻营已用 {tons(day * m.daily)} 吨。
        {m.plan.supply === 2 && (
          <>
            累计接到 {tons(current.delivered)} 吨，北口尚有 {tons(current.unreceived)}{' '}
            吨未交到营中。
          </>
        )}
      </p>
      <div className="choice-row">
        <button disabled={!day} onClick={() => seek(0)}>
          回到入营
        </button>
        {m.plan.supply === 2 && m.afterMarch > 0 && m.teams > 0 && (
          <button
            disabled={!nextDelivery}
            onClick={() => nextDelivery && seek(nextDelivery.day - m.days)}
          >
            下一批到营
          </button>
        )}
        <button disabled={day === m.hold} onClick={() => seek(m.hold)}>
          最后一天
        </button>
      </div>
    </div>
  )
}

function Camp({ m, adjust, controls }: { m: Outcome; adjust: Adjust; controls: StoryControls }) {
  const { go, params, set } = controls
  const rate = m.convoy / m.cycle
  const delivered = m.afterMarch - m.leftNorth
  return (
    <div className="story-module">
      <Options
        label="补给方式"
        choices={supplyNames}
        field="supply"
        plan={m.plan}
        adjust={adjust}
      />
      <Param
        label="备粮总量"
        plan={m.plan}
        field="grain"
        value={tons(m.budget) + ' 吨'}
        adjust={adjust}
      />
      {m.reached ? (
        <>
          <div className="march-meter" aria-hidden="true">
            <i style={{ width: Math.min(m.hold, 100) + '%' }} />
          </div>
          <h3>{m.hold >= 100 ? '百日之需已经备足' : '距离百日还差 ' + (100 - m.hold) + ' 天'}</h3>
          {m.hold > 0 && controls.scene === 4 && (
            <CampLedger
              m={m}
              day={numberParam(params, 'camp', 0, 0, m.hold)}
              seek={(camp) => set({ camp, home: null })}
            />
          )}
          <Homeward m={m} controls={controls} index={4} />
          <p>
            驻营一百天需要 {tons(m.daily * 100)} 吨。入营带来 {tons(m.remaining)} 吨，
            {m.plan.supply === 2
              ? '此后从北口又接到 ' + tons(delivered) + ' 吨。'
              : '没有后续接运。'}
          </p>
          {m.plan.supply === 2 && (
            <p className="story-note">
              {m.teams
                ? '北口往返加装卸要 ' +
                  m.cycle +
                  ' 天，满载可带回 ' +
                  tons(m.convoy) +
                  ' 吨。平均每天最多运 ' +
                  tons(rate) +
                  ' 吨，营地每天用 ' +
                  tons(m.daily) +
                  ' 吨。'
                : '当前没有运队。士卒进营后只能吃随身带来的粮。'}
              {!m.afterMarch
                ? '入营时北口已无粮可运。'
                : m.hold < m.cycle && m.teams > 0
                  ? '随军粮撑不到第一批粮送到。'
                  : m.leftNorth
                    ? '北口还存 ' + tons(m.leftNorth) + ' 吨。'
                    : '北口库存已经用完。'}
            </p>
          )}
          <details>
            <summary>查看最后的粮账</summary>
            <p>
              行军用粮 {tons(m.consumed)} 吨，驻营用粮 {tons(m.total - m.consumed)} 吨。驻营满{' '}
              {m.hold} 天后，出发地还存 {tons(m.atHome)} 吨，江口 {tons(m.leftMiddle)} 吨，北口{' '}
              {tons(m.leftNorth)} 吨，营中 {tons(m.leftCamp)} 吨。
            </p>
          </details>
        </>
      ) : (
        <p className="story-note">这支队伍没能到达五丈原。{shortageText(m)}</p>
      )}
      <div className="choice-row">
        <button onClick={() => go(2)}>回到出发前</button>
        <button onClick={() => adjust({ ...initialPlan, supply: 2 })}>试一组百日方案</button>
        <ChallengeEntry controls={controls} />
      </div>
      <Method result={m} />
    </div>
  )
}

export const expeditionStory: StoryRenderer = (controls) => {
  const { params, set, go } = controls
  const plan = planFromParams(params)
  const m = simulate(plan)
  const challenge = readChallenge(params)
  const activeTrial = controls.scene === 4 ? challenge : undefined
  const trialMethod = challenge && (
    <Method
      result={(challenge.selected ?? challenge.task.attempts[0]).m}
      undecided={!challenge.selected}
    />
  )
  const home = activeTrial ? undefined : returningArmy(m, controls)
  const adjust = (changes: Partial<Plan> & { compare?: string }) =>
    set({ ...stopChallenge, ...changes, march: null, camp: null, home: null, profile: null })
  const restart = () =>
    go(2, {
      ...initialPlan,
      ...stopChallenge,
      march: null,
      camp: null,
      home: null,
      profile: null,
      view: null,
      compare: null,
    })
  const cues = home
    ? home.log.map((_, home) => ({ home }))
    : controls.scene === 1
      ? [0, m.feeder, m.middle, m.feeder + 188, m.north, m.length].map((profile) => ({ profile }))
      : controls.scene === 2
        ? m.march.map(({ day }) => ({ march: day }))
        : !activeTrial && controls.scene === 4 && m.hold > 0
          ? campMilestones(m).map((camp) => ({ camp }))
          : []
  return {
    stage: <ExpeditionStage controls={controls} m={m} home={home} challenge={activeTrial} />,
    cues,
    panel: (i) => {
      if (i === 0)
        return (
          <div className="story-module">
            <div className="march-entry">
              <button className="story-primary" onClick={() => go(2, stopChallenge)}>
                直接调兵运粮 <ArrowRight />
              </button>
              {challenge ? (
                <button className="march-launch" onClick={() => go(4)}>
                  继续百日挑战
                </button>
              ) : (
                <ChallengeEntry controls={controls} />
              )}
            </div>
            <h3>今日点粮 · 假设每人 {plan.ration} 克</h3>
            <div className="march-kpis">
              <span>
                士卒 <b>{plan.troops} 万</b>
              </span>
              <span>
                运夫 <b>{m.crew.toLocaleString('zh-CN')}</b>
              </span>
              <span>
                每日用粮 <b>{tons(m.daily)} 吨</b>
              </span>
            </div>
            <p>
              士卒吃 {tons(m.soldiers)} 吨，运夫{plan.carrier === 1 ? '和驮畜' : ''}用{' '}
              {tons(m.transport)} 吨。
            </p>
            <small>人数、口粮、运力与库存由你设定。史书记载见最后一幕。</small>
            {!challenge && (
              <PredictDeparture
                key={encodeComparison(m.plan)}
                m={m}
                locate={(day) => locateDay(controls, m, day)}
              />
            )}
          </div>
        )
      if (i === 1)
        return (
          <div className="story-module">
            <h3>沿途看地势</h3>
            <div className="choice-row">
              {makeRoute(m.origin)
                .stops.filter((s) =>
                  [0, m.feeder, m.middle, m.feeder + 188, m.north, m.length].includes(s.km),
                )
                .map((s) => (
                  <button
                    key={s.name}
                    aria-pressed={
                      numberParam(params, 'profile', m.feeder + 188, 0, m.length) === s.km
                    }
                    onClick={() => go(1, { profile: s.km })}
                  >
                    {s.name}
                  </button>
                ))}
            </div>
            <p>
              从{m.origin}到褒谷口约 {m.feeder}{' '}
              公里，谷口间约235公里，北口再走约15公里到五丈原。总计约 {m.length} 公里。
            </p>
            <small>
              地形按现代高程取样，山谷中用示意线连接沿途地名。两端里程为练习设定，图上各段按比例估算。
            </small>
          </div>
        )
      if (i === 2)
        return (
          <>
            <PlanControls result={m} adjust={adjust} />
            <div className="story-module march-actions">
              <PlanComparison
                locate={(day) => locateDay(controls, m, day)}
                current={m}
                saved={params.get('compare')}
                change={(compare, swap) =>
                  swap && compare ? adjust({ ...swap, compare }) : set({ compare })
                }
                restart={restart}
              />
            </div>
            <div className="story-module">
              <h3>每日用粮 {tons(m.daily)} 吨</h3>
              <p>
                士卒 {tons(m.soldiers)} 吨，运输队 {tons(m.transport)} 吨。{m.origin}至五丈原约{' '}
                {m.length} 公里。
              </p>
              <OutcomeNote m={m} />
              <Homeward m={m} controls={controls} index={2} />
              <MarchLog m={m} controls={controls} index={2} />
              <Method result={m} />
              <div className="choice-row">
                <button onClick={() => go(3)}>比较三种补给</button>
              </div>
            </div>
          </>
        )
      if (i === 3) return <SupplyComparison m={m} adjust={adjust} controls={controls} />
      if (i === 4)
        return challenge ? (
          <ChallengePanel
            key={challenge.task.id}
            controls={controls}
            challenge={challenge}
            method={trialMethod}
          />
        ) : (
          <Camp m={m} adjust={adjust} controls={controls} />
        )
      return (
        <div className="story-module">
          {challenge ? (
            <>
              <h3>百日挑战</h3>
              <p className="story-note">
                {challenge.selected
                  ? '十万士卒，' +
                    challenge.selected.m.teams.toLocaleString('zh-CN') +
                    ' 名运夫。' +
                    trialResult(challenge.selected) +
                    '。'
                  : '选一支运队，算一算百日后能否全军回到汉中。'}
              </p>
              <button className="march-launch" onClick={() => go(4)}>
                回到百日挑战
              </button>
            </>
          ) : (
            <>
              <h3>你的推演</h3>
              <p className="story-note">
                {plan.troops} 万士卒从{m.origin}出发，采用{supplyNames[plan.supply]}。
                {m.reached
                  ? '历时 ' + m.days + ' 天到达，余粮与接运可再支持 ' + m.hold + ' 天。'
                  : '走了约 ' + Math.floor(m.distance) + ' 公里，余粮已不够下一整天。'}
              </p>
            </>
          )}
          <h3>史书写下的准备</h3>
          <p>
            前一年冬天先运米，第二年用流马运粮，到渭水边又分兵屯田。临行带了多少、每日发了多少、屯田收了多少，不能用这里算出的数字填进去。
          </p>
          <button className="story-primary" onClick={() => go(2, stopChallenge)}>
            换一套条件再试
          </button>
        </div>
      )
    },
    credits: (
      <>
        <p>
          地形取自 Mapzen / Tilezen 的 USGS SRTM 高程。蓝线为 Natural Earth
          现代河道。角度视图将地势放大五倍，示意线按地名和山谷地势连接。沿途实际栈道和储粮点的位置仍需考证。
        </p>
        <a
          target="_blank"
          rel="noreferrer"
          href={siteBase + 'images/topic-films/expedition/sources.html'}
        >
          地形、路线与制图依据
        </a>
        {activeTrial || (controls.scene === 5 && challenge) ? trialMethod : <Method result={m} />}
      </>
    ),
  }
}
