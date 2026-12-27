import { useState } from 'react'
import rivers from '../data/generated/story-rivers.json'
import {
  grainRoutes,
  type GrainLeg,
  type GrainRoute,
  type GrainStop,
  type Method,
} from '../data/guanzhong-route'
import { regionProjector, terrainSource } from '../stories/regions'
import type { Position } from '../stories/StoryMap'

const { grid, photo } = terrainSource('central')
// A cached SVG image can load while Suspense still holds the tree offscreen.
// Start the request on commit so React receives both load and error events.
function mountTerrain(image: SVGImageElement | null) {
  image?.setAttribute('href', photo)
}

const project = regionProjector('central', null, 0)
const center = project([111.2, 34.68])
const scale = 1.15
const width = grid.km * scale
const left = 320 - center.x * scale - width / 2
const top = 180 - center.y * scale - width / 2
function plot(point: Position) {
  const { x, y } = project(point)
  return [320 + (x - center.x) * scale, 180 + (y - center.y) * scale] as const
}
function river(name: string) {
  const path = rivers.find((r) => r.river === name && r.points.some(([x]) => x > 108))!
  return path.points.map(([x, y]): Position => [x, y])
}
const wei = river('wei')
const yellow = river('yellow')
const upstream = river('yellow-upper')

// Westbound legs follow the modern river for orientation. The turn into
// the Luo, the portage and the approach to each city are schematic.
const reach = (river: Position[], west: number, east: number) =>
  river.filter(([x]) => x >= west && x <= east).reverse()
const cities = {
  mouth: [113.35, 34.97],
  luoyang: [112.47, 34.68],
  changan: [108.94, 34.26],
  shan: [111.11, 34.77],
  sanmen: [111.38, 34.82],
  junction: [110.29, 34.62],
} satisfies Record<string, Position>
const legs: Record<GrainLeg, Position[]> = {
  'to-luo': [...reach(yellow, 113.08, 113.36), [112.8, 34.69], cities.luoyang],
  overland: [cities.luoyang, [112.13, 34.73], [111.76, 34.76], [111.35, 34.67], cities.shan],
  'to-rapids': reach(yellow, 111.38, 113.36),
  bypass: [cities.sanmen, [111.34, 34.89], [111.28, 34.82]],
  'to-shan': reach(yellow, 111.1, 111.29),
  'from-shan': reach(yellow, 110.29, 111.11),
  wei: [...reach(wei, 109, 110.3), cities.changan],
}

const water = '#075d53'
const road = '#b03b17'
const paper = '#fff8dd'
const ink = '#18302a'
const pending = '#6d6b65'
const paths = (line: Position[]) => line.map(plot).join(' ')
const riversInView = [yellow, wei, upstream.filter(([x, y]) => x > 109 && y < 37)]

function Route({ mode, stop }: { mode: GrainRoute; stop: GrainStop }) {
  const route: readonly GrainLeg[] = grainRoutes[mode]
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      {riversInView.map((line, i) => (
        <polyline key={i} points={paths(line)} stroke="#32648a" strokeWidth="4" />
      ))}
      {route.map((leg) => {
        const land = leg === 'overland' || leg === 'bypass'
        const held =
          stop === 'mouth' ||
          (stop === 'luoyang' && leg !== 'to-luo') ||
          (stop === 'sanmen' && leg !== 'to-rapids')
        const color = held ? pending : land ? road : water
        const points = paths(legs[leg])
        return (
          <g key={leg}>
            <polyline points={points} stroke={paper} strokeWidth="12" />
            <polyline
              points={points}
              stroke={color}
              strokeDasharray={held ? '2 10' : leg === 'overland' ? '10 10' : undefined}
              strokeWidth={leg === 'bypass' ? 11 : 7}
            />
          </g>
        )
      })}
    </g>
  )
}

const labels = [
  ['changan', '长安', 83, 284],
  ['junction', '渭口', 205, 242],
  ['shan', '陕州', 305, 222],
  ['sanmen', '三门', 346, 95],
  ['luoyang', '洛阳', 450, 237],
  ['mouth', '汴口', 553, 99],
] as const

// At the same river mouth, the rice can be on the boat or in the warehouse.
const flood = {
  old: {
    place: '汴口',
    caption: '原船载米候水',
    description: '黄河涨水，江南船载着米在汴口等水落。',
    symbol: 'M-15 2h30l-6 8H-9z M-10 0v-6h8v6z M1 0v-6h8v6z M-5-8v-5h9v5z',
  },
  relay: {
    place: '河阴仓',
    caption: '米入仓，原船返回',
    description: '黄河涨水，米卸在汴口的河阴仓等船，原船可以返回江南。',
    symbol: 'M-15-4L0-14 15-4z M-11-2h22v13H4V2h-8v9h-7z',
  },
}

function Cities({ mode, stop, method }: { mode: GrainRoute; stop: GrainStop; method: Method }) {
  const destination = mode === 'luoyang' ? 'luoyang' : 'changan'
  return (
    <g textAnchor="middle" fontSize="30" fontWeight="700" strokeLinejoin="round">
      {labels.map(([key, name, tx, ty]) => {
        const [x, y] = plot(cities[key])
        const halt = key === stop
        const delay = halt && key === 'mouth' ? flood[method] : null
        const label = delay?.place ?? name
        const labelWidth = label.length * 30 + 18
        const end = key === destination
        const active = halt || end
        const color = halt ? road : end ? water : ink
        const leaderEnd = ty < y ? ty + 5 : ty - 26
        const portage = mode === 'relay' && key === 'sanmen' && !stop
        return (
          <g key={key}>
            <line x1={x} x2={tx} y1={y} y2={leaderEnd} stroke={paper} strokeWidth="5" />
            <line
              x1={x}
              x2={tx}
              y1={y}
              y2={leaderEnd}
              stroke={portage ? road : color}
              strokeWidth="2"
            />
            {portage ? (
              <polyline
                points={paths(legs.bypass)}
                fill="none"
                stroke={road}
                strokeWidth="9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ) : (
              <circle
                cx={x}
                cy={y}
                r={delay ? 22 : halt ? 14 : end ? 10 : 6}
                fill={color}
                stroke={paper}
                strokeWidth="3"
              />
            )}
            {delay ? (
              <path d={delay.symbol} transform={`translate(${x} ${y})`} fill="white" />
            ) : (
              halt && (
                <path
                  d="M-4 -6v12M4 -6v12"
                  transform={`translate(${x} ${y})`}
                  stroke="white"
                  strokeWidth="4"
                />
              )
            )}
            {active && (
              <rect
                x={tx - labelWidth / 2}
                y={ty - 31}
                width={labelWidth}
                height="41"
                rx="5"
                fill={color}
              />
            )}
            <text
              x={tx}
              y={ty}
              fill={active ? '#fff' : portage ? road : color}
              stroke={active ? 'none' : paper}
              strokeWidth="6"
              paintOrder="stroke"
            >
              {label}
            </text>
          </g>
        )
      })}
    </g>
  )
}

const titles = {
  luoyang: '送洛阳 · 入洛水',
  'old-road': '送长安 · 车走三百里',
  relay: '送长安 · 车走十八里',
}
const waiting = { luoyang: '洛阳等车', sanmen: '三门等车' }
export function GuanzhongMap({
  mode,
  stop = null,
  method = mode === 'relay' ? 'relay' : 'old',
  station,
  stationName,
}: {
  mode: GrainRoute
  stop?: GrainStop
  method?: Method
  station?: keyof typeof cities
  stationName?: string
}) {
  const [terrain, setTerrain] = useState<'loading' | 'ready' | 'error'>('loading')
  const delay = stop === 'mouth' ? flood[method] : null
  const caption = stop === 'mouth' ? flood[method].caption : stop ? waiting[stop] : '← 向西运粮'
  const description = delay?.description ?? (stop ? '在' + caption + '。' : '全程通行。')
  return (
    <svg
      className={'guanzhong-map-' + terrain}
      role="img"
      aria-label={`${titles[mode]}，从右向左运粮。${description}${stationName ? '跟到' + stationName + '。' : ''}`}
      viewBox="0 0 640 360"
      style={{
        width: '100%',
        height: 'auto',
        display: 'block',
        background: '#dbd6b8',
        fontFamily: 'system-ui, sans-serif',
      }}
    >
      <image
        ref={mountTerrain}
        x={left}
        y={top}
        width={width}
        height={width}
        onLoad={() => setTerrain('ready')}
        onError={() => setTerrain('error')}
      />
      <Route mode={mode} stop={stop} />
      <g
        fill={ink}
        textAnchor="middle"
        fontSize="25"
        fontWeight="700"
        stroke={paper}
        strokeWidth="5"
        paintOrder="stroke"
        strokeLinejoin="round"
      >
        <text x="117" y="160">
          渭水
        </text>
        <text x="441" y="80">
          黄河
        </text>
      </g>
      <Cities mode={mode} stop={stop} method={method} />
      {station && (
        <g transform={'translate(' + plot(cities[station]).join(' ') + ')'} fill="none">
          <circle r="25" stroke="#57391a" strokeWidth="9" />
          <circle r="25" stroke="#ffce61" strokeWidth="5" />
        </g>
      )}
      <g fontSize="26" fontWeight="600">
        <rect
          x="14"
          y="12"
          width={mode === 'luoyang' ? 224 : 276}
          height="47"
          fill="#18302a"
          rx="5"
        />
        <text x="29" y="45" fill="white">
          {titles[mode]}
        </text>
        <g
          transform="translate(595 27)"
          fill={ink}
          stroke={paper}
          strokeWidth="3"
          paintOrder="stroke"
          strokeLinejoin="round"
        >
          <path d="M0 -16l-10 25 10-6 10 6z" />
          <text y="36" textAnchor="middle" fontSize="22">
            北
          </text>
        </g>
        <rect x="0" y="310" width="640" height="50" fill={paper} fillOpacity="0.94" />
        <g fill={ink}>
          <path d="M22 335h44" stroke={water} strokeWidth="7" />
          <text x="76" y="345">
            船运
          </text>
          {mode !== 'luoyang' && (
            <>
              <path d="M155 335h44" stroke={road} strokeDasharray="12 6" strokeWidth="7" />
              <text x="209" y="345">
                车运
              </text>
            </>
          )}
          {stop && (
            <>
              <path d="M292 335h44" stroke={pending} strokeDasharray="4 6" strokeWidth="7" />
              <text x="344" y="345">
                未走
              </text>
            </>
          )}
          <text x="620" y="345" textAnchor="end" fill={stop ? road : ink}>
            {caption}
          </text>
        </g>
      </g>
    </svg>
  )
}
