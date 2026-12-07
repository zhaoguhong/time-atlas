import { useEffect, useRef, useState } from 'react'
import bohaiCoast from '../assets/articles/grain-lesson-coast.svg'
import '../grain-lesson-map.css'

type Coordinates = [longitude: number, latitude: number]
type MapPoint = { x: number; y: number }

// Use the same Web Mercator relief tiles as the Silk Road article. Keeping the
// map in SVG lets a classroom projector display it without a WebGL context.
const tileSize = 512
const worldSize = 32 * tileSize

function project([longitude, latitude]: Coordinates): MapPoint {
  return {
    x: ((longitude + 180) / 360) * worldSize,
    y: ((1 - Math.asinh(Math.tan((latitude * Math.PI) / 180)) / Math.PI) / 2) * worldSize,
  }
}

const dadu: Coordinates = [116.4, 39.92] // Atlas event "tonghui"
const tongzhou: Coordinates = [116.67, 39.91]
const zhigu: Coordinates = [117.24, 39.1] // Approximate Dazhigu area on the Hai River
const jiangnan: Coordinates = [121.27, 31.51] // Jiangnan represented at the Liujiagang outlet

// Editorial direction diagram, not one of the three historical sailing tracks.
// The last few positions take the estuary inland to the Zhigu transfer point.
const seaDirection: Coordinates[] = [
  jiangnan,
  [121.64, 31.46],
  [121.91, 31.28],
  [122.51, 31.31],
  [122.78, 32.26],
  [122.68, 34.45],
  [123.07, 36.5],
  [123.03, 37.52],
  [122.66, 37.74],
  [120.94, 37.95],
  [119.96, 38.42],
  [118.77, 38.73],
  [117.9, 38.98],
  [117.73, 38.98],
  [117.62, 39.04],
  [117.46, 38.98],
  zhigu,
]

const seaColor = '#8c3c26'

function mapCamera(width: number, height: number, local: boolean) {
  const nw = project(local ? [116.03, 40.06] : [115.22, 40.63])
  const se = project(local ? [117.97, 38.98] : [123.94, 30.57])
  // Leave space for the text above the northernmost point and below the
  // southernmost point, including on a shallow landscape projector.
  const labelMargin = Math.min(34, height / 4)
  const scale = Math.min(width / (se.x - nw.x), (height - 2 * labelMargin) / (se.y - nw.y))
  const left = (nw.x + se.x - width / scale) / 2
  const top = (nw.y + se.y - height / scale) / 2
  const position = (coordinates: Coordinates) => {
    const { x, y } = project(coordinates)
    return { x: (x - left) * scale, y: (y - top) * scale }
  }
  if (local) {
    // Bounds and projection match scripts/build-grain-lesson-coast.py.
    const corner = position([106, 42])
    const opposite = position([128, 37])
    const tiles = (
      <image
        href={bohaiCoast}
        x={corner.x}
        y={corner.y}
        width={opposite.x - corner.x}
        height={opposite.y - corner.y}
        preserveAspectRatio="none"
      />
    )
    return { position, tiles, scale }
  }
  const tiles = []
  const right = left + width / scale
  const bottom = top + height / scale
  // Panoramic screens can extend beyond the high-resolution Eurasian tiles.
  // Paint the bundled global level behind the edges in those cases.
  const needsGlobal =
    left < 13 * tileSize || right > 29 * tileSize || top < 10 * tileSize || bottom > 20 * tileSize
  for (const zoom of needsGlobal ? [2, 5] : [5]) {
    const count = 2 ** zoom
    const size = worldSize / count
    const fromX = Math.max(zoom === 5 ? 13 : -Infinity, Math.floor(left / size))
    const toX = Math.min(zoom === 5 ? 28 : Infinity, Math.floor(right / size))
    const fromY = Math.max(zoom === 5 ? 10 : 0, Math.floor(top / size))
    const toY = Math.min(zoom === 5 ? 19 : count - 1, Math.floor(bottom / size))
    for (let x = fromX; x <= toX; x++) {
      for (let y = fromY; y <= toY; y++) {
        const wrappedX = ((x % count) + count) % count
        tiles.push(
          <image
            key={`${zoom}/${x}/${y}`}
            href={`${import.meta.env.BASE_URL}images/terrain/${zoom}/${wrappedX}/${y}.webp`}
            x={(x * size - left) * scale}
            y={(y * size - top) * scale}
            width={size * scale + 0.5}
            height={size * scale + 0.5}
            preserveAspectRatio="none"
          />,
        )
      }
    }
  }
  return { position, tiles, scale }
}

function Place({
  point,
  label,
  side = 'right',
  above = false,
  capital = false,
}: {
  point: MapPoint
  label: string
  side?: 'left' | 'right'
  above?: boolean
  capital?: boolean
}) {
  return (
    <g transform={`translate(${point.x} ${point.y})`}>
      {capital ? (
        <path d="m0 -7 7 7 -7 7 -7 -7Z" className="grain-map-capital" />
      ) : (
        <circle r="5.4" className="grain-map-port" />
      )}
      <text
        className="grain-map-place"
        x={side === 'left' ? -12 : 12}
        y={above ? -7 : 16}
        textAnchor={side === 'left' ? 'end' : 'start'}
      >
        {label}
      </text>
    </g>
  )
}

function SeaDirection({ position }: { position: (coordinates: Coordinates) => MapPoint }) {
  const points = seaDirection.map(position)
  const { x, y } = points[5]
  const next = points[6]
  const bearing = (Math.atan2(next.y - y, next.x - x) * 180) / Math.PI
  return (
    <g fill="none" stroke={seaColor} strokeWidth="3" strokeLinejoin="round">
      <polyline
        points={points.map((p) => `${p.x},${p.y}`).join(' ')}
        strokeDasharray="7 5"
        strokeLinecap="round"
      />
      <path d="M-6 -5L2 0L-6 5" transform={`translate(${x} ${y}) rotate(${bearing})`} />
    </g>
  )
}

export default function GrainLessonMap({ region }: { region: 'sea' | 'north' }) {
  const frame = useRef<HTMLDivElement>(null)
  const [{ width, height }, setSize] = useState({ width: 780, height: 420 })
  useEffect(() => {
    const observer = new ResizeObserver(([{ contentRect }]) => {
      if (contentRect.width && contentRect.height) {
        setSize({ width: contentRect.width, height: contentRect.height })
      }
    })
    observer.observe(frame.current!)
    return () => observer.disconnect()
  }, [])

  const local = region === 'north'
  const sea = !local
  const { position, tiles, scale } = mapCamera(width, height, local)
  const mapTitle = local ? '直沽、通州与大都的位置' : '江南至直沽海运方向'
  const peninsula = position([120.65, 36.47])
  const km = local ? 20 : 100
  // Horizontal scale at the central latitude of each view.
  const scaleWidth =
    (km * worldSize * scale) / (40075 * Math.cos(((local ? 39.5 : 35.6) * Math.PI) / 180))

  return (
    <figure className="grain-lesson-map">
      <div ref={frame} className="grain-map-field">
        <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`${mapTitle}示意图`}>
          <desc>
            {local ? '大都在西北，通州在大都以东，直沽在通州东南。' : '江南在东南，大都在西北。'}
            {sea && '海运方向从江南出海，绕过山东半岛，在直沽停下。'}
          </desc>
          <g className={local ? undefined : 'grain-map-relief'}>{tiles}</g>
          {sea && (
            <text className="grain-map-region" textAnchor="end" x={peninsula.x} y={peninsula.y}>
              山东半岛
            </text>
          )}
          {sea && <SeaDirection position={position} />}
          <Place
            point={position(dadu)}
            label="大都"
            capital
            side={local ? 'left' : 'right'}
            above
          />
          {!local && <Place point={position(jiangnan)} label="江南粮源" side="left" />}
          <Place point={position(zhigu)} label="直沽" side={local ? 'right' : 'left'} />
          {local && <Place point={position(tongzhou)} label="通州" />}
          <g
            className="grain-map-scale"
            transform={`translate(14 ${height - 10})`}
            aria-hidden="true"
          >
            <text y="-5">{km} 公里</text>
            <path d={`M0 -3V0H${scaleWidth}V-3`} />
          </g>
          <g
            className="grain-map-north"
            transform={`translate(${width - 23} 22)`}
            aria-hidden="true"
          >
            <text textAnchor="middle">北</text>
            <path d="M0 4L5 22L0 18L-5 22Z" />
          </g>
        </svg>
      </div>
      <figcaption>
        {sea && (
          <span className="grain-map-legend">
            <i className="grain-map-sea-key" />
            海运方向示意
          </span>
        )}
        <span className="grain-map-credit">
          {local ? '现代海岸示意' : '现代地形'} · Natural Earth
        </span>
      </figcaption>
    </figure>
  )
}
