import { useId, useState } from 'react'
import {
  conditions,
  destinations,
  grainDelivery,
  grainSelection,
  type GrainSelection,
  methods,
} from '../data/guanzhong-route'
import { grainActivityUrl } from '../lib/article-url'
import { CopyTopicLink } from './CopyTopicLink'
import { GuanzhongMap } from './GuanzhongMap'
import '../guanzhong-activity.css'
import './guanzhong-trace.css'

function Choice<T extends string>({
  label,
  options,
  value,
  onPick,
  summary,
}: {
  label: string
  options: readonly (readonly [T, string])[]
  value: T
  onPick: (value: T) => void
  summary?: (value: T) => string
}) {
  const prefix = useId()
  return (
    <div className="guanzhong-choice" role="group" aria-label={label}>
      {options.map(([id, name]) => (
        <button
          key={id}
          type="button"
          aria-label={name}
          aria-describedby={summary ? prefix + id : undefined}
          aria-pressed={value === id}
          onClick={() => onPick(id)}
        >
          {name}
          {summary && <span id={prefix + id}>{summary(id)}</span>}
        </button>
      ))}
    </div>
  )
}

const checkpoints = {
  mouth: '汴口',
  luoyang: '洛阳',
  sanmen: '三门',
  shan: '陕州',
  junction: '渭口',
  changan: '长安',
}
const itinerary = {
  luoyang: ['mouth', 'luoyang'],
  'old-road': ['mouth', 'luoyang', 'shan', 'junction', 'changan'],
  relay: ['mouth', 'sanmen', 'shan', 'junction', 'changan'],
} as const

function GrainTrace({
  method,
  delivery,
  selected,
  onSelect,
}: {
  selected: number | null
  onSelect: (step: number) => void
  method: GrainSelection['method']
  delivery: ReturnType<typeof grainDelivery>
}) {
  const { mode, stop, shipment } = delivery
  const stations: readonly (keyof typeof checkpoints)[] = itinerary[mode]
  const limit = stop ? stations.indexOf(stop) : stations.length - 1
  const step = selected ?? limit
  const station = stations[step]
  const notes = {
    mouth:
      method === 'relay'
        ? '江南船把米卸在河阴仓，下一程另雇船。'
        : '江南船载着米上黄河，转入洛水，直送洛阳。',
    luoyang:
      mode === 'luoyang'
        ? '米进含嘉仓就算交差。把目的地换成长安，看看这批米还要走多远。'
        : '米进含嘉仓，又得从仓里搬出来。车马要把它往西送三百里。',
    sanmen: '在集津仓卸船，车过十八里山路，在盐仓卸米。险滩另一头有船来接。',
    shan:
      mode === 'relay'
        ? '粮船过三门，米送到陕州一带的太原仓，接着沿黄河西上。'
        : '三百里陆路到此为止。车马歇下，米重新上船，继续逆黄河西行。',
    junction: '船离开黄河，驶入渭水，往关中去。',
    changan:
      mode === 'relay'
        ? '米到了长安。船没有拐进洛水，三门两仓之间的十八里山路仍要用车。'
        : '米到了长安。若只运到洛阳，卸在含嘉仓就能省下后面这段车船接力。',
  }
  return (
    <div className="grain-trace">
      <GuanzhongMap
        mode={mode}
        stop={stop}
        method={method}
        station={station}
        stationName={checkpoints[station]}
      />
      <div role="group" aria-label="逐站跟着米走">
        {stations.map((id, i) => (
          <button
            type="button"
            key={id}
            disabled={i > limit}
            aria-pressed={step === i}
            onClick={() => onSelect(i)}
            aria-label={'跟到' + checkpoints[id]}
          >
            {checkpoints[id]}
          </button>
        ))}
      </div>
      <p aria-live="polite">
        <b>
          {step + 1} / {stations.length} · {checkpoints[station]}
        </b>{' '}
        {station === stop ? shipment + '。灰色虚线这段还没走。' : notes[station]}
      </p>
    </div>
  )
}

function CartPrice({ plan }: { plan: GrainSelection }) {
  const [amount, setAmount] = useState(10)
  return (
    <details className="cart-price">
      <summary>算一算，多走三百里要付多少雇钱？</summary>
      <label>
        运米 {amount} 斛
        <input
          type="range"
          min="2"
          max="40"
          step="2"
          aria-label="运米斛数"
          value={amount}
          onChange={(event) => setAmount(Number(event.currentTarget.value))}
        />
      </label>
      <p aria-live="polite">
        按两部《唐书》记的平均雇价，洛阳到陕州每两斛一千钱，{amount} 斛要{' '}
        <b>{((amount / 2) * 1000).toLocaleString('zh-CN')} 钱</b>。
        {plan.city === 'luoyang'
          ? '交给洛阳就省下这笔钱。'
          : plan.method === 'relay'
            ? '分仓接运只走十八里山路，还要雇船、看仓，不能照里数折算总运费。'
            : '这笔钱只算车马，不含前后两程船钱。'}
      </p>
    </details>
  )
}

export default function GuanzhongActivity() {
  const [plan, setPlan] = useState(() =>
    grainSelection(new URLSearchParams(location.search).get('grain')),
  )
  const [step, setStep] = useState<number | null>(null)
  function choose(next: GrainSelection) {
    setPlan(next)
    setStep(null)
  }
  const { city, method, condition } = plan
  const url = new URL(grainActivityUrl(plan), location.origin).href
  const delivery = grainDelivery(city, method, condition)
  const { shipment, boat, detail } = delivery
  return (
    <div className="guanzhong-activity">
      <div className="guanzhong-plans">
        <Choice
          label="目的地"
          options={destinations}
          value={city}
          summary={(destination) => grainDelivery(destination, method, condition).shipment}
          onPick={(city) => choose({ ...plan, city })}
        />
        <Choice
          label="运法"
          options={methods}
          value={method}
          onPick={(method) => choose({ ...plan, method })}
        />
      </div>
      <GrainTrace method={method} delivery={delivery} selected={step} onSelect={setStep} />
      <Choice
        label="沿途情形"
        options={conditions}
        value={condition}
        onPick={(condition) => choose({ ...plan, condition })}
      />
      <div className="guanzhong-result" role="status" aria-atomic="true">
        <strong>{shipment}</strong>
        <span>{boat}</span>
        <p>{detail}</p>
      </div>
      <CartPrice plan={plan} />
      <div className="guanzhong-share">
        <CopyTopicLink key={url} url={url} label="分享这条粮路" subject="粮路" />
      </div>
      <small>
        从汴口起，对照《旧唐书》卷四十九所记的两种运法。缺车是假设，不另绕路。借今地形、河道示意去向，里数只算陆路。
      </small>
    </div>
  )
}
