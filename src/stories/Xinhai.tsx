import { ChevronLeft, ChevronRight } from 'lucide-react'
import { siteBase } from '../lib/article-url'
import { cities, datesForPlayback, digest, milestones, sceneAt, stamp, threads } from './revolution'
import { numberParam, type StoryRenderer } from './StoryReader'
import { StoryRange } from './StoryRange'
import { Photo } from './Photo'
import { StoryMap, MapCredit, type Bounds } from './StoryMap'
import './xinhai.css'

const colors = ['', '#a74322', '#6c395f', '#35558b', '#126753']
const archive = siteBase + 'images/topic-films/archive/sources.html#xinhai-revolution'

export const xinhaiStory: StoryRenderer = ({ scene, params, set, go, dark, expanded, inspect }) => {
  const customDay = numberParam(params, 'day', milestones[scene], 0, 125)
  const day = sceneAt(customDay) === scene ? customDay : milestones[scene]
  const thread = numberParam(params, 'thread', 0, 0, threads.length - 1)
  const { locations, featured, latest, selection, prior, after } = digest(
    day,
    thread,
    params.get('city'),
  )
  const pins = Array.from(locations, ([city, n]) => ({
    key: city,
    point: cities[city],
    name: city === '武汉' ? '武汉三镇' : city,
    selected: city === selection,
    focus: n.day === latest?.day && !selection,
    color: colors[n.thread],
  }))
  const seek = (value: number) => go(sceneAt(value), { day: value, city: null, edict: null })
  const choose = (city: string) => set({ city: selection === city ? null : city })
  const note = selection
    ? latest?.text
    : featured.map((n) => n.city).join('、') +
      ' ' +
      (featured.length === 1 ? latest?.text : '同日有事')
  const edict = scene === 5 && day === 125 && params.has('edict')
  const bounds: Bounds =
    day < 2
      ? [112.6, 29.4, 115.9, 31.6]
      : day < 12
        ? [109, 28, 120, 41]
        : day < 20
          ? [108, 26, 120, 41]
          : [101, 22, 123, 41]
  const stage =
    scene === 0 ? (
      <Photo
        key="bond"
        image="archive/xinhai-bond.webp"
        caption="湖广铁路外债券"
        alt="1911年发行的湖广铁路外债券，票面可见铁路图案和外文。"
        credit="1911年6月15日发行 · EDHAC e.V. 扫描 · 公有领域。四川地方路股另有其物。"
      />
    ) : edict ? (
      <Photo
        key="edict"
        image="archive/xinhai-edict.webp"
        caption="清帝退位诏书"
        alt="宣统三年十二月二十五日退位诏书图本局部。"
        credit="1912年2月12日 · 诏书图本局部 · 公有领域"
        contain
      />
    ) : (
      <StoryMap
        water
        bounds={bounds}
        stops={pins}
        expanded={expanded}
        dark={dark}
        label={stamp(day) + ' · ' + (day ? '起义后 ' + day + ' 天' : '武昌起义')}
        shortLabel={stamp(day)}
        picker="城市"
        inspect={inspect}
        foot={102}
        shortFoot={82}
        onPick={choose}
      >
        <div className="revolution-dial">
          <div className="revolution-news" aria-live="polite">
            {latest ? (
              <>
                <b>
                  {selection || '选录'} · {latest.day === day ? '当日' : stamp(latest.day).slice(5)}
                </b>
                <span>{note}</span>
              </>
            ) : (
              <>截至这一天，所选一类暂无记录。</>
            )}
          </div>
          <div>
            <button
              aria-label="上一个有记录的日期"
              disabled={prior === undefined}
              onClick={() => prior !== undefined && seek(prior)}
            >
              <ChevronLeft />
            </button>
            <StoryRange
              max={125}
              value={day}
              aria-label="距武昌起义的天数"
              aria-valuetext={stamp(day)}
              onChange={(e) => seek(Number(e.currentTarget.value))}
            />
            <button
              aria-label="下一个有记录的日期"
              disabled={after === undefined}
              onClick={() => after !== undefined && seek(after)}
            >
              <ChevronRight />
            </button>
          </div>
          <div className="revolution-scale">
            <span>10.10</span>
            <span>11月</span>
            <span>12月</span>
            <span>1912年</span>
            <span>2.12</span>
          </div>
        </div>
      </StoryMap>
    )
  const cues = datesForPlayback(scene, thread).map((day) => ({
    day,
    city: null,
    edict: null as number | null,
  }))
  if (scene === 5 && !thread) cues.push({ day: 125, city: null, edict: 1 })
  return {
    stage,
    cues,
    panel: (i) => {
      if (!i)
        return (
          <div className="story-module">
            <h3>债券上为什么写着湖广？</h3>
            <p>
              这张债券是清政府向外筹款修路的凭证。四川人手里的地方路股，记的是他们早先投进去的钱。铁路收归国有时，两笔钱牵出了不同的债主。
            </p>
            <button className="story-primary" onClick={() => seek(0)}>
              从10月10日开始
            </button>
          </div>
        )
      if (i !== scene)
        return (
          <div className="story-module">
            <button onClick={() => go(i)} className="story-primary">
              在地图上看{stamp(milestones[i])}
            </button>
          </div>
        )
      return (
        <div className="story-module">
          {scene === 5 && day === 125 && (
            <button className="story-primary" onClick={() => set({ edict: edict ? null : 1 })}>
              {edict ? '回到时间轴' : '展开退位诏书'}
            </button>
          )}
          <h3>{stamp(day)} · 城市消息</h3>
          <div className="choice-row">
            {threads.map((name, index) => (
              <button
                key={name}
                onClick={() => set({ thread: index, city: null, edict: null })}
                aria-pressed={thread === index}
              >
                {index > 0 && (
                  <i className="revolution-dot" style={{ background: colors[index] }} />
                )}
                {name}
              </button>
            ))}
          </div>
          <label>
            查看城市
            <select
              aria-label="查看城市记录"
              value={selection ?? ''}
              onChange={(e) => set({ city: e.target.value || null, edict: null })}
            >
              <option value="">各地最新</option>
              {[...locations.keys()].map((city) => (
                <option key={city} value={city}>
                  {city === '武汉' ? '武汉三镇' : city}
                </option>
              ))}
            </select>
          </label>
          <small>
            {selection
              ? '截至所选日期的本地消息，按时间倒序。'
              : latest?.day === day
                ? '以下各条发生在同一天。'
                : '这一天没有选录新消息，显示此前最近记录。'}{' '}
            标点仅表示消息涉及的城市。
          </small>
          <ol className="revolution-list">
            {[...featured].reverse().map((n) => (
              <li key={n.city + n.day}>
                <button onClick={() => choose(n.city)}>
                  <i className="revolution-dot" style={{ background: colors[n.thread] }} />
                  {stamp(n.day).slice(5)} · {n.city}
                </button>
                <p>{n.text}</p>
              </li>
            ))}
          </ol>
          {featured.length === 0 && <p>这一类消息还没有出现。用时间轴右箭头前往下一条。</p>}
          <details>
            <summary>对照同日与前后的消息</summary>
            <div className="choice-row">
              {[
                [12, '长沙与西安'],
                [34, '山东宣布独立'],
                [45, '山东取消独立'],
                [80, '选举与和谈'],
              ].map(([d, label]) => (
                <button
                  key={label}
                  onClick={() =>
                    go(sceneAt(Number(d)), { day: d, thread: null, city: null, edict: null })
                  }
                >
                  {label}
                </button>
              ))}
            </div>
          </details>
        </div>
      )
    },
    credits: (
      <>
        <MapCredit />
        <p>
          日历从1911年10月10日起算，采用公历。每个城市只用一个点表示，武汉合列武昌、汉口和汉阳，各省的决定以当时省城作标记。颜色表示该城市最近一条所选消息的类别。没有记录的日期仍可停留。
        </p>
        <a href={archive}>债券和退位诏书的图源、许可</a>
      </>
    ),
  }
}
