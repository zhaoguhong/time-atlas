import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowRight, Check, Copy, Flag, Share2 } from 'lucide-react'
import { storyUrl } from '../data/topic-stories'
import { campSnapshot, tons } from '../lib/expedition'
import { challengeHash, targetDay, type Attempt, type Challenge } from '../lib/expedition-challenge'
import { coveredMarch } from '../lib/story-position'
import type { StoryControls } from './StoryReader'
import './expedition-challenge.css'

export const stopChallenge = { challenge: null, crew: null, replay: null }

export function ChallengeEntry({ controls }: { controls: StoryControls }) {
  return (
    <button
      className="march-launch"
      onClick={() => controls.go(4, { challenge: 'return', crew: null, replay: null })}
    >
      <Flag aria-hidden="true" />
      挑战百日撤军
    </button>
  )
}

function ShareChallenge({ link, answer }: { link: string; answer?: Attempt }) {
  const field = useRef<HTMLInputElement>(null)
  const [state, setState] = useState<'ready' | 'copied' | 'manual'>('ready')
  async function copy() {
    try {
      await navigator.clipboard.writeText(link)
      setState('copied')
    } catch {
      field.current?.focus()
      field.current?.select()
      setState('manual')
    }
  }
  return (
    <>
      <p>
        {answer
          ? `运夫共 ${people(answer)}。打开链接，就能看到这次推演的结果和地图上的这一天。`
          : '十万士卒，驻守五丈原一百天，还能全军回到汉中吗？链接里只留题目，朋友可以自己选一次。'}
      </p>
      <input
        readOnly
        value={link}
        aria-label="分享链接"
        ref={field}
        onFocus={(e) => e.target.select()}
      />
      <button className="story-primary" onClick={copy}>
        <Copy aria-hidden="true" />
        {state === 'copied' ? '已复制' : '复制链接'}
      </button>
      <p role="status">
        {state === 'manual'
          ? '请长按上方链接或使用快捷键复制。'
          : state === 'copied'
            ? '链接已复制。'
            : ''}
      </p>
    </>
  )
}

function people({ m }: Attempt) {
  return m.teams.toLocaleString('zh-CN') + ' 人'
}

const hundredthDay = {
  march: '未抵达',
  camp: '未满百日',
  convoy: '人未齐',
  shortage: '粮不够',
  success: '能返回',
}

export function trialResult({ m, gap, trip }: Attempt) {
  if (gap) return '到' + gap.to + '差 ' + tons(gap.shortfall) + ' 吨'
  if (m.hold < targetDay) return '只能驻营 ' + m.hold + ' 天'
  if (!trip) return '第 ' + targetDay + ' 天运队未归'
  if (trip.shortfall) return '到' + trip.legs.at(-1)!.to + '差 ' + tons(trip.shortfall) + ' 吨'
  return '返回汉中，余 ' + tons(trip.stock) + ' 吨'
}

function Explanation({ attempt }: { attempt: Attempt }) {
  const { m, gap, trip } = attempt
  if (gap)
    return (
      <p>
        去程在江口装满粮，等路修好就吃掉了 {tons(m.stopped * m.daily)} 吨。第 {m.days} 天结束时，离
        {gap.to}仓还有约 {Math.ceil(gap.km - m.distance)} 公里。手里有 {tons(m.remaining)}{' '}
        吨，明早得发 {tons(m.daily)} 吨，仓里的粮接不上。
      </p>
    )
  if (m.hold < targetDay)
    return (
      <p>
        运夫每 {m.cycle} 天最多运回 {tons(m.convoy)} 吨，营里同期要吃 {tons(m.cycle * m.daily)} 吨。
        第 {m.hold} 天傍晚，营中只剩 {tons(m.leftCamp)} 吨，明早得发 {tons(m.daily)}{' '}
        吨。下一批粮要到明晚才能入营。
      </p>
    )
  if (!trip)
    return (
      <p>
        第 {targetDay - 1} 天交粮后，北口还存 {tons(campSnapshot(m, targetDay - 1).unreceived)} 吨。
        若能就此停运，全军能按时启程，沿途补粮回到汉中。按题意，第 {targetDay}{' '}
        天运夫还得去北口，等第 {targetDay + 2} 天收队就晚了。
      </p>
    )
  const [first, last] = trip.legs
  if (trip.shortfall)
    return (
      <p>
        江口仓还存着 <b>{tons(m.leftMiddle)} 吨</b>，但要先走 {first.days} 天才能取粮。这一段得吃{' '}
        {tons(first.days * m.daily)} 吨，营里只剩 <b>{tons(trip.available)} 吨</b>。全队每天吃{' '}
        {tons(m.daily)} 吨，连第一天都走不完。
      </p>
    )
  return (
    <p>
      营中有 {tons(trip.available)} 吨，按负重能带走 {tons(trip.loaded)} 吨。走 {first.days} 天吃掉{' '}
      {tons(first.days * m.daily)} 吨，到江口补进 <b>{tons(first.draw)} 吨</b>。最后 {last.days}{' '}
      天吃掉 {tons(last.days * m.daily)} 吨，回到汉中。
    </p>
  )
}

function TrialReport({ attempt }: { attempt: Attempt }) {
  const { reason, m } = attempt
  const stages = [
    m.reached ? m.days + ' 天抵达' : '未到五丈原',
    m.hold >= targetDay ? '驻营满百日' : '驻营未满',
    reason === 'success' ? '全员返乡' : reason === 'convoy' ? '未能收队' : '回程缺粮',
  ]
  const failedAt = !m.reached ? 0 : m.hold < targetDay ? 1 : reason === 'success' ? 3 : 2
  return (
    <div className="march-verdict" data-result={reason}>
      <ol aria-label="推演结果">
        {stages.map((label, i) => (
          <li
            key={label}
            data-progress={i < failedAt ? 'passed' : i === failedAt ? 'missed' : 'pending'}
          >
            {i < failedAt ? (
              <Check aria-hidden="true" />
            ) : (
              <span aria-hidden="true">{i === failedAt ? '×' : '·'}</span>
            )}
            {i > failedAt ? (i === 1 ? '驻营' : '返乡') : label}
          </li>
        ))}
      </ol>
      <h4>{trialResult(attempt)}</h4>
      <Explanation attempt={attempt} />
    </div>
  )
}

function fitChallenge(el: HTMLElement, entering: boolean) {
  const panel = el.closest('.story-scroll')
  const options = el.querySelector('.march-choices')
  if (!panel || !options) return
  const box = panel.getBoundingClientRect()
  if (entering && options.getBoundingClientRect().bottom + 110 > box.bottom)
    el.scrollIntoView({ block: 'start' })
  if (entering)
    panel.scrollTop += Math.max(0, options.getBoundingClientRect().bottom + 8 - box.bottom)
  const result = el.querySelector('.march-verdict')
  if (!result) return
  // Keep the other choices visible on a short phone. If the comparison
  // table is being used instead, the options are already above the fold.
  const space = options.getBoundingClientRect().top - box.top - 6
  const excess = result.getBoundingClientRect().bottom - box.bottom + 8
  if (space > 0 && excess > 0) panel.scrollTop += Math.min(space, excess)
}

export function ChallengePanel({
  challenge,
  controls,
  method,
}: {
  challenge: Challenge
  controls: StoryControls
  method: ReactNode
}) {
  const { task, selected } = challenge
  const { go, set, inspect, scene } = controls
  const card = useRef<HTMLDivElement>(null)
  // A direct link should put the three choices within reach, especially in
  // landscape. The reader returns to the chapter start after rotation.
  useEffect(() => {
    const el = card.current
    if (!el || scene !== 4) return
    const panel = el.closest('.story-scroll')
    const section = el.closest('.story-section')
    if (!panel || !section) return
    const align = () => {
      // Scrolling across a chapter boundary is not a request to jump.
      if (Math.abs(section.getBoundingClientRect().top - panel.getBoundingClientRect().top) > 1)
        return false
      fitChallenge(el, true)
      return true
    }
    if (align()) {
      const focus =
        el.querySelector<HTMLButtonElement>('.march-choices [aria-pressed="true"]') ??
        el.querySelector('h3')
      focus?.focus({ preventScroll: true })
    }
    const observer = new ResizeObserver(align)
    observer.observe(panel)
    return () => observer.disconnect()
  }, [task, scene])
  useEffect(() => {
    const el = card.current
    if (el && selected && el.closest('.story-section[data-current="true"]')) fitChallenge(el, false)
  }, [selected])
  function choose(crew: number) {
    const change = { crew, replay: null }
    if (controls.scene === 4) set(change)
    else go(4, change)
  }
  function leaveChallenge() {
    const saved = coveredMarch()
    if (!saved) return go(4, stopChallenge)
    const reset = Object.fromEntries(Array.from(controls.params.keys(), (key) => [key, null]))
    go(saved.scene - 1, { ...reset, ...saved.values })
  }
  function share(solution: boolean) {
    const link = new URL(
      storyUrl('marching-army') + challengeHash(challenge, solution),
      location.href,
    ).href
    inspect({
      title: solution ? '分享我的方案' : '分享这道题',
      content: <ShareChallenge link={link} answer={solution ? selected : undefined} />,
    })
  }
  function adoptPlan() {
    if (!selected) return
    const { m } = selected
    go(m.reached ? 4 : 3, {
      ...stopChallenge,
      ...m.plan,
      march: m.days,
      camp: m.reached ? Math.min(m.hold, targetDay) : null,
      home: null,
      profile: null,
    })
  }
  return (
    <div className="story-module march-challenge" ref={card}>
      <div className="march-challenge-head">
        <span>
          <Flag aria-hidden="true" /> 百日挑战 · {task.delay ? '江口受阻' : '一路畅通'}
        </span>
        <button onClick={leaveChallenge}>退出挑战</button>
      </div>
      <h3 tabIndex={-1}>守满一百天，还能全军回家吗？</h3>
      <p>
        假设汉中发兵十万，备粮 12,000 吨。
        {task.delay ? '去程过江口后，大雨挡路 ' + task.delay + ' 天。' : ''}
        在五丈原驻守满百日，当晚全员收队，次日返程。只要北口还有粮，运队交粮次日就得再出发，不能提前停运。带多少运夫？
      </p>
      <div className="choice-row march-choices" role="group" aria-label="选择运夫人数">
        {task.attempts.map((option) => (
          <button
            key={option.teams}
            aria-pressed={option === selected}
            onClick={() => choose(option.teams)}
          >
            {people(option)}
          </button>
        ))}
      </div>
      <div role="status" aria-atomic="true">
        {selected && <TrialReport attempt={selected} />}
      </div>
      <small>
        春季出发，士卒各背 8 公斤，运夫各背 30 公斤。每人每天领粮 800
        克。沿途设仓，入营后由同一批运夫接粮。
      </small>
      {selected && (
        <details className="march-trial-table">
          <summary>对照三支运队</summary>
          <table className="march-table" aria-label="三支运队对照">
            <thead>
              <tr>
                <th scope="col">运夫</th>
                <th scope="col">日耗</th>
                <th scope="col">可驻营</th>
                <th scope="col">最晚收队</th>
                <th scope="col">百日后</th>
              </tr>
            </thead>
            <tbody>
              {task.attempts.map((item) => (
                <tr key={item.teams} data-chosen={item === selected}>
                  <th scope="row">
                    <button aria-pressed={item === selected} onClick={() => choose(item.teams)}>
                      {people(item)}
                    </button>
                  </th>
                  <td>{tons(item.m.daily)} 吨</td>
                  <td>{item.m.reached ? item.m.hold + ' 天' : '未抵达'}</td>
                  <td>{item.latest === null ? '—' : '第 ' + item.latest + ' 天'}</td>
                  <td>{hundredthDay[item.reason]}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <small>
            每次只改运夫人数。起运量、两仓分粮和全队日耗会随之变化。
            最晚收队按驻营天数计算，运夫在路上的日子不能全员离营。
          </small>
        </details>
      )}
      <div className="choice-row march-share">
        <button onClick={() => share(false)} aria-haspopup="dialog">
          <Share2 aria-hidden="true" />
          分享这道题
        </button>
        {selected && (
          <button onClick={() => share(true)} aria-haspopup="dialog">
            <Share2 aria-hidden="true" />
            分享我的方案
          </button>
        )}
      </div>
      {selected && (
        <div className="march-trial-actions">
          <button
            className="story-primary"
            onClick={() =>
              go(4, { challenge: task.delay ? 'return' : 'rain', crew: null, replay: null })
            }
          >
            {task.delay ? '重试一路畅通' : '再试江口受阻三天'}
            <ArrowRight aria-hidden="true" />
          </button>
          <button onClick={adoptPlan}>带入自由推演</button>
        </div>
      )}
      {method}
    </div>
  )
}
