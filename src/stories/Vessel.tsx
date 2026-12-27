import { useViewport } from './StoryMap'
import { describeHold, holdName, holds, sternNames, type SternSide } from './cargo'

// The bow faces left, so the port side is the lower edge of this drawing.
const bay = 63
const compartments = Array.from({ length: 15 }, (_, i) => ({ n: i + 1, x: 44 + i * bay }))
const mast = compartments[6].x
const hull =
  'M17 225Q57 123 232 70Q495-7 816 38Q917 52 983 102Q1013 225 983 348Q917 398 816 412Q495 457 232 380Q57 327 17 225Z'
const cargoSymbols: Record<number, Array<[id: string, y: number, dx?: number]>> = {
  2: [['iron', 225]],
  3: [
    ['iron', 176],
    ['jar', 225],
    ['iron', 274],
  ],
  4: [
    ['china', 225, -10],
    ['planks', 225, 12],
  ],
  5: [
    ['iron', 171],
    ['pot', 225],
    ['iron', 279],
  ],
  6: [
    ['iron', 118],
    ['iron', 162],
    ['pot', 266],
    ['pot', 319],
  ],
  7: [
    ['iron', 106],
    ['iron', 144],
    ['iron', 182],
    ['iron', 268],
    ['iron', 306],
    ['iron', 344],
  ],
  8: [['iron', 370]],
  11: [
    ['iron', 201],
    ['iron', 243],
    ['silver', 215],
  ],
  12: [
    ['iron', 218],
    ['pot', 270],
    ['pot', 325],
  ],
}

function Symbols() {
  return (
    <defs>
      <clipPath id="hull">
        <path d={hull} />
      </clipPath>
      <pattern id="planking" width="186" height="35" patternUnits="userSpaceOnUse">
        <rect width="186" height="35" fill="#70472f" />
        <path d="M0 0h186M0 18h186M20 0v18M130 18v17" stroke="#452819" strokeWidth="2" />
        <path
          d="M0 2h186M0 20h186M0 8q90 6 186 0M0 30q75-8 186 0"
          fill="none"
          stroke="#946242"
          strokeWidth="1"
        />
      </pattern>
      <g id="iron" stroke="#1c2828" strokeWidth="2">
        {[-14, -7, 0, 7, 14].map((y) => (
          <rect key={y} x="-20" y={y - 3} width="40" height="6" fill="#9baca8" rx="2" />
        ))}
        <path d="M-12-18v36M12-18v36" stroke="#edc485" strokeWidth="4" />
      </g>
      <g id="planks" fill="#8e9e9c" stroke="#263735" strokeWidth="2">
        {[-7, 0, 7].map((x) => (
          <rect x={x - 3} key={x} y="-49" width="6" height="98" rx="2" />
        ))}
      </g>
      <g id="pot">
        <path d="M-25 0H25" stroke="#acb9b1" strokeWidth="7" />
        <circle r="19" fill="#1e3134" stroke="#a6b2aa" strokeWidth="4" />
        <circle r="11" fill="none" stroke="#455355" strokeWidth="2" />
      </g>
      <g id="china">
        {[-39, -13, 13, 39].map((y) => (
          <g key={y}>
            <circle r="12" cy={y} fill="#b9dcd8" stroke="#eee8c5" strokeWidth="2" />
            <circle r="6" cy={y} fill="#9ac7c9" />
          </g>
        ))}
      </g>
      <g id="jar">
        <circle r="18" fill="#be7245" stroke="#f6be80" strokeWidth="3" />
        <circle r="10" fill="#351e18" stroke="#ee9e56" strokeWidth="4" />
      </g>
      <g id="silver" stroke="#748480" strokeWidth="1.5" fill="#fff6d5">
        <path d="M-17-24l14-3v48l-14 3q5-24 0-48ZM3-14l14-3v48L3 34q6-24 0-48Z" />
      </g>
    </defs>
  )
}

function Stern({
  side,
  select,
  vertical,
}: {
  side: SternSide
  select: (side: SternSide) => void
  vertical: boolean
}) {
  // Only the relationship between the two compartments is known here.
  // A break at the left keeps the cropped view separate from the cargo grid.
  const contour =
    'M70 27 Q645 15 897 91 Q991 225 897 359 Q645 435 70 423 L100 340 62 255 98 170 62 93Z'
  return (
    <>
      <svg viewBox="0 0 1000 450" width="100%" height="100%" aria-hidden="true">
        <Symbols />
        <defs>
          <clipPath id="stern-end">
            <path d={contour} />
          </clipPath>
        </defs>
        <g fill="none" stroke="#82b6ac" opacity=".34">
          {[1.06, 1.14, 1.24, 1.37, 1.54, 1.76, 2.03].map((k) => (
            <path
              key={k}
              d={contour}
              transform={'translate(500 225) scale(' + k + ') translate(-500 -225)'}
            />
          ))}
        </g>
        <path d={contour} fill="url(#planking)" strokeWidth="24" stroke="#452a1c" />
        <g clipPath="url(#stern-end)">
          <rect
            x="290"
            y={side === 'starboard' ? 0 : 225}
            width="690"
            height="225"
            fill="#eda74f"
            opacity=".64"
          />
          <path d="M286 0V450 M286 225H1000" fill="none" stroke="#cea16c" strokeWidth="22" />
          <path d="M286 0V450 M286 225H1000" fill="none" stroke="#492b18" strokeWidth="14" />
          <path
            d="M110 225H246 M162 175L110 225 162 275"
            stroke="#f6d5a2"
            strokeWidth="12"
            fill="none"
            strokeLinejoin="round"
          />
        </g>
        <path d={contour} stroke="#d3ab78" strokeWidth="9" fill="none" />
      </svg>
      {(['starboard', 'port'] as const).map((key) => (
        <button
          key={key}
          className="vessel-hold"
          data-stern={key}
          aria-label={sternNames[key]}
          style={{ top: key === 'starboard' ? '12%' : '50%' }}
          aria-pressed={side === key}
          onClick={() => select(key)}
        >
          <span style={{ transform: vertical ? 'rotate(-90deg)' : undefined }}>
            {vertical ? sternNames[key][0] + '舷' : sternNames[key]}
          </span>
        </button>
      ))}
    </>
  )
}

export function Vessel({
  hold,
  pick,
  expanded,
  stern,
  selectSide,
}: {
  hold: number
  pick: (n: number) => void
  expanded: boolean
  stern: SternSide | null
  selectSide: (side: SternSide | null) => void
}) {
  const { ref, width, height } = useViewport(expanded)
  const vertical = height > width * 1.12
  const fittedLength = Math.max(
    80,
    Math.min(vertical ? height - 135 : width - 42, (vertical ? width - 50 : height - 100) * 2.15),
  )
  // Leave a pair of staggered number rows on very short phones. Keep the
  // fifteen equal bays aligned with their cargo even when the diagram widens.
  const length =
    !stern && !vertical ? Math.max(fittedLength, Math.min(width - 42, 212)) : fittedLength
  return (
    <div className="vessel-scene" ref={ref}>
      <div className="vessel-views" role="group" aria-label="船舱视图">
        <button aria-pressed={!stern} onClick={() => selectSide(null)}>
          按舱查货
        </button>
        <button aria-pressed={!!stern} onClick={() => selectSide(stern ?? 'starboard')}>
          看船尾结构
        </button>
      </div>
      <div
        className="vessel"
        data-vertical={vertical}
        data-narrow={length < (vertical ? 410 : 390)}
        style={{
          width: length,
          height: length === fittedLength ? length * 0.45 : Math.max(72, fittedLength * 0.45),
          transform: 'translate(-50%, -50%) rotate(' + (vertical ? 90 : 0) + 'deg)',
        }}
      >
        {stern ? (
          <Stern side={stern} vertical={vertical} select={selectSide} />
        ) : (
          <>
            <svg
              viewBox="0 0 1000 450"
              preserveAspectRatio="none"
              width="100%"
              height="100%"
              aria-hidden="true"
            >
              <Symbols />
              <g fill="none" stroke="#82b6ac" opacity=".32">
                {[1.04, 1.1, 1.19, 1.3, 1.43, 1.6, 1.8, 2.1].map((k) => (
                  <path
                    key={k}
                    d={hull}
                    transform={'translate(500 225) scale(' + k + ') translate(-500 -225)'}
                    strokeWidth="1"
                  />
                ))}
              </g>
              <path d={hull} fill="url(#planking)" strokeWidth="12" stroke="#432a19" />
              <g clipPath="url(#hull)">
                {compartments.map(({ n, x }) => {
                  return (
                    <g key={n}>
                      <rect
                        x={x}
                        width={bay}
                        height="450"
                        fill={hold === n ? '#eda74f' : holds[n] ? '#e8bd86' : '#251e19'}
                        opacity={hold === n ? 0.66 : 0.13}
                      />
                      {n > 1 && (
                        <rect
                          x={x - 4}
                          width="8"
                          height="450"
                          fill="#462917"
                          stroke="#b88a5a"
                          strokeWidth="2"
                        />
                      )}
                      {cargoSymbols[n]?.map(([id, level, dx = 0]) => (
                        <use
                          key={id + level}
                          href={'#' + id}
                          transform={
                            'translate(' +
                            (x + bay / 2 + dx) +
                            ' ' +
                            level +
                            ')' +
                            (n === 3 && id === 'iron' ? ' rotate(90)' : '')
                          }
                        />
                      ))}
                    </g>
                  )
                })}
                <g fill="#4c2b19" stroke="#d3a974" strokeWidth="5">
                  <circle cx={mast} cy="225" r="22" />
                  <circle cx={mast} cy="225" r="12" />
                </g>
                <path d={hull} stroke="#402614" strokeWidth="40" fill="none" />
                <path d={hull} stroke="#b57f4b" strokeWidth="32" fill="none" />
                <path d={hull} stroke="#65432b" strokeWidth="22" fill="none" />
                <path d={hull} stroke="#d1a16c" strokeWidth="10" fill="none" />
              </g>
              <path d={hull} stroke="#e5c792" strokeWidth="2" fill="none" />
            </svg>
            <div className="vessel-bays">
              {compartments.map(({ n, x }) => (
                <div
                  className="vessel-bay"
                  key={n}
                  style={{ left: x / 10 + '%', width: bay / 10 + '%' }}
                >
                  <button
                    aria-label={holdName(n) + ' ' + describeHold(n)[0]}
                    aria-pressed={hold === n}
                    className="vessel-hold"
                    data-known={!!holds[n]}
                    onClick={() => pick(n)}
                  >
                    <span style={{ transform: vertical ? 'rotate(-90deg)' : undefined }}>{n}</span>
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
        <span className="vessel-end vessel-bow">{stern ? '朝船首' : '船首'}</span>
        <span className="vessel-end">船尾</span>
      </div>
      <div className="stage-caption">
        <b>
          {stern
            ? sternNames[stern] + ' · 船尾局部示意'
            : holdName(hold) + ' · ' + describeHold(hold)[0]}
        </b>
        {stern ? '面朝船首，分辨船的左右两舷。' : '点舱号查船货。浅色标出有装载记录的舱。'}
      </div>
    </div>
  )
}
