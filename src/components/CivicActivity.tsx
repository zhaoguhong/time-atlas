import { useId, useState } from 'react'
import { civicActivities } from '../data/civic-activities'
import '../civic-activity.css'

const territorialChurches = ['天主教', '路德宗'] as const
const familyChurches = [...territorialChurches, '改革宗'] as const
type TerritorialChurch = (typeof territorialChurches)[number]
type FamilyChurch = (typeof familyChurches)[number]

function territorialOutcome(family: FamilyChurch, local: TerritorialChurch) {
  if (family === '改革宗')
    return '第 17 条把这两派以外的教派排除在和约之外。这个家庭无法援引它要求在领地公开举行改革宗礼拜。'
  if (family === local) return `当地通行${local}礼拜，这家人在本地就可以按自己的信仰参加礼拜。`
  return `当地通行${local}礼拜。第 24 条允许这个${family}家庭变卖家产，按规定缴清有关税费后，举家迁往别处。`
}

function cityOutcome(family: FamilyChurch) {
  if (family === '改革宗')
    return '城内原有的天主教和路德宗礼拜可以共存。第 17 条仍然适用，第 27 条没有把这项保障扩展给改革宗家庭。'
  return `这家人可以继续在城内参加${family}礼拜。第 27 条要求两派保留彼此原有的礼仪，城内另一派也享有同样的保障。`
}

export default function CivicActivity({ topicId }: { topicId: string }) {
  const [activity] = civicActivities
  const group = useId()
  const [family, setFamily] = useState<FamilyChurch>('路德宗')
  const [local, setLocal] = useState<TerritorialChurch>('天主教')
  if (topicId !== activity.topicId) return null
  return (
    <div className="civic-activity">
      <fieldset className="civic-faith">
        <legend>这家人的信仰</legend>
        {familyChurches.map((faith) => (
          <label key={faith}>
            <input
              type="radio"
              name={group + '-family'}
              checked={family === faith}
              onChange={() => setFamily(faith)}
            />
            {faith}
          </label>
        ))}
      </fieldset>
      <div className="civic-jurisdictions">
        <section aria-label="世俗诸侯领地">
          <h4>世俗诸侯领地</h4>
          <fieldset className="civic-faith">
            <legend>领地通行的宗教</legend>
            {territorialChurches.map((faith) => (
              <label key={faith}>
                <input
                  type="radio"
                  name={group + '-local'}
                  checked={local === faith}
                  onChange={() => setLocal(faith)}
                />
                {faith}
              </label>
            ))}
          </fieldset>
          <p role="status">{territorialOutcome(family, local)}</p>
        </section>
        <section aria-label="两派礼拜并存的帝国自由城市">
          <h4>帝国自由城市</h4>
          <p>这里取和约第 27 条所说的一类城市。1555 年订约时，城内已有天主教和路德宗两种礼拜。</p>
          <p role="status">{cityOutcome(family)}</p>
        </section>
      </div>
      <a className="civic-source" href={activity.href} target="_blank" rel="noreferrer">
        {activity.source} ↗
      </a>
    </div>
  )
}
