import { useState } from 'react'
import { inquiryActivities } from '../data/inquiry-activities'
import '../inquiry-activity.css'

function RangeField({
  label,
  value,
  min,
  max,
  step = 1,
  reading,
  change,
}: {
  label: string
  value: number
  min: number
  max: number
  step?: number
  reading: string
  change: (value: number) => void
}) {
  return (
    <label className="inquiry-range">
      <span>
        {label} <b>{reading}</b>
      </span>
      <input
        type="range"
        aria-label={label}
        aria-valuetext={reading}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => change(e.currentTarget.valueAsNumber)}
      />
    </label>
  )
}

function HarvestLedger() {
  const [price, setPrice] = useState(40)
  const [surplus, setSurplus] = useState(40)
  const due = 1200
  const needed = Math.ceil(due / price)
  const sold = Math.min(surplus, needed)
  const shortfall = Math.max(0, due - sold * price)
  return (
    <>
      <div className="inquiry-ledger">
        <span>
          借本 <b>1,000 文</b>
        </span>
        <span>
          一次取息二分 <b>200 文</b>
        </span>
        <span>
          秋收应还 <b>1,200 文</b>
        </span>
      </div>
      <RangeField
        label="每斗粮价"
        value={price}
        min={20}
        max={100}
        reading={`${price} 文`}
        change={setPrice}
      />
      <RangeField
        label="可卖余粮"
        value={surplus}
        min={0}
        max={80}
        reading={`${surplus} 斗`}
        change={setSurplus}
      />
      <div className="inquiry-result" role="status">
        <strong>
          {shortfall
            ? `余粮全卖，仍缺 ${shortfall.toLocaleString('en-US')} 文`
            : `卖出 ${needed} 斗，还款后剩 ${surplus - sold} 斗余粮`}
        </strong>
        <div className="inquiry-grain-bar" aria-hidden="true">
          <i style={{ flexGrow: sold }} />
          <i style={{ flexGrow: surplus - sold }} />
        </div>
        <span>
          {sold} 斗 × {price} 文 = {(sold * price).toLocaleString('en-US')} 文。
          {shortfall
            ? `按这个粮价，还款需要卖出 ${needed} 斗。`
            : sold * price > due
              ? `还清后另有 ${sold * price - due} 文余钱。`
              : '正好还清本息。'}
        </span>
      </div>
      <small>假设只用售粮所得还钱，按整斗出售。粮价和余粮可自行设定。</small>
    </>
  )
}

const cliffReadings = [
  {
    label: '前后两赋的江面',
    sources: [
      {
        label: '《前赤壁赋》开篇',
        quote: '清风徐来，水波不兴。',
        context: '元丰五年七月既望，苏子与客在舟中。江面平阔，下文接着写月出东山。',
      },
      {
        label: '《后赤壁赋》记复游',
        quote: '山高月小，水落石出。',
        context: '同年十月，苏子携酒与鱼重游。江岸的石头露出来，他走出船，攀上岸。',
      },
    ],
  },
  {
    label: '赋与书信的访客',
    sources: [
      {
        label: '《前赤壁赋》写舟中歌声',
        quote: '客有吹洞箫者，倚歌而和之。',
        context: '1082 年的赋里，客人以箫声应和苏子的歌。作者留下了所奏的乐器，省去了客人的姓名。',
      },
      {
        label: '《与范子丰二首》之一记相别',
        quote: '李善吹笛，酒酣作数弄。',
        context:
          '信中先点出李委前来告别，落款是元丰六年八月五日（1083 年）。这份有姓名的记录出自另一次相聚。',
      },
    ],
  },
  {
    label: '史传与书信的战地',
    sources: [
      {
        label: '《三国志》卷五十四《周瑜传》叙赤壁之战',
        quote: '与备并力逆曹公，遇于赤壁。',
        context:
          '陈寿写周瑜、程普与刘备会合迎敌，留下了交战的地名。要在今天的江岸上标出地点，还需考察古今地理。',
      },
      {
        label: '《与范子丰二首》之一辨两处华容',
        quote: '然岳州复有华容县，竟不知孰是？',
        context:
          '苏轼从黄州赤壁望向对岸的华容镇，又想起岳州也有华容县。两个相近的地名让他保留了疑问。',
      },
    ],
  },
] as const

function CliffReading() {
  const [reading, setReading] = useState(0)
  return (
    <>
      <div className="inquiry-buttons" role="group" aria-label="并读的材料">
        {cliffReadings.map(({ label }, i) => (
          <button
            key={label}
            type="button"
            aria-pressed={reading === i}
            onClick={() => setReading(i)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="inquiry-pair" aria-live="polite">
        {cliffReadings[reading].sources.map(({ label, quote, context }) => (
          <figure className="inquiry-text" key={label}>
            <figcaption>{label}</figcaption>
            <blockquote>{quote}</blockquote>
            <span>{context}</span>
          </figure>
        ))}
      </div>
    </>
  )
}

function ClockFace({ minutes, label }: { minutes: number; label: string }) {
  return (
    <div className="inquiry-clock">
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeWidth="1.5" />
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} d="M50 8v5" stroke="currentColor" transform={`rotate(${i * 30} 50 50)`} />
        ))}
        <path
          d="M50 50v-23"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
          transform={`rotate(${minutes / 2} 50 50)`}
        />
        <path
          d="M50 50v-33"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          transform={`rotate(${minutes * 6} 50 50)`}
        />
        <circle cx="50" cy="50" r="3" fill="currentColor" />
      </svg>
      <span>{label}</span>
      <b>{clockText(minutes)}</b>
    </div>
  )
}
function clockText(mins: number) {
  return `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`
}
function longitudeReading(minutes: number) {
  if (minutes === 720) return '与港口在同一条子午线上'
  return `在港口以${minutes > 720 ? '西' : '东'} ${Math.abs(minutes - 720) / 4}°`
}
function SeaClock() {
  const [minutes, setMinutes] = useState(840)
  const [fast, setFast] = useState(false)
  const watch = minutes + (fast ? 4 : 0)
  return (
    <>
      <div className="inquiry-clocks">
        <ClockFace minutes={720} label="船上当地正午" />
        <ClockFace minutes={watch} label="船上携带的港口钟" />
      </div>
      <RangeField
        label="同一瞬间的港口时间"
        value={minutes}
        min={480}
        max={960}
        step={4}
        reading={clockText(minutes)}
        change={setMinutes}
      />
      <label className="inquiry-check">
        <input type="checkbox" checked={fast} onChange={(e) => setFast(e.target.checked)} />
        让航海钟走快四分钟
      </label>
      <div className="inquiry-result" role="status">
        <strong>据钟推算，船{longitudeReading(watch)}。</strong>
        <span>
          {fast
            ? `港口实际是 ${clockText(minutes)}，船${longitudeReading(minutes)}。钟快四分钟，把位置多算向西一度。`
            : `船与港口的时刻相差 ${Math.abs(minutes - 720)} 分钟，每四分钟相当于一度经度。`}
        </span>
      </div>
      <small>假设已把两地时刻换到同一时间尺度。这里比较的是相对港口的经度。</small>
    </>
  )
}

const interactiveReaders = {
  'tax-money-markets': HarvestLedger,
  'chinese-literature-and-performance': CliffReading,
  'observing-sky-measuring-position': SeaClock,
}

export default function InquiryActivity({ topicId }: { topicId: string }) {
  const activity = inquiryActivities.find((a) => a.topicId === topicId)
  if (!activity) return null
  const Reader = interactiveReaders[activity.topicId]
  return (
    <div className="inquiry-activity">
      <Reader />
      <div className="inquiry-sources">
        {activity.sources.map(({ label, href }) => (
          <a key={href} href={href} target="_blank" rel="noreferrer">
            {label} ↗
          </a>
        ))}
      </div>
    </div>
  )
}
