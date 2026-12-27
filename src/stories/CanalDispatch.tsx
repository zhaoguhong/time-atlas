import { useRef } from 'react'
import { ArrowDown, ArrowUp, RotateCcw } from 'lucide-react'
import { extraCapacity, monthlyCargo } from './grain'
import { LedgerLog } from './LedgerLog'
import { Choices, Scale } from './StoryFields'
import { conditions, type Account } from './CanalLedger'
import { type StoryControls } from './StoryReader'
import { StoryRange } from './StoryRange'

const reset = {
  need: null,
  sea: null,
  closure: null,
  transfer: null,
  span: null,
  months: null,
  month: null,
  reserve: null,
  relief: null,
}
export const interruption = { ...reset, closure: 2, transfer: 12, months: 3, month: 3 }

interface DispatchProps {
  account: Account
  lesson: string
  set: StoryControls['set']
}

function LastLeg({ account, lesson }: Pick<DispatchProps, 'account' | 'lesson'>) {
  const { entry, halfYear } = account
  return (
    <a className="canal-last-leg" href={lesson}>
      {halfYear ? '第' + entry.month + '个月' : '本月'} ·{' '}
      {entry.port ? '通州积粮 ' + entry.port + ' 万石' : '进京 ' + entry.delivered + ' 万石'}
      <span>看通州到京城的最后一程 →</span>
    </a>
  )
}

function MonthlyLog({ account, set, lesson }: DispatchProps) {
  const { months, closure, entries, entry, required, deficit, firstShort, reserve } = account
  const last = entries[entries.length - 1]
  return (
    <>
      <p className="story-note" role="status">
        {firstShort ? (
          <>
            第 <strong>{firstShort} 个月</strong>首次缺粮，半年累计缺{' '}
            <strong>{deficit} 万石</strong>。
          </>
        ) : (
          '六个月的粮都够了。'
        )}
        第六个月末京仓余 {last.reserve} 万石。
        {firstShort && last.reserve ? '后到的粮补不回早先的缺口。' : ''}
      </p>
      <small>
        点一行看当月，或按播放键逐月看。单位为万石。“进京”记当月实运量，南方、通州和京仓各记月末存粮。
        {closure ? '虚线以下恢复通航。' : ''}
      </small>
      <LedgerLog
        label="逐月粮账，单位万石"
        headings={['月份', '南方', '通州', '进京', '京仓', '缺口']}
        rows={entries.map(
          ({ month, condition, held, port, delivered, reserve, short, reopened }) => ({
            period: '第' + month + '月',
            description: `第${month}个月，${reopened ? '恢复通航' : conditions[condition]}，南方未运${held}万石，通州积压${port}万石，进京${delivered}万石，京仓余粮${reserve}万石，本月缺口${short}万石`,
            amounts: [held, port, delivered, reserve, short],
            divider: reopened && month === months + 1,
          }),
        )}
        selected={entry.month}
        change={(month) => set({ month })}
      />
      <p className="story-note">
        <strong>{account.label}</strong>
        <br />
        月初京仓有 {entry.opening} 万石，当月运进 {entry.delivered} 万石，需用 {account.demand}{' '}
        万石。
        {entry.draw ? '从京仓取出 ' + entry.draw + ' 万石，' : ''}
        {entry.short
          ? '还差 ' + entry.short + ' 万石。'
          : entry.extra
            ? '多出 ' + entry.extra + ' 万石入仓。'
            : '刚好够用。'}
        {entry.port ? '通州还压着 ' + entry.port + ' 万石，最后一段已经运满。' : ''}
      </p>
      <LastLeg account={account} lesson={lesson} />
      <Scale
        label="京仓起初存粮"
        unit="万石"
        min={0}
        max={84}
        value={reserve}
        change={(reserve) => set({ reserve })}
      />
      <div className="choice-row">
        {required ? (
          <button aria-pressed={reserve === required} onClick={() => set({ reserve: required })}>
            按最低需要备粮 {required} 万石
          </button>
        ) : (
          <small>按这套运法，即使起初京仓没有存粮，半年内也够用。</small>
        )}
      </div>
    </>
  )
}

function jumpTo(heading: HTMLElement | null) {
  heading?.focus({ preventScroll: true })
  heading?.scrollIntoView({ block: 'start' })
}

export function Dispatch({ account, set, lesson }: DispatchProps) {
  const logTitle = useRef<HTMLHeadingElement>(null)
  const planTitle = useRef<HTMLHeadingElement>(null)
  const { demand, quota, closure, transfer, entry, halfYear, months, month, relief, entries } =
    account
  const end = entries[entries.length - 1]
  const { short, delivered, port, held, extra } = entry
  return (
    <div className="story-module canal-dispatch">
      <div className="choice-row" role="group" aria-label="推演时长">
        <button aria-pressed={!halfYear} onClick={() => set({ span: 1 })}>
          单月试算
        </button>
        <button aria-pressed={halfYear} onClick={() => set({ span: 6, months, month })}>
          连算半年
        </button>
      </div>
      {halfYear ? (
        <>
          <div className="dispatch-heading">
            <h3 tabIndex={-1} ref={logTitle}>
              京仓能撑几个月？
            </h3>
            <button onClick={() => jumpTo(planTitle.current)}>
              调整运力 <ArrowDown />
            </button>
          </div>
          <MonthlyLog account={account} set={set} lesson={lesson} />
        </>
      ) : null}
      <h3 tabIndex={-1} ref={planTitle}>
        每月有十二万石可调配
      </h3>
      <label>
        京城需求 <b>{demand} 万石</b>
        <StoryRange
          min={4}
          max={14}
          aria-label="京城月需求"
          value={demand}
          onChange={(e) => set({ need: e.currentTarget.value })}
        />
      </label>
      <label>
        分给海运{' '}
        <b>
          {quota} 万石 · 运河 {monthlyCargo - quota} 万石
        </b>
        <StoryRange
          max={monthlyCargo}
          aria-label="海运配额"
          value={quota}
          onChange={(e) => set({ sea: e.currentTarget.value })}
        />
      </label>
      <label>
        通州进京上限 <b>{transfer} 万石</b>
        <StoryRange
          min={2}
          max={monthlyCargo}
          aria-label="通州进京上限"
          value={transfer}
          onChange={(e) => set({ transfer: e.currentTarget.value })}
        />
      </label>
      <Choices
        label={halfYear ? '起初的航况' : '本月航况'}
        items={conditions}
        value={closure}
        change={(closure) => set({ closure, ...(halfYear ? { month: months } : {}) })}
      />
      {halfYear ? (
        <>
          {closure ? (
            <>
              <div className="dispatch-duration">
                <Choices
                  label={conditions[closure] + '持续多久？'}
                  items={['一个月', '两个月', '三个月']}
                  value={months - 1}
                  change={(i) => set({ months: i + 1, month: i + 1 })}
                />
              </div>
              <Choices
                label={'第 ' + (months + 1) + ' 个月恢复通航，怎样运积粮？'}
                items={['照常运', '给运河加船', '增派进京车', '两处都加']}
                value={relief}
                change={(relief) => set({ relief, month: months + 1 })}
              />
              <small>
                加船让运河每月最多再运 {extraCapacity} 万石积粮。加车让通州每月可多送{' '}
                {extraCapacity} 万石进京。
              </small>
            </>
          ) : null}
          <p className="story-note">
            半年过后，南方还存 {end.held} 万石，通州还存 {end.port} 万石。
            {end.port ? '粮到了通州，进京运力却跟不上。' : ''}
            {account.firstShort
              ? '最早在第 ' + account.firstShort + ' 个月缺粮。'
              : '京城六个月都够用。'}
          </p>
        </>
      ) : (
        <p className="story-note" aria-live="polite">
          本月进京 <strong>{delivered} 万石</strong>，
          {short ? '还缺 ' + short + ' 万石' : extra ? '多出 ' + extra + ' 万石' : '正好够用'}。
          {port ? '通州还压着 ' + port + ' 万石，先增加进京运力。' : ''}
          {held ? '南方有 ' + held + ' 万石没能启运，可以把船调到另一条路。' : ''}
          {demand > monthlyCargo ? '单靠这批粮，即使全送到也不够。' : ''}
        </p>
      )}
      {!halfYear && <LastLeg account={account} lesson={lesson} />}
      <details>
        <summary>这些数字怎样算？</summary>
        <p>
          假设每月南方新收十二万石，正好装满两路的常备船。运河枯水时最多运四万石，停航一路当月运量归零。两路都按当月到通州算，进京还要看最后一段的运力。
        </p>
        {halfYear ? (
          <p>
            每月按同一配额分船。未运的粮留在南方，通州没转走的下月接着运。新到京的粮不够用才开仓，多出来的存进京仓。起初只有京仓可以预存粮。把各月的累计需求减去累计进京数，最大的缺口就是京仓起初至少要存的粮。
          </p>
        ) : null}
        <p>运力、存粮和需求都是比较用的假设，未计损耗、航程时差和调船费用。</p>
      </details>
      <div className="choice-row">
        {halfYear ? (
          <button onClick={() => jumpTo(logTitle.current)}>
            <ArrowUp />
            回看逐月粮账
          </button>
        ) : null}
        <button onClick={() => set(reset)}>
          <RotateCcw />
          恢复初始条件
        </button>
      </div>
    </div>
  )
}
