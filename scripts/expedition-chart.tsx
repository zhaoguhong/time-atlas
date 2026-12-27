import { createRoot } from 'react-dom/client'
import '../src/stories/stories.css'
import { ExpeditionMap } from '../src/stories/ExpeditionMap'
import { makeRoute } from '../src/stories/expedition-path'

const route = makeRoute('汉中')
const name = location.search.slice(1)
const portrait = name === 'passage-portrait'
const scene = portrait ? 2 : name === 'passage' ? 0 : name === 'divide' ? 1 : 4
const marker = portrait ? route.length * 0.6 : scene === 1 ? 203 : route.length
const stopTitles = ['褒谷口', '江口', '太白', '五里坡', '桃川', '斜峪关']
const x = (km: number) => 82 + ((km - 15) / 235) * 1108
const y = (m: number) => 235 - (m - 500) * 0.116
const profile = route.points
  .slice(30, 501)
  .map((p, i) => x(i / 2 + 15) + ',' + y(p[2]))
  .join(' ')
function Plot() {
  return (
    <svg
      style={{ position: 'absolute', bottom: 0, width: 1280, height: 300, background: '#0e2c2bf2' }}
      viewBox="0 0 1280 300"
    >
      <text x="54" y="39" fill="#fff3cf" fontSize={21}>
        褒斜道沿线地形示意　·　谷口间约 235 公里
      </text>
      <text x="1227" y="39" textAnchor="end" fill="#accdc4" fontSize={17}>
        沿今地形取样　海拔 / 米
      </text>
      {[500, 1000, 1500].map((m) => (
        <g key={m}>
          <path
            d={'M82 ' + y(m) + 'H1190'}
            stroke="#b8dcd1"
            strokeOpacity=".45"
            strokeDasharray="4 5"
          />
          <text x="72" y={y(m) + 6} fill="#d7e6db" textAnchor="end" fontSize={17}>
            {m}
          </text>
        </g>
      ))}
      <polygon points={'82,244 ' + profile + ' 1190,244'} fill="#95bb97" fillOpacity=".37" />
      <polyline points={profile} stroke="#f1c47c" strokeWidth="3" fill="none" />
      {route.stops
        .filter((s) => stopTitles.includes(s.name))
        .map((s) => (
          <g key={s.name}>
            <path
              d={'M' + x(s.km) + ' ' + y(route.at(s.km)[2]) + 'V244'}
              stroke="#fff7cb"
              strokeOpacity=".7"
            />
            <circle cx={x(s.km)} cy={y(route.at(s.km)[2])} r={5} fill="#fff7cb" />
            <text x={x(s.km)} y="276" fill="#fff5db" fontSize={19} textAnchor="middle">
              {s.name}
            </text>
          </g>
        ))}
    </svg>
  )
}
createRoot(document.getElementById('chart')!).render(
  <main className="story-page" style={{ display: 'block', position: 'relative' }}>
    {portrait && (
      <style>
        {
          '.march-map-mode,.march-place span,.march-land,.march-trace>g>path[stroke-width="1.3"]{display:none!important}'
        }
      </style>
    )}
    <div style={{ position: 'absolute', inset: scene === 1 ? '0 0 300px' : '0' }}>
      <ExpeditionMap
        route={route}
        scene={scene}
        km={marker}
        supply={false}
        dark={false}
        flat={false}
        expanded
        toggle={() => {}}
        choose={() => {}}
        print
      />
    </div>
    {scene === 1 ? <Plot /> : null}
  </main>,
)
