import { siteBase } from '../lib/article-url'
import { Choices, Scale, SourceCredit } from './StoryFields'
import { numberParam, type StoryRenderer } from './StoryReader'
import { ledger, springCost, type Family } from './farm-ledger'
import { clearFarm, HarvestYears, poorHarvest, readHarvests } from './HarvestYears'
import './harvest.css'

const labels = ['不借', '缺多少借多少', '再多领五百文']
const debates = [
  '给散之议中，农户可以自愿请领，借来的钱能用在春天，等收获后再还。若春天的缺口没有别的来路，少借也有代价。',
  '韩琦等人担心州县为多放钱而强迫民户请领。把多领的钱原样留到秋天，本金还在，利息却也跟着多了。',
]

function Measure({
  family,
  scene,
  years,
}: {
  family: Family
  scene: number
  years?: ReturnType<typeof readHarvests>
}) {
  const { cash, loan } = family
  const {
    reserved,
    sell,
    shortage,
    left,
    interest,
    due,
    debt,
    saved,
    hunger,
    deferred,
    available: harvest,
  } = years?.active.balance ?? ledger(family)
  const grain = scene > 1
  const amount = scene === 0 ? cash : scene === 1 ? due : harvest
  const groups =
    scene === 0
      ? [Math.min(cash, springCost), Math.max(0, cash - springCost), Math.max(0, springCost - cash)]
      : scene === 1
        ? [loan, interest, 0]
        : [reserved, scene === 2 ? 0 : sell, harvest - reserved - (scene === 2 ? 0 : sell)]
  const unit = grain ? 1 : scene === 0 ? 10 : 20
  const names =
    scene === 0
      ? ['可用', '有余', '缺口']
      : scene === 1
        ? ['本金', '利息']
        : scene === 2
          ? ['留粮', '', '可卖']
          : ['留粮', '卖出', '余粮']
  const desc =
    scene === 0
      ? cash < springCost
        ? '还差 ' + (springCost - cash) + ' 文'
        : '够付春耕开销'
      : scene === 1
        ? shortage
          ? '春天还缺 ' + shortage + ' 文'
          : '春天余下 ' + left + ' 文'
        : scene === 2
          ? hunger
            ? '留粮还差 ' + hunger + ' 斗'
            : '可卖 ' + (harvest - reserved) + ' 斗'
          : deferred
            ? '展期 ' + deferred + ' 文'
            : debt
              ? '还欠 ' + debt + ' 文'
              : (loan ? '还清后余 ' : '秋后余 ') + saved + ' 文'
  // The yearly comparison uses one scale for all three harvests and both repayment dates.
  const maxGrain = years && years.mostGrain > 200 ? (years.mostGrain > 400 ? 600 : 400) : 200
  const total = grain ? maxGrain : scene === 0 ? 150 : 120
  const columns = total === 600 ? 40 : total === 400 ? 30 : 20
  const label = years
    ? '第' + years.year + '年 · 秋粮合计'
    : scene === 0
      ? '家中现钱'
      : scene === 1
        ? '秋后应还'
        : '秋后收粮'
  return (
    <div
      className="harvest-plate"
      data-kind={grain ? 'rice' : 'cash'}
      style={{
        backgroundImage:
          'url("' +
          siteBase +
          'images/topic-films/world/' +
          (grain ? 'rice-harvest' : 'bronze-cash') +
          '.webp")',
      }}
    >
      <div className="harvest-measure">
        <div>
          <span>{label}</span>
          <b>
            {amount} {grain ? '斗' : '文'}
          </b>
        </div>
        <svg
          viewBox={'0 0 ' + columns * 25 + ' ' + Math.ceil(total / columns) * 23}
          role="img"
          aria-label={names
            .map((n, i) => (n ? n + groups[i] + (grain ? '斗' : '文') : ''))
            .filter(Boolean)
            .join('，')}
        >
          {Array.from({ length: total }, (_, i) => {
            const kind =
              i * unit < groups[0]
                ? 0
                : i * unit < groups[0] + groups[1]
                  ? 1
                  : i * unit < groups[0] + groups[1] + groups[2]
                    ? 2
                    : 3
            const x = 12 + 25 * (i % columns),
              y = 11 + 23 * Math.floor(i / columns)
            return grain ? (
              <ellipse
                key={i}
                data-tone={kind}
                cx={x}
                cy={y}
                rx="6.5"
                ry="10"
                transform={'rotate(38 ' + x + ' ' + y + ')'}
              />
            ) : (
              <path
                key={i}
                data-tone={kind}
                fillRule="evenodd"
                d={
                  'M' +
                  (x - 10) +
                  ' ' +
                  y +
                  'a10 10 0 1 0 20 0a10 10 0 1 0 -20 0 M' +
                  (x - 3) +
                  ' ' +
                  (y - 3) +
                  'h6v6h-6z'
                }
              />
            )
          })}
        </svg>
        <div className="harvest-key">
          {names.map(
            (name, j) =>
              name && (
                <span key={name}>
                  <i data-tone={j} />
                  {name} {groups[j]}
                </span>
              ),
          )}
        </div>
        <div className="harvest-outcome">
          <b>{desc}</b>
          <span>{grain ? '一粒一斗' : '一枚 ' + unit + ' 文'}</span>
        </div>
      </div>
    </div>
  )
}

function outcome(result: ReturnType<typeof ledger>) {
  return [
    result.shortage ? '春缺 ' + result.shortage + ' 文' : '春钱够用',
    result.hunger ? '缺粮 ' + result.hunger + ' 斗' : '',
    result.debt ? '秋欠 ' + result.debt + ' 文' : '秋余 ' + result.saved + ' 文',
  ]
    .filter(Boolean)
    .join('，')
}

export const harvestStory: StoryRenderer = ({ scene, params, set, go }) => {
  const amount = (key: string, value: number, max: number) => {
    const n = numberParam(params, key, value, 0, max)
    return n % 100 === 0 ? n : value
  }
  const cash = amount('cash', 0, 1500)
  const loan = amount('loan', 1000, 2000)
  const harvest = numberParam(params, 'harvest', 100, 0, 200)
  const food = numberParam(params, 'food', 60, 0, 120)
  const market = numberParam(params, 'market', 40, 1, 100)
  const debate = numberParam(params, 'debate', 0, 0, 2)
  const family = { cash, loan, harvest, food, market }
  const result = ledger(family)
  const years = scene === 4 && debate === 2 ? readHarvests(family, params) : undefined
  const {
    gap,
    left,
    due,
    interest,
    shortage,
    hunger,
    surplus,
    fromCash,
    sell,
    revenue,
    breakEven,
  } = result
  const money = (
    <Scale
      label="手头现钱"
      min={0}
      max={1500}
      step={100}
      unit="文"
      value={cash}
      change={(cash) => set({ cash })}
    />
  )
  const warning = shortage ? (
    <p>
      春天还有 {shortage} 文没着落。为了看清差别，暂按同样的收成往下算，没把缺款当作另一笔借贷。
    </p>
  ) : null
  const compare = [0, gap, gap + 500]
  return {
    stage: <Measure family={family} scene={scene} years={years} />,
    panel: (i) =>
      i !== scene ? null : (
        <div className="story-module">
          {i === 0 ? (
            <>
              {money}
              <p className="story-note">
                春耕开销定为 {springCost} 文。{gap ? '还缺 ' + gap + ' 文。' : '不借钱也足够。'}
              </p>
              <button className="story-primary" onClick={() => go(1, { loan: gap })}>
                {gap ? '借 ' + gap + ' 文补足' : '试试不借钱'}
              </button>
              <div className="choice-row">
                <button onClick={() => go(4, poorHarvest)}>试算灾年展期 · 连算三年</button>
              </div>
              <small>图中铜钱作计数用。底图的崇宁通宝铸于熙宁新法之后。</small>
            </>
          ) : i === 1 ? (
            <>
              <Scale
                label="借入青苗钱"
                min={0}
                max={2000}
                step={100}
                unit="文"
                value={loan}
                change={(loan) => set({ loan })}
              />
              <div className="choice-row">
                <button onClick={() => set({ loan: gap })}>只补缺口</button>
                <button onClick={() => set({ loan: gap + 500 })}>再多领五百文</button>
              </div>
              <p>
                原有 {cash} 文，借 {loan} 文。付过春耕钱，余下 {left} 文留到秋天。
              </p>
              <p className="story-note">
                本金 {loan} 文，加一笔利息 {interest} 文，到期还 <strong>{due} 文</strong>。
              </p>
              {warning}
              <details>
                <summary>调整春耕之前的积蓄</summary>
                {money}
              </details>
            </>
          ) : i === 2 ? (
            <>
              <Scale
                label="秋后实得"
                unit="斗"
                min={0}
                max={200}
                value={harvest}
                change={(harvest) => set({ harvest })}
              />
              <Scale
                label="口粮和种粮"
                unit="斗"
                min={0}
                max={120}
                value={food}
                change={(food) => set({ food })}
              />
              <p className="story-note">
                {hunger
                  ? '今年的粮全留下，仍比所需少 ' + hunger + ' 斗。'
                  : '留够自用的粮，还有 ' + surplus + ' 斗可以上市。'}
              </p>
              <small>收成按扣除其他支出后实得的粮来算。春天留下的钱单独记账。</small>
            </>
          ) : i === 3 ? (
            <>
              <Scale
                label="每斗粮价"
                unit="文"
                min={1}
                max={100}
                value={market}
                change={(market) => set({ market })}
              />
              <div className="choice-row">
                {[20, 40].map((price) => (
                  <button
                    key={price}
                    aria-pressed={market === price}
                    onClick={() => set({ market: price })}
                  >
                    每斗{price}文
                  </button>
                ))}
              </div>
              <p>
                本息 {due} 文，先拿余钱还 {fromCash} 文。
                {sell ? '再卖 ' + sell + ' 斗粮，得 ' + revenue + ' 文。' : '没有卖粮。'}
              </p>
              <p className="story-note" role="status">
                {outcome(result)}。
              </p>
              <p>
                {breakEven === null
                  ? '没有余粮可卖，涨价也还不清。'
                  : breakEven === 0
                    ? '留存的钱够还本息，粮价在这笔账里无关紧要。'
                    : '每斗至少卖 ' + breakEven + ' 文，才能在留足口粮和种粮的前提下还清。'}
              </p>
              <small>只卖整斗，多出来的零钱也归这户人家。</small>
              {warning}
              <button className="story-primary" onClick={() => go(2)}>
                回去调收成
              </button>
            </>
          ) : (
            <>
              <Choices
                label="回到熙宁年间的争论"
                items={['自愿请领', '强迫多领', '灾年展期']}
                value={debate}
                change={(debate) => set({ debate })}
              />

              {years ? (
                <HarvestYears report={years} set={set} />
              ) : (
                <>
                  <p>{debates[debate]}</p>
                  <h3>
                    收粮 {harvest} 斗 · 每斗 {market} 文
                  </h3>
                  <p>点一行换个借法。图上会跟着重算。</p>
                  <div className="story-rows">
                    {compare.map((n, k) => {
                      const report = ledger({ ...family, loan: n })
                      if (k === 1 && n === 0) return null
                      return (
                        <button key={n} aria-pressed={loan === n} onClick={() => set({ loan: n })}>
                          <span>
                            {labels[k]} · {n} 文
                            <small>
                              利息 {report.interest} 文，卖粮 {report.sell} 斗
                            </small>
                          </span>
                          <b>{outcome(report)}</b>
                        </button>
                      )
                    })}
                  </div>
                  <p className="story-note">
                    借 {loan} 文，{outcome(result)}。
                  </p>
                  {warning}
                </>
              )}
              <button className="story-primary" onClick={() => go(0, clearFarm)}>
                重算一季
              </button>
            </>
          )}
        </div>
      ),
    credits: (
      <SourceCredit path="world/sources.html#tax-money-markets">
        底图为大都会艺术博物馆藏崇宁通宝与《耕织图》局部，CC0。钱币和谷粒按推演数值绘制。
      </SourceCredit>
    ),
    cues: years
      ? years.rows.map(({ year }) => ({ farmYear: year }))
      : scene === 4
        ? [{ debate: 0 }, { debate: 1 }, { debate: 2 }]
        : [],
  }
}
