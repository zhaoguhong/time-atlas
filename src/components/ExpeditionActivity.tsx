import { useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { storyPath } from '../data/topic-stories'
import { initialPlan, planHash, simulate, tons } from '../lib/expedition'
import '../expedition-activity.css'

export default function ExpeditionActivity({ topicId: _topicId }: { topicId: string }) {
  const [plan, update] = useState(initialPlan)
  const result = simulate(plan)
  const days = Math.floor(result.loaded / result.daily)
  return (
    <div className="expedition-inline">
      <label>
        士卒 <b>{plan.troops} 万人</b>
        <input
          type="range"
          aria-label="士卒人数（万）"
          min="1"
          max="15"
          value={plan.troops}
          onChange={(e) => {
            const troops = e.target.valueAsNumber
            update((current) => ({ ...current, troops }))
          }}
        />
      </label>
      <label>
        运夫 <b>{result.crew.toLocaleString('zh-CN')} 人</b>
        <input
          type="range"
          aria-label="运夫人数（千）"
          min="0"
          max="40"
          value={plan.teams}
          onChange={(e) => {
            const teams = e.target.valueAsNumber
            update((current) => ({ ...current, teams }))
          }}
        />
      </label>
      <div className="expedition-rations" role="status">
        每名士卒带八公斤，每名运夫带三十公斤。合计 <b>{tons(result.loaded)} 吨</b>。
        <span>
          士卒每天吃 {tons(result.soldiers)} 吨，运夫吃 {tons(result.transport)} 吨。
        </span>
        <span>
          每天共耗 <b>{tons(result.daily)} 吨</b>，能吃 <b>{days} 个整天</b>，还剩{' '}
          {tons(result.loaded % result.daily)} 吨。
        </span>
      </div>
      <div>
        <button onClick={() => update(initialPlan)}>重置人数</button>
        <a href={import.meta.env.BASE_URL + storyPath('marching-army') + '#' + planHash(plan)}>
          带这支队伍出发 <ArrowUpRight size={16} />
        </a>
      </div>
    </div>
  )
}
