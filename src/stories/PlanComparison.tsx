import { useMemo, useState } from 'react'
import { DepartureComparison, firstDifference, lastSafeDay } from './ExpeditionDeparture'
import { ArrowLeftRight, Bookmark, RotateCcw, X } from 'lucide-react'
import {
  carriers,
  encodeComparison,
  lastDeparture,
  readComparison,
  seasons,
  simulate,
  supplyNames,
  tons,
  type Outcome,
  type Plan,
} from '../lib/expedition'

function compareText(a: Outcome, b: Outcome) {
  const daily = b.daily - a.daily
  const cost = daily
    ? '每天' + (daily > 0 ? '多' : '少') + '用 ' + tons(Math.abs(daily)) + ' 吨粮。'
    : '每天用粮相同。'
  if (a.reached && b.reached) {
    const days = b.days - a.days
    const camp = b.hold - a.hold
    const arrival = days ? (days > 0 ? '晚' : '早') + Math.abs(days) + '天到达' : '两次行军用时相同'
    return (
      cost +
      arrival +
      '，' +
      (camp
        ? '驻营时间' + (camp > 0 ? '增加' : '减少') + Math.abs(camp) + '天。'
        : b.hold
          ? '都能驻扎' + b.hold + '天。'
          : '到营后的余粮都不够再吃一天。')
    )
  }
  if (a.reached !== b.reached)
    return cost + (b.reached ? '这次能抵达五丈原。' : '这次到不了五丈原。')
  // Compare distance remaining even when the two forces start in different towns.
  const closer = Math.ceil(a.length - a.distance) - Math.ceil(b.length - b.distance)
  return (
    cost +
    (closer
      ? '停步处离五丈原' + (closer > 0 ? '近' : '远') + '了约 ' + Math.abs(closer) + ' 公里。'
      : '两次都在距五丈原约 ' + Math.ceil(b.length - b.distance) + ' 公里处停下。')
  )
}

function inputs({ plan, origin, teams, budget }: Outcome) {
  const unit = ['人', '头', '辆'][plan.carrier]
  return {
    出发地: origin,
    季节: seasons[plan.season].name + '季',
    士卒: plan.troops + ' 万人',
    运法: carriers[plan.carrier].name,
    运队规模: teams.toLocaleString('zh-CN') + ' ' + unit,
    补给: supplyNames[plan.supply],
    每人口粮: plan.ration + ' 克/天',
    备粮总量: tons(budget) + ' 吨',
    受阻设定: plan.delay + ' 天',
  }
}

function results(m: Outcome) {
  const last = lastDeparture(m, 'camp')
  const latest =
    last === null
      ? '行军第 ' + lastDeparture(m, 'march') + ' 天'
      : last
        ? '驻营第 ' + last + ' 天'
        : '抵达当天'
  return {
    出发带粮: tons(m.loaded) + ' 吨',
    每日用粮: tons(m.daily) + ' 吨',
    途中用粮: tons(m.consumed) + ' 吨',
    行程: Math.floor(m.distance) + ' 公里',
    五丈原: m.reached
      ? '第 ' + m.days + ' 天抵达'
      : '还差 ' + Math.ceil(m.length - m.distance) + ' 公里',
    最多驻营: m.reached ? m.hold + ' 天' : '未抵达',
    latest,
  }
}

function rows(a: Record<string, string>, b: Record<string, string>, changedOnly = false) {
  return Object.keys(a).map((label) =>
    changedOnly && a[label] === b[label] ? null : (
      <tr key={label}>
        <th scope="row">{label}</th>
        <td>{a[label]}</td>
        <td>{b[label]}</td>
      </tr>
    ),
  )
}

export function ComparisonReport({
  prior,
  current,
  locate,
  syncMarch = false,
}: {
  prior: Outcome
  syncMarch?: boolean
  current: Outcome
  locate: (day: number) => void
}) {
  const [replay, setReplay] = useState<{ split: number | null; day: number } | null>(null)
  function preview(day: number, split: number | null) {
    setReplay({ day, split })
    if (syncMarch) locate(Math.min(current.days, day))
  }
  function toggle() {
    if (replay) return setReplay(null)
    const split = firstDifference(prior, current)
    preview(split ?? lastSafeDay(current), split)
  }
  const { latest: a, ...left } = results(prior)
  const { latest: b, ...right } = results(current)
  return (
    <div className="march-comparison">
      <p role="status">{compareText(prior, current)}</p>
      <table className="march-table" aria-label="两次推演对照">
        <thead>
          <tr>
            <th scope="col">项目</th>
            <th scope="col">对照方案</th>
            <th scope="col">当前方案</th>
          </tr>
        </thead>
        <tbody>{rows(inputs(prior), inputs(current), true)}</tbody>
        <tbody>
          {rows(left, right)}
          <tr>
            <th scope="row">
              <button aria-expanded={!!replay} onClick={toggle}>
                最晚折返
              </button>
            </th>
            <td>{a}</td>
            <td>{b}</td>
          </tr>
        </tbody>
      </table>
      {replay ? (
        <DepartureComparison
          prior={prior}
          current={current}
          locate={locate}
          {...replay}
          set={(day) => preview(day, replay.split)}
          syncMarch={syncMarch}
        />
      ) : (
        <small>点“最晚折返”，逐日对照两军的余粮和位置。</small>
      )}
    </div>
  )
}

export function PlanComparison({
  current,
  saved,
  change,
  restart,
  locate,
}: {
  current: Outcome
  saved: string | null
  change: (compare: string | null, swap?: Plan) => void
  locate: (day: number) => void
  restart: () => void
}) {
  const prior = useMemo(() => {
    const plan = readComparison(saved)
    return plan && simulate(plan)
  }, [saved])
  const code = encodeComparison(current.plan)
  const changed = prior && code !== saved
  return (
    <div className="march-comparison">
      <div className="choice-row">
        <button onClick={() => change(prior ? null : code)}>
          {prior ? <X /> : <Bookmark />} {prior ? '取消对照' : '留作对照'}
        </button>
        {prior && (
          <button disabled={!changed} onClick={() => change(code, prior.plan)}>
            <ArrowLeftRight /> 交换方案
          </button>
        )}
        <button onClick={restart}>
          <RotateCcw /> 重置方案
        </button>
      </div>
      {changed ? (
        <ComparisonReport
          syncMarch
          key={saved + code}
          prior={prior}
          current={current}
          locate={locate}
        />
      ) : (
        prior && (
          <p role="status">已记下这次推演。试着换一种运法，点地图上的「看对照」比较两次行程。</p>
        )
      )}
    </div>
  )
}
