import { useId } from 'react'
import '../twin-cities.css'

export const crossings = [
  ['两路都通', '外来的船能靠岸。樊城告急，襄阳的守军也能过桥去增援。'],
  ['只断运道', '两城还可以接济彼此。若城外的船一直来不了，吃的还是两城原来的存粮。'],
  ['只断浮桥', '船还能从上游进来。两岸少了连成一片的桥面，成队增援要另找船只。'],
  ['两路都断', '外面的船靠不进来，城里的援兵也没法过桥了。'],
]
const roofs = [0, 1, 2, 3, 4]
function Town({ name, x, y, occupied }: { name: string; x: number; y: number; occupied: boolean }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ')'}>
      <path d="M-62 0 -36 -28 68 -28 58 0Z" fill="#ead9af" />
      {roofs.map((i) => (
        <g key={i} transform={'translate(' + (-33 + i * 17) + ' ' + (i % 2 ? -15 : -21) + ')'}>
          <path fill="#bc996b" d="M-6 0h13v11h-13Z" />
          <path fill="#625348" d="M-9 1l5-5h8l5 5Z" />
        </g>
      ))}
      <path d="M-62 0H58v17H-62Z" fill="#887563" />
      <path d="M-62 0H58" stroke="#887563" strokeWidth="7" strokeDasharray="6 4" />
      <path d="M58 0L68 -28v15L58 17Z" fill="#675445" />
      <path d="M-16 0v-17h32v17" fill="#ac5835" />
      <path fill="#403f36" d="M-24 -15q10-2 13-10h22q3 8 13 10ZM-18 -26q11-3 15-10h6q4 7 15 10Z" />
      <path d="M-8 17V9a8 8 0 0 1 16 0v8Z" fill="#302f2a" />
      <path d="M23 -12V-45" stroke="#473b32" strokeWidth="2" />
      <path d="M23 -45h25l-6 6 6 6H23Z" fill={occupied ? '#a43821' : '#175f57'} />
      <text className="twin-city-label" x={-92} y={-2} textAnchor="middle">
        {name}
      </text>
    </g>
  )
}

export function TwinCities({ mode, fall = 0 }: { mode: number; fall?: number }) {
  const id = useId()
  const blocked = mode % 2 === 1,
    broken = mode >= 2
  const title = fall === 2 ? '樊城失守，襄阳降元' : fall === 1 ? '樊城失守' : crossings[mode][0]
  return (
    <svg
      className="twin-cities"
      viewBox="0 0 560 315"
      role="img"
      aria-label={'北岸樊城，南岸襄阳。' + title + '。' + crossings[mode][1]}
    >
      <defs>
        <linearGradient id={id} x2="0.45" y2="1">
          <stop stopColor="#b1bf9b" />
          <stop offset=".5" stopColor="#eee4bb" />
          <stop offset="1" stopColor="#91a77f" />
        </linearGradient>
        <linearGradient id={id + 'h'} x2="0" y2="1">
          <stop stopColor="#477b7d" />
          <stop offset=".55" stopColor="#326567" />
          <stop offset="1" stopColor="#5e9391" />
        </linearGradient>
      </defs>
      <path fill={'url(#' + id + ')'} d="M0 0H560V315H0Z" />
      {Array.from({ length: 13 }, (_, i) => (
        <path
          key={i}
          transform={'translate(' + (i * 48 - 22) + ' ' + ((i % 3) * 9 - 3) + ')'}
          fill="#698a69"
          opacity=".42"
          d="M-38 19Q-23 14-6-7Q0-16 10-5L43 20Q3 12-38 19"
        />
      ))}
      {Array.from({ length: 21 }, (_, i) => (
        <path
          key={i}
          transform={'translate(' + i * 29 + ' ' + ((i % 4) * 7 + 297) + ')'}
          fill="#527558"
          opacity=".38"
          d="M-37 22L-4 -9L36 23Z"
        />
      ))}
      <path
        d="M0 90Q110 124 253 101T560 154V236Q406 173 255 209T0 184Z"
        fill={'url(#' + id + 'h)'}
        stroke="#fff2c8"
        strokeWidth="4"
      />
      {Array.from({ length: 9 }, (_, i) => (
        <path
          key={i}
          transform={'translate(0 ' + i * 8 + ')'}
          d="M0 104Q115 138 253 116T560 168"
          stroke="#c2ebdf"
          strokeDasharray={i % 2 ? '13 18 22 12' : '20 9 5 28'}
          fill="none"
          strokeWidth="1.4"
          opacity=".3"
        />
      ))}
      <path
        d="M340 53Q423 54 552 87M95 246Q138 262 236 250"
        fill="none"
        stroke="#fff0c0"
        strokeWidth="7"
        opacity=".7"
      />
      <Town name="樊城" x={304} y={70} occupied={fall > 0} />
      <Town name="襄阳" x={304} y={250} occupied={fall > 1} />
      <path
        d="M304 85V239"
        stroke="#ac8853"
        strokeWidth="16"
        strokeDasharray={broken ? '39 60 65' : 'none'}
      />
      {Array.from({ length: 8 }, (_, i) =>
        broken && i >= 2 && i <= 5 ? null : (
          <g transform={'translate(304 ' + (92 + i * 18) + ')'} key={i}>
            <path d="M-26 -4q26 5 52 0l-7 8h-38z" fill="#443225" />
            <path d="M-8 -8h16v16H-8Z" stroke="#5a4935" fill="#deb376" />
          </g>
        ),
      )}
      {!broken && (
        <path d="M304 207V107" stroke="#fff3bf" strokeWidth="4" className="twin-traffic" />
      )}
      <path
        d={blocked ? 'M18 137 Q43 144 80 149' : 'M18 137Q92 159 240 147'}
        stroke="#fff3bf"
        strokeWidth="3"
        className="twin-traffic"
        fill="none"
      />
      <g className="twin-boat" transform={blocked ? 'translate(63 150)' : 'translate(203 148)'}>
        <path d="M-31 -5q31 6 62 0l-10 12h-40Z" fill="#4e3222" />
        <path d="M0 0V-34" stroke="#50392c" strokeWidth="2" />
        <path d="M-1 -32Q-16 -21-19 -10H-1Z" fill="#ffecca" />
        <path d="M3 -30l13 20H3Z" fill="#efbf83" />
      </g>
      {blocked && (
        <g transform="translate(114 156)">
          <path d="M-8 -45L5 46" stroke="#503e30" strokeWidth="5" strokeDasharray="7 3" />
          <path d="M-10 -11l22 22M12-11l-22 22" stroke="#ffb5a1" strokeWidth="6" />
        </g>
      )}
      <g className="twin-labels">
        <text x="21" y="78">
          {blocked ? '船被拦下' : '上游来船'}
        </text>
        <text x="343" y="147" fill="#fff3d5">
          {broken ? '浮桥已断' : '浮桥通行'}
        </text>
        <text x="484" y="189" fill="#fff3d5">
          汉水
        </text>
        <text x="541" y="267" textAnchor="end">
          {fall === 0 ? '南岸' : fall === 1 ? '樊城失守' : '襄阳降元'}
        </text>
      </g>
    </svg>
  )
}
