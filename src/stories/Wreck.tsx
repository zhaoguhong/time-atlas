import { siteBase } from '../lib/article-url'
import { shipwreckDatingClues, shipwreckDatingFinding } from '../data/shipwreck-dating'
import { topicExperiments } from '../data/topic-experiments'
import { numberParam, type StoryRenderer } from './StoryReader'
import { MapCredit, StoryMap } from './StoryMap'
import { Photo } from './Photo'
import { Vessel } from './Vessel'
import { describeHold, holdName, layers, sternNames, sternSide } from './cargo'
import './wreck.css'

const production = [
  {
    key: 'jingdezhen',
    name: '景德镇',
    point: [117.2, 29.29],
    text: '江西景德镇烧造的青白瓷。博物馆2018年补配修复的498件文物中，景德镇窑器有176件。',
  },
  {
    key: 'longquan',
    name: '龙泉',
    point: [119.14, 28.07],
    text: '浙江龙泉的青瓷也出现在船上。同一批修复记录中，龙泉窑器有34件。',
  },
  {
    key: 'dehua',
    name: '德化',
    point: [118.24, 25.49],
    text: '福建德化在内陆山地。题有“癸卯”二字的罐子就出自这里。',
  },
  {
    key: 'wreck',
    name: '沉船海域',
    point: [112.18, 21.6],
    text: '沉船发现于广东台山、阳江之间的海域。只靠出水地点和瓷器产地，无法确定船从哪一座港口出发。',
  },
] as const

const clues = [
  '六十年一轮，单看墨书，下面三年都有可能。',
  '淳熙年号始于1174年，船上有淳熙元宝，出航只能在这之后或当年。',
  '器形年代较接近1183年这一轮癸卯。这个判断仍然有赖于研究者对罐款的考订。',
]
function Dating({ evidence, select }: { evidence: number; select: (step: number) => void }) {
  return (
    <div className="wreck-dating-scene">
      <div className="stage-label">叠加断代线索</div>
      <div className="wreck-chart">
        <div className="wreck-chart-steps">
          {shipwreckDatingClues.map((c, i) => (
            <button key={c.id} onClick={() => select(i)} aria-pressed={i <= evidence}>
              {c.label}
            </button>
          ))}
        </div>
        <div className="wreck-chart-track">
          {evidence > 0 && <span className="coin-start">1174年起</span>}
          {evidence === 2 && <span className="bowl-range" />}
          {[1123, 1183, 1243].map((year) => (
            <div key={year} data-highlight={year === 1183 && evidence === 2}>
              <b>{year}</b>癸卯
            </div>
          ))}
        </div>
        <p aria-live="polite">{clues[evidence]}</p>
      </div>
    </div>
  )
}
function Seabed({ layer, select }: { layer: number; select: (n: number) => void }) {
  return (
    <div className="wreck-section">
      <div className="stage-label">地层关系 · 三种观察位置</div>
      <svg
        viewBox="0 0 800 425"
        width="100%"
        height="100%"
        role="img"
        aria-label="示意上部淤泥、受扰动的堆积与船货之间的相对位置，比例和层数未经复原。"
      >
        <defs>
          <pattern id="wreck-silt" width="69" height="45" patternUnits="userSpaceOnUse">
            <circle cx="17" cy="19" r="2" fill="#513933" />
            <circle cx="38" cy="26" r="2" fill="#fff1cb" />
            <path d="M21 33l7 1m19-22 9-1" stroke="#463b27" strokeWidth="2" />
          </pattern>
          <g id="wreck-weights">
            <ellipse rx="26" ry="17" fill="#4e544b" stroke="#e3d5a3" strokeWidth="2" />
            <ellipse rx="9" ry="6" fill="#b6a586" />
          </g>
        </defs>
        <path d="M0 60Q220 90 410 58T800 36V405H0" fill="#a5946f" />
        <path d="M0 184Q240 148 480 208T800 150V405H0" fill="#85644e" />
        <path d="M0 315Q370 229 800 293V405H0" fill="#604437" />
        <path d="M0 60Q220 90 410 58T800 36V405H0" fill="url(#wreck-silt)" opacity=".55" />
        <g opacity={layer === 0 ? 1 : 0.45}>
          <path
            d="M48 98Q130 115 240 102T399 127"
            fill="none"
            stroke="#fff3c5"
            strokeWidth="3"
            strokeDasharray="7 3"
          />
          <use href="#wreck-weights" x="168" y="110" />
          <use href="#wreck-weights" x="250" y="111" />
        </g>
        <g opacity={layer === 1 ? 1 : 0.45}>
          <use href="#wreck-weights" x="114" y="238" />
          <path
            d="M378 183l15 25 49-13 14-24M211 204l22-4 6 17"
            fill="#9dbfb6"
            stroke="#dadcc8"
            strokeWidth="4"
          />
        </g>
        <g opacity={layer === 2 ? 1 : 0.55}>
          <path
            d="M154 247Q181 360 298 370L470 371Q596 311 608 221"
            stroke="#dab385"
            strokeWidth="26"
            fill="#503b2d"
          />
          {[301, 428].map((x) => (
            <g key={x}>
              {[0, 1, 2, 3].map((n) => (
                <path
                  key={n}
                  transform={'translate(' + x + ' ' + (335 - n * 18) + ')'}
                  d="M-62-22Q-44 21 0 22T62-22Q0-14-62-22"
                  fill="#acd8d3"
                  stroke="#f2e9cb"
                  strokeWidth="3"
                />
              ))}
            </g>
          ))}
        </g>
        {['上部海泥', '受扰动处', '船舱'].map((name, i) => (
          <g key={name} transform={'translate(678 ' + (99 + i * 105) + ')'}>
            <rect
              x="-85"
              y="-30"
              width="170"
              height="60"
              rx="11"
              fill={layer === i ? '#f1d49b' : '#182e2e'}
            />
            <text
              y="10"
              textAnchor="middle"
              fill={layer === i ? '#182e2e' : '#f3ead8'}
              fontSize="28"
            >
              {name}
            </text>
          </g>
        ))}
      </svg>
      <div className="wreck-chart-steps">
        {['看上层', '看扰动', '看船舱'].map((name, i) => (
          <button key={name} aria-pressed={layer === i} onClick={() => select(i)}>
            {name}
          </button>
        ))}
      </div>
    </div>
  )
}

export const wreckStory: StoryRenderer = ({ scene, params, set, dark, expanded, go, inspect }) => {
  const hold = numberParam(params, 'hold', 3, 1, 15)
  const stern = sternSide(params.get('stern'))
  const photo = numberParam(params, 'photo', 0, 0, 1)
  const kiln = production.find((s) => s.key === params.get('kiln')) ?? production[0]
  const evidence = numberParam(params, 'clues', 0, 0, 2)
  const layer = numberParam(params, 'layer', 0, 0, 2)
  const stage =
    scene === 0 ? (
      <Vessel
        hold={hold}
        expanded={expanded}
        pick={(hold) => set({ hold })}
        stern={stern}
        selectSide={(stern) => set({ stern })}
      />
    ) : scene === 1 ? (
      <Photo
        key={photo}
        image={'world/' + (photo ? 'bowls' : 'nested-jar') + '.webp'}
        caption={photo ? '义窑青白釉划花碗' : '大罐套装小件的凝结物'}
        alt={photo ? '出水瓷碗在展柜中一排排陈列。' : '凝结物保留着罐子的轮廓，内侧可见多层小件。'}
        credit="广东海上丝绸之路博物馆藏 · 摄影 Yumeto · CC BY-SA 4.0"
        contain
      />
    ) : scene === 2 ? (
      <StoryMap
        expanded={expanded}
        dark={dark}
        bounds={[111.6, 21, 120.3, 30]}
        label="三处产区与一处沉船海域"
        stops={production.map((r) => ({
          ...r,
          selected: r === kiln,
          color: r.key === 'wreck' ? '#0f5f76' : '#97422a',
        }))}
        onPick={(kiln) => set({ kiln })}
        inspect={inspect}
        caption="产区以今地作示意。出水货物不能单独证明船的停靠顺序。"
      />
    ) : scene === 3 ? (
      <Dating evidence={evidence} select={(clues) => set({ clues })} />
    ) : (
      <Seabed layer={layer} select={(layer) => set({ layer })} />
    )
  const cues =
    scene === 0
      ? [3, 6, 7, 11].map((hold) => ({ hold, stern: null }))
      : scene === 1
        ? [{ photo: 0 }, { photo: 1 }]
        : scene === 2
          ? production.map((place) => ({ kiln: place.key }))
          : scene === 3
            ? [0, 1, 2].map((clues) => ({ clues }))
            : [0, 1, 2].map((layer) => ({ layer }))
  return {
    stage,
    cues,
    panel: (i) => {
      if (i === 0 && stern)
        return (
          <div className="story-module">
            <h3>两个艉尖舱怎样分左右？</h3>
            <p>
              文史广东介绍现存船体时，提到十三个船舱和两个并排的艉尖舱。面向船首，左手一侧叫左舷，右手一侧叫右舷。
            </p>
            <div className="choice-row">
              {(['port', 'starboard'] as const).map((side) => (
                <button
                  key={side}
                  aria-pressed={stern === side}
                  onClick={() => set({ stern: side })}
                >
                  {sternNames[side]}
                </button>
              ))}
            </div>
            <p className="story-note" aria-live="polite">
              <strong>{sternNames[stern]}</strong>
              <br />
              考古队按横隔板给船舱编号。仅凭左右位置，不能把这两个小舱分别认作第十四、十五舱。图中货物留白。
            </p>
            <button className="story-primary" onClick={() => set({ stern: null })}>
              回到{holdName(hold)}查船货
            </button>
          </div>
        )
      if (i === 0)
        return (
          <div className="story-module">
            <label>
              选择船舱
              <select
                value={hold}
                aria-label="选择船舱"
                onChange={(e) => set({ hold: e.target.value })}
              >
                {Array.from({ length: 15 }, (_, i) => (
                  <option key={i} value={i + 1}>
                    {holdName(i + 1)} · {describeHold(i + 1)[0]}
                  </option>
                ))}
              </select>
            </label>
            <p aria-live="polite" className="story-note">
              <strong>
                {holdName(hold)} · {describeHold(hold)[0]}
              </strong>
              <br />
              {describeHold(hold)[1]}
            </p>
            <small>
              舱号见发掘照片上标出的 C1 至 C15。货物依林唐欧所记的相对位置简绘，舱宽和件数为示意。
            </small>
            <div className="choice-row">
              {[3, 6, 11].map((n) => (
                <button key={n} aria-pressed={n === hold} onClick={() => set({ hold: n })}>
                  第{n}舱
                </button>
              ))}
            </div>
            <button className="story-primary" onClick={() => go(1)}>
              放大看出水文物
            </button>
          </div>
        )
      if (i === 1)
        return (
          <div className="story-module">
            <div className="choice-row">
              {['套装凝结物', '义窑瓷碗'].map((label, i) => (
                <button key={label} aria-pressed={photo === i} onClick={() => set({ photo: i })}>
                  {label}
                </button>
              ))}
            </div>
            <p>
              {photo
                ? '这里的碗已被取出陈列。展柜里的排列供今天的观众观看，不能当成原始装载图。'
                : '用画面上的加号放大。顺着褐色罐壁往里看，能分出几层弧形的器口？'}
            </p>
            <small>实物照片均未标出舱号，不与图中某一舱对应。</small>
          </div>
        )
      if (i === 2)
        return (
          <div className="story-module">
            <div className="choice-row">
              {production.map((p) => (
                <button key={p.key} aria-pressed={kiln === p} onClick={() => set({ kiln: p.key })}>
                  {p.name}
                </button>
              ))}
            </div>
            <p aria-live="polite" className="story-note">
              {kiln.text}
            </p>
            <small>年度修复批次只覆盖部分器物，不能据此推算整船占比。</small>
          </div>
        )
      if (i === 3)
        return (
          <div className="story-module">
            <div className="choice-row">
              {['看罐款', '加上铜钱', '再看瓷碗'].map((label, i) => (
                <button key={label} aria-pressed={evidence === i} onClick={() => set({ clues: i })}>
                  {label}
                </button>
              ))}
            </div>
            <p>{shipwreckDatingClues[evidence].observation}</p>
            {evidence === 2 && <p className="story-note">{shipwreckDatingFinding}</p>}
            <a href={siteBase + topicExperiments.shipwreck.path}>自己给这条船断代</a>
          </div>
        )
      return (
        <div className="story-module">
          <h3>{layers[layer][0]}</h3>
          <p className="story-note">{layers[layer][1]}</p>
          <small>
            剖面展示三种观察位置。实际发掘按堆积划层，层数和厚度请参见资料中的发掘研究。
          </small>
        </div>
      )
    },
    credits: (
      <>
        <MapCredit />
        <p>
          船舱图按所引文献的相对位置绘制，图标数量与实物数量无关。地层示意用于比较出土环境。实物照片由
          Yumeto 拍摄，采用 CC BY-SA 4.0 许可。
        </p>
        <a href={siteBase + 'images/topic-films/world/sources.html#nanhai-shipwreck'}>
          两张实物照片的原图、署名与授权
        </a>
      </>
    ),
  }
}
