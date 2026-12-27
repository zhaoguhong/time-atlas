import { ArrowRight, RotateCcw } from 'lucide-react'
import { canalNetworkRoutes } from '../data/canal-network'
import { dadu, jiangnan, seaDirection, tongzhou, zhigu } from '../data/grain-map-lesson'
import { topicExperiments } from '../data/topic-experiments'
import { siteBase } from '../lib/article-url'
import { yuanShipments } from './grain'
import { numberParam, type StoryRenderer } from './StoryReader'
import { Dispatch, interruption } from './CanalDispatch'
import { readDispatch, transferLesson } from './CanalLedger'
import { Photo } from './Photo'
import { StoryMap, MapCredit, type MapStop, type MapLine } from './StoryMap'
import './canal.css'

const sea = '#a04325'
const inland = '#126480'
const waterway = canalNetworkRoutes.find((route) => route.id === 'canal-ming-qing')!.stops
const riverStops = waterway.map(({ id, name, coordinates }) => ({
  key: id,
  name: name.split(' · ')[0].replace('嘉兴—杭州段', '江南'),
  point: coordinates,
  color: inland,
}))
const seaStops: MapStop[] = [
  { key: 'liu', name: '刘家港', point: jiangnan, color: sea },
  { key: 'zhigu', name: '直沽', point: zhigu, color: sea },
  { key: 'port', name: '通州', point: tongzhou, color: inland },
  { key: 'capital', name: '大都', point: dadu, color: inland, focus: true },
]
const seaRoute: MapLine = { id: 'sea', points: seaDirection, color: sea }
const whiteRiver: MapLine = { id: 'white', points: [zhigu, tongzhou], color: inland, width: 3 }
const link: MapLine = { id: 'end', points: [tongzhou, dadu], color: inland, dashed: true, width: 3 }
const landRoute: MapLine = { id: 'canal', points: riverStops.map((r) => r.point), color: inland }
const steps = [
  ['驶入闸室', '下游闸门开着。船和闸室里的水面一样高，可以入闸。'],
  ['关闭下闸', '船已进闸。先把下游闸门关紧，水才留得住。'],
  ['从上游引水', '两扇闸门都已关闭。打开引水口，让上游的水流入闸室。'],
  ['开启上闸', '船随水面升起，闸室水面与上游齐平。'],
  ['驶出闸室', '上闸打开，前方水面跟船在同一高度。'],
  ['再过一次', '船已驶往上游，船上的米一直没有搬下来。'],
]

function Lock({ step, next }: { step: number; next: () => void }) {
  const high = step >= 3
  return (
    <div className="canal-lock">
      <div className="stage-label">通惠河 · 船闸原理示意</div>
      <svg
        viewBox="0 0 800 395"
        role="img"
        aria-label={steps[step][1]}
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <linearGradient id="lock-water" x2="0" y2="1">
            <stop stopColor="#7cc5be" />
            <stop offset="1" stopColor="#295c65" />
          </linearGradient>
          <pattern id="lock-stones" width="52" height="28" patternUnits="userSpaceOnUse">
            <rect width="52" height="28" fill="#cdba96" />
            <path d="M0 1H52M0 15H52M9 1V15M36 15V28" fill="none" stroke="#837a65" />
          </pattern>
          <g id="lock-post">
            <path fill="url(#lock-stones)" stroke="#bbad8e" d="M-36 352V98H36V352Z" />
            <path
              d="M-43 100h86v12h-86zM-40 85h80v12h-80z"
              fill="#84562f"
              stroke="#eed4a0"
              strokeWidth="2"
            />
          </g>
        </defs>
        <g fill="#f6e9ca" fontSize="22" textAnchor="middle">
          <text x="115" y="169">
            下游
          </text>
          <text x="400" y="84">
            闸室
          </text>
          <text x="685" y="90">
            上游
          </text>
        </g>
        <use href="#lock-post" x="245" />
        <use href="#lock-post" x="555" />
        <path d="M0 282h247v56H0ZM553 180H800V338H553Z" fill="url(#lock-water)" />
        <rect
          className="water-level"
          x="245"
          y={high ? 180 : 282}
          height={high ? 158 : 56}
          width="310"
          fill="url(#lock-water)"
        />
        <path d="M0 282h242M558 180h242" stroke="#d4ece4" strokeWidth="3" />
        <g
          className="lock-boat"
          style={{
            transform:
              'translate(' +
              (step === 0 ? 115 : step === 5 ? 688 : 400) +
              'px,' +
              (high ? 180 : 282) +
              'px)',
          }}
        >
          <path d="M-66-20V-43Q-40-65-12-43v23Z" fill="#d4ae6e" stroke="#673f2b" strokeWidth="3" />
          <g fill="#eddca9" stroke="#996334" strokeWidth="2">
            {[0, 1, 2, 3, 4].map((i) => (
              <rect
                key={i}
                x={-14 + (i % 3) * 25}
                y={i < 3 ? -32 : -47}
                width="26"
                height="18"
                rx="6"
              />
            ))}
          </g>
          <path d="M-91-23Q0-12 91-23L65 9H-66Z" fill="#9e532f" stroke="#f1c684" strokeWidth="3" />
          <path d="M-75-7H70" stroke="#f6e5bb" strokeWidth="3" />
        </g>
        <g fill="#80472b" stroke="#ebc995" strokeWidth="3">
          <rect className="lock-gate" x="235" width="20" y={step < 2 ? -76 : 132} height="208" />
          <rect className="lock-gate" x="545" width="20" y={step < 4 ? 132 : -76} height="208" />
        </g>
        <path d="M0 338h800v22H0Z" fill="url(#lock-stones)" />
        <g fontSize="20" fill="#e6ddbf" textAnchor="middle">
          <text x="245" y="387">
            下闸
          </text>
          <text x="555" y="387">
            上闸
          </text>
        </g>
      </svg>
      <button onClick={next}>
        {steps[step][0]}
        {step === 5 ? <RotateCcw /> : <ArrowRight />}
      </button>
    </div>
  )
}
function Shipment({ year, setYear }: { year: number; setYear: (i: number) => void }) {
  const { sent, received } = yuanShipments[year]
  return (
    <div className="story-module">
      <h3>《元史》海运账 · 至元{year === 0 ? '二十' : '二十' + '一二三四'[year - 1]}年</h3>
      <div className="choice-row">
        {yuanShipments.map(({ year: label }, i) => (
          <button key={label} aria-pressed={year === i} onClick={() => setYear(i)}>
            {label}
          </button>
        ))}
      </div>
      <div className="shipment-rows" aria-live="polite">
        启运 {sent.toLocaleString('zh-CN')} 石 <i />
        实到 {received.toLocaleString('zh-CN')} 石{' '}
        <i style={{ width: (received / sent) * 100 + '%' }} />
        <strong>
          相差 {(sent - received).toLocaleString('zh-CN')} 石，约占启运数的{' '}
          {(((sent - received) / sent) * 100).toFixed(1)}%
        </strong>
      </div>
      <small>以所选年份的启运数为满格。账上只见差额，无法据此断定有多少米随船沉没。</small>
    </div>
  )
}
export const canalStory: StoryRenderer = ({ scene, params, set, dark, expanded, go, inspect }) => {
  const year = numberParam(params, 'year', 1283, 1283, 1287) - 1283
  const step = numberParam(params, 'lock', 0, 0, 5)
  const stop = waterway.find((s) => s.id === params.get('reach')) ?? waterway[5]
  const account = readDispatch(params)
  const { sea: fromSea, river, port, delivered, held, reserve, short } = account.entry
  const stage =
    scene === 1 ? (
      <StoryMap
        key="route"
        bounds={[115.8, 30.4, 123.8, 40.25]}
        dark={dark}
        expanded={expanded}
        stops={seaStops}
        lines={[seaRoute, whiteRiver, link]}
        label="元代 · 海运北上"
        caption="赭色为海路，蓝色为内河，虚线为进京转运。路线依今海岸示意。"
      />
    ) : scene === 2 ? (
      <Lock step={step} next={() => set({ lock: (step + 1) % steps.length })} />
    ) : scene === 3 ? (
      <StoryMap
        key="route"
        bounds={[115.4, 30, 121.4, 40.4]}
        dark={dark}
        expanded={expanded}
        label="明清 · 京杭漕运"
        picker="河段"
        stops={riverStops.map((s) => ({ ...s, selected: s.key === stop.id }))}
        onPick={(reach) => set({ reach })}
        inspect={inspect}
        lines={[landRoute]}
        caption={
          <>
            {stop.name} · {stop.dateLabel}
            <br />
            选取代表河段，连线示意北运方向。
          </>
        }
      />
    ) : scene === 4 ? (
      <StoryMap
        key="route"
        bounds={[115.4, 30, 123.8, 40.4]}
        dark={dark}
        expanded={expanded}
        foot={heightForDispatch}
        label={account.label}
        shortLabel={account.label.replace('个月', '月').replace(' · ', '·')}
        stops={[
          riverStops[1],
          riverStops[5],
          seaStops[1],
          riverStops[6],
          { ...seaStops[3], name: '京城', crossingFrom: riverStops[6].key },
        ]}
        lines={[
          { ...landRoute, blocked: !river, width: 2 + river * 0.55 },
          { ...seaRoute, blocked: !fromSea, width: 2 + fromSea * 0.55 },
          { ...whiteRiver, color: sea, blocked: !fromSea, width: 2 + fromSea * 0.55 },
          {
            ...link,
            color: '#3a674c',
            dashed: false,
            blocked: !delivered,
            width: 2 + delivered * 0.55,
          },
        ]}
      >
        <div className="dispatch-output" aria-live="polite">
          <span>
            运河 <b>{river}</b>
          </span>
          <span>
            海运 <b>{fromSea}</b>
          </span>
          <span>
            进京 <b>{delivered}</b> 万石
          </span>
          {account.halfYear ? (
            <small>
              南方余 {held} · 通州余 {port} · 京仓余 {reserve} · 缺口 {short}
            </small>
          ) : (
            <small>
              留在南方 {held} · 积在通州 {port} · {short ? '京城还缺 ' + short : '已满足需求'}
            </small>
          )}
        </div>
      </StoryMap>
    ) : (
      <Photo
        key={scene}
        image="world/suzhou.webp"
        alt="乾隆南巡图中的苏州河岸，桥下长船停靠，岸边聚集人群。"
        caption={scene === 0 ? '一船粮，几程水' : '谁在岸上等船？'}
        credit={<>徐扬《乾隆南巡图》第六卷局部 · 大都会艺术博物馆藏 · CC0</>}
      />
    )
  const cues =
    scene === 1
      ? yuanShipments.map(({ year }) => ({ year }))
      : scene === 2
        ? steps.map((_, lock) => ({ lock }))
        : scene === 3
          ? waterway.map(({ id }) => ({ reach: id }))
          : scene === 4 && account.halfYear
            ? account.entries.map(({ month }) => ({ month }))
            : []
  return {
    stage,
    cues,
    panel: (i) => {
      if (i === 0)
        return (
          <div className="story-module">
            <h3>沿水路看故事，或直接试一试</h3>
            <div className="choice-row">
              <button onClick={() => go(2)}>操作船闸</button>
              <button onClick={() => go(4)}>调配漕粮</button>
              <button onClick={() => go(4, interruption)}>试算运河断航三个月</button>
            </div>
          </div>
        )
      if (i === 1) return <Shipment year={year} setYear={(i) => set({ year: i + 1283 })} />
      if (i === 2)
        return (
          <div className="story-module">
            <h3>
              过闸第 {Math.min(5, step + 1)} 步 · {step === 5 ? '已通过' : steps[step][0]}
            </h3>
            <p aria-live="polite">{steps[step][1]}</p>
            <div className="choice-row">
              <button disabled={!step} onClick={() => set({ lock: step - 1 })}>
                退一步
              </button>
              <button onClick={() => set({ lock: (step + 1) % steps.length })}>
                {steps[step][0]}
                <ArrowRight />
              </button>
            </div>
            <a href={siteBase + topicExperiments.grain.path}>比较坝河、车运和通惠河三种运法</a>
          </div>
        )
      if (i === 3)
        return (
          <div className="story-module">
            <label>
              沿途河段
              <select
                aria-label="选择运河河段"
                value={stop.id}
                onChange={(e) => set({ reach: e.target.value })}
              >
                {waterway.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>
            <p className="story-note">{stop.text}</p>
            <a target="_blank" rel="noreferrer" href={stop.sources[0].url}>
              {stop.sources[0].title}
            </a>
          </div>
        )
      if (i === 4) return <Dispatch account={account} set={set} lesson={transferLesson(params)} />
      return (
        <div className="story-module">
          <p>点画面上方的加号，再拖动画卷细看码头。</p>
          <button className="story-primary" onClick={() => go(1)}>
            再看元代的海运账
          </button>
        </div>
      )
    },
    credits: (
      <>
        <MapCredit />
        <p>
          闸图只演示水位变化，未复原元代闸址构造。海路按《元史》示意方向。运粮实验使用假设运力。
        </p>
        <a href={siteBase + 'images/topic-films/world/sources.html#grand-canal'}>
          画卷和地图的图源、许可
        </a>
      </>
    ),
  }
}
const heightForDispatch = 84
