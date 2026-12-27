import { LedgerLog } from './LedgerLog'
import { numberParam, type StoryControls } from './StoryReader'
import { Choices, Scale } from './StoryFields'
import { springCost, threeHarvests, type Family } from './farm-ledger'
import { harvestChapters } from './harvest-chapters'

export const clearFarm = {
  cash: null,
  loan: null,
  harvest: null,
  food: null,
  market: null,
  debate: null,
  defer: null,
  farmYear: null,
  harvest2: null,
  harvest3: null,
  market2: null,
  market3: null,
}
export const poorHarvest = { ...clearFarm, debate: 2, defer: 1, harvest: 75, market: 20 }

export function readHarvests(family: Family, params: URLSearchParams) {
  const year = numberParam(params, 'farmYear', 1, 1, 3)
  const defer = numberParam(params, 'defer', 1, 0, 1)
  const crop = (i: number) => ({
    harvest: numberParam(params, 'harvest' + i, 100, 0, 200),
    market: numberParam(params, 'market' + i, 40, 1, 100),
  })
  const second = crop(2),
    third = crop(3)
  const now = threeHarvests(family, second, third, false)
  const later = threeHarvests(family, second, third, true)
  const rows = defer ? later : now
  const active = rows[year - 1]
  const mostGrain = Math.max(...[...now, ...later].map(({ balance }) => balance.available))
  return { family, now, later, rows, year, defer, active, mostGrain }
}

type FarmReport = ReturnType<typeof readHarvests>

function shortfalls(rows: FarmReport['rows']) {
  return rows
    .map(({ year, balance: { shortage, hunger } }) => {
      const missing = [
        shortage && '春耕钱缺 ' + shortage + ' 文',
        hunger && '自用粮缺 ' + hunger + ' 斗',
      ].filter(Boolean)
      return missing.length ? '第' + year + '年' + missing.join('，') : ''
    })
    .filter(Boolean)
    .join('，')
}

function CompareTerms({ now, later, family }: FarmReport) {
  const initial = now[0].balance
  const extraDebt = later[0].balance.debt - initial.debt
  const end = now[2].balance,
    delayed = later[2].balance
  const onTime = shortfalls(now)
  const deferred = shortfalls(later)
  const enough = '三年的春耕钱和自用粮都够'
  return (
    <p className="story-note" role="status">
      {!family.loan ? (
        '这户人家没借钱。可在下方的“三年共用的条件”里调高借款，再比较展期的影响。'
      ) : (
        <>
          {initial.sell ? (
            <>
              展期让头一年少卖 <strong>{initial.sell} 斗</strong>粮，带到次年的欠款多{' '}
              <strong>{extraDebt} 文</strong>。
            </>
          ) : initial.fromCash ? (
            <>头一年不用卖粮。展期可把原先要还的 {initial.fromCash} 文现钱留到开春。</>
          ) : (
            <>头一年没有余钱，也没有余粮可卖。两种办法都把 {initial.debt} 文留到次年。</>
          )}
          到第三年秋后，
          {end.debt !== delayed.debt ? (
            <>
              展期比按期还款{end.debt > delayed.debt ? '少欠' : '多欠'}{' '}
              <strong>{Math.abs(end.debt - delayed.debt)} 文</strong>。
            </>
          ) : end.debt ? (
            <>两种办法都还欠 {end.debt} 文。</>
          ) : (
            <>
              两种办法都还清了。
              {end.stored !== delayed.stored
                ? '按期还款余粮 ' + end.stored + ' 斗，展期余粮 ' + delayed.stored + ' 斗。'
                : ''}
            </>
          )}
        </>
      )}
      {onTime !== deferred ? (
        <>
          <br />
          按期还款，{onTime || enough}。
          <br />
          展期后，{deferred || enough}。
        </>
      ) : onTime ? (
        <>
          <br />
          {family.loan ? '两种还法的缺口相同。' : ''}
          {onTime}。
        </>
      ) : null}
    </p>
  )
}

export function HarvestYears({ report, set }: { report: FarmReport; set: StoryControls['set'] }) {
  const { active, year, defer, family, rows } = report
  const { input, opening, balance: b } = active
  const suffix = year === 1 ? '' : String(year)
  return (
    <>
      <p>
        <a href={harvestChapters.sources[0].href} target="_blank" rel="noreferrer">
          《宋史·食货志》
        </a>
        记有灾伤展期的办法。假设第一年受灾，可以把本息留到次年秋收后再交。每年春耕花 {springCost}{' '}
        文，借 {family.loan} 文。只给新借款计两成利息。
      </p>
      <Choices
        label="第一年秋后还不还？"
        items={['按期还款', '展期到次秋']}
        value={defer}
        change={(defer) => set({ defer })}
      />
      <CompareTerms {...report} />
      <div className="choice-row">
        <button
          onClick={() => set({ farmYear: 2, market2: rows[1].input.market === 10 ? 40 : 10 })}
        >
          {rows[1].input.market === 10 ? '再试次年每斗 40 文' : '如果次年每斗只卖 10 文？'}
        </button>
      </div>
      <small>
        点选年份可改收成和粮价，按播放键逐年看。粮食记斗，余钱和欠款记文。余钱、余粮和欠款都带到下一年。
      </small>
      <LedgerLog
        label="三年秋账"
        headings={['年份', '新收', '卖出', '余粮', '余钱', '欠款']}
        rows={rows.map(({ year, input, balance }) => ({
          period: '第' + year + '年',
          description: `第${year}年，新收${input.harvest}斗，卖出${balance.sell}斗，余粮${balance.stored}斗，余钱${balance.saved}文，欠款${balance.debt}文`,
          amounts: [input.harvest, balance.sell, balance.stored, balance.saved, balance.debt],
        }))}
        selected={year}
        change={(farmYear) => set({ farmYear })}
      />
      <Scale
        label={'第' + year + '年新收'}
        unit="斗"
        min={0}
        max={200}
        value={input.harvest}
        change={(harvest) => set({ ['harvest' + suffix]: harvest })}
      />
      <Scale
        label={'第' + year + '年每斗粮价'}
        unit="文"
        min={1}
        max={100}
        value={input.market}
        change={(market) => set({ ['market' + suffix]: market })}
      />
      <p className="story-note">
        <strong>
          第{year}年 · {b.deferred ? '展期' : b.due ? '还款' : '收支'}
        </strong>
        <br />
        开春有 {input.cash} 文，借 {input.loan} 文。
        {b.shortage ? '春耕还差 ' + b.shortage + ' 文。' : '付过春耕钱，剩 ' + b.left + ' 文。'}
        到秋天，{opening.stored ? '连同上年余粮 ' + opening.stored + ' 斗，' : ''}共有 {b.available}{' '}
        斗粮。
        {b.hunger ? '全留下还缺 ' + b.hunger + ' 斗。' : '留足 ' + b.reserved + ' 斗自用。'}
        <br />
        {b.deferred ? (
          '本息 ' + b.deferred + ' 文转入明年，今年不必卖粮还债。'
        ) : !b.due ? (
          '没有到期的借款。'
        ) : (
          <>
            新借本息 {input.loan + b.interest} 文，旧欠 {opening.debt} 文，应还 {b.due} 文。
            动用现钱 {b.fromCash} 文，卖粮得到 {b.revenue} 文。
            {b.debt ? '还欠 ' + b.debt + ' 文。' : '还清后剩 ' + b.saved + ' 文。'}
          </>
        )}
      </p>
      <details>
        <summary>调整三年共用的条件</summary>
        <Scale
          label="第一年手头现钱"
          min={0}
          max={1500}
          step={100}
          unit="文"
          value={family.cash}
          change={(cash) => set({ cash })}
        />
        <Scale
          label="每春借入青苗钱"
          min={0}
          max={2000}
          step={100}
          unit="文"
          value={family.loan}
          change={(loan) => set({ loan })}
        />
        <Scale
          label="每年口粮和种粮"
          min={0}
          max={120}
          unit="斗"
          value={family.food}
          change={(food) => set({ food })}
        />
      </details>
      <details>
        <summary>灾年一定能等到明年再还吗？</summary>
        <p>
          熙宁二年的条议写着“如遇灾伤，许展至次料丰熟日纳”。夏秋分期还纳的制度下，不能把“次料”一概当成第二年秋天。
        </p>
        <p>
          为了比较粮价，这里假定第一年可展期，一年只算一季。往后每春仍能借同样的钱，旧款不再计息。春天只花现钱，粮食存到秋后一起算，暂不计损耗。先留够自用的粮，再拿余钱和整斗粮还款。
        </p>
        <p>
          春耕钱和自用粮若有不足，缺口在当年列出，不另借钱，也不改变下一年的收成。若上一年没还清，次年会一并催收。
        </p>
      </details>
      <div className="choice-row">
        <button type="button" onClick={() => set(poorHarvest)}>
          换用样例 · 头年收 75 斗，每斗 20 文
        </button>
      </div>
    </>
  )
}
