import { useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { storyPath } from '../data/topic-stories'
import { crossings, TwinCities } from './TwinCities'
export default function XiangyangActivity({ topicId: _id }: { topicId: string }) {
  const [mode, choose] = useState(0)
  return (
    <div className="twin-inline">
      <TwinCities mode={mode} />
      <div role="group" aria-label="切换运道与浮桥">
        {crossings.map(([name], i) => (
          <button key={name} onClick={() => choose(i)} aria-pressed={mode === i}>
            {name}
          </button>
        ))}
      </div>
      <p role="status">{crossings[mode][1]}</p>
      <small>两城关系示意。三种断路情形供对照，未按时间排序。</small>
      <a
        href={import.meta.env.BASE_URL + storyPath('xiangyang') + '#crossing=' + mode + '&scene=2'}
      >
        在地图纪录片中继续 <ArrowUpRight size={15} />
      </a>
    </div>
  )
}
