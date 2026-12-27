import { useState, useRef, useEffect } from 'react'
import { numberParam, type StoryRenderer } from './StoryReader'
import { MapCredit, StoryMap, type MapStop } from './StoryMap'
import { hexiSection } from './regions'
import { Photo } from './Photo'
import { Choices, MapMode, RegionCredit, Scale, SourceCredit } from './StoryFields'
import { caravan, oases, seasons, packCapacity, bundleSize } from './caravan-model'

const names = oases.map((s) => s.name)
const anchors = [
  {
    name: '敦煌以西',
    point: [94.0, 40.35],
    note: '信的出土地。斯坦因在敦煌以西的一处烽燧遗址找到了这批信件。',
  },
  {
    name: '洛阳',
    point: [112.45, 34.68],
    note: '信里的人在谈论这座城。写信人向远方伙伴报告洛阳的战乱和商人的处境。',
  },
  {
    name: '撒马尔罕',
    point: [66.98, 39.65],
    note: '信封上的收信地。信留在了敦煌附近，无法从中复原一条已经走完的送信路线。',
  },
] as const
const last = oases.length - 1
const capacityLimit = (loads: number) => (loads * packCapacity) / bundleSize

const evidence = ['信的正文', '信封上的地址', '发现信件的记录', '商队推演', '还不能确定']

function LetterInquiry({
  load,
  passage,
  goTo,
  review,
}: {
  load: string
  passage: string
  goTo: (i: number) => void
  review: () => void
}) {
  const items = [
    {
      claim: '这封信应当交给撒马尔罕的伙伴。',
      answer: 1,
      place: 2,
      explain: '拆信以前，送信的人就得知道往哪儿送。撒马尔罕写在外封上。',
    },
    {
      claim: '这封信写到了洛阳的战乱。',
      answer: 0,
      place: 1,
      explain: '正文把洛阳的消息带给远方的商人。消息能传来，写信的人未必去过洛阳。',
    },
    {
      claim: '信件留在敦煌以西的一处烽燧遗址。',
      answer: 2,
      place: 0,
      explain: '斯坦因在那里发现了这批信。出土地能告诉我们，这一封至少到了这里。',
    },
    {
      claim: load,
      answer: 3,
      explain: '这笔账用的是你选的货量和脚程。换个季节或少带几捆货，结果可能就变了。',
    },
    {
      claim: '送信人也走过' + passage + '这一段路。',
      answer: 4,
      explain: '信中提到的城、外封上的地址和烽燧的位置，都没有记下送信人沿途经过的每一站。',
    },
  ]
  const [index, choose] = useState(0)
  const [answers, mark] = useState<number[]>([])
  const claim = useRef<HTMLParagraphElement>(null)
  const feedback = useRef<HTMLDivElement>(null)
  const item = items[index]
  const choice = answers[index]
  const done = choice !== undefined
  useEffect(() => {
    if (done) feedback.current?.scrollIntoView({ block: 'nearest' })
  }, [done])
  function next(n: number) {
    choose(n)
    claim.current?.focus()
    claim.current?.scrollIntoView({ block: 'start' })
  }
  const score = answers.filter((answer, i) => answer === items[i].answer).length
  function reset() {
    next(0)
    mark([])
  }
  return (
    <div className="caravan-inquiry">
      <h3>
        这句话的依据在哪里？ {index + 1} / {items.length}
      </h3>
      <p className="story-note" ref={claim} tabIndex={-1} aria-live="polite">
        {item.claim}
      </p>
      <div className="choice-row" role="group" aria-label="选择依据">
        {evidence.map((name, i) => (
          <button
            key={name}
            aria-pressed={i === choice}
            disabled={done && i !== choice}
            aria-disabled={done}
            onClick={() => {
              if (done) return
              mark([...answers, i])
              if (item.place !== undefined) goTo(item.place)
            }}
          >
            {name}
          </button>
        ))}
      </div>
      <div role="status" ref={feedback}>
        {done && (
          <p>
            <strong>
              {choice === item.answer
                ? '判断正确。'
                : '你选了“' +
                  evidence[choice] +
                  '”。' +
                  (item.answer === 4
                    ? '这件事还不能确定。'
                    : '依据是' + evidence[item.answer] + '。')}
            </strong>
            {item.explain}
          </p>
        )}
        {answers.length === items.length && (
          <p>
            五条里答对了 {score} 条。
            {score < items.length && '再对照信文与外封，看看哪些地方能在原件里找到。'}
          </p>
        )}
      </div>
      <div className="choice-row">
        {done && index + 1 < items.length ? (
          <button onClick={() => next(index + 1)}>下一条</button>
        ) : done ? (
          <button onClick={reset}>重新判断</button>
        ) : null}
        {done && item.place !== undefined && <button onClick={() => goTo(3)}>翻看信件图版</button>}
        {done && item.place === undefined && <button onClick={review}>回看商队的粮水账</button>}
      </div>
    </div>
  )
}

export const caravanStory: StoryRenderer = ({
  scene,
  params,
  set,
  go,
  expanded,
  dark,
  inspect,
}) => {
  const origin = numberParam(params, 'origin', 0, 0, 2)
  const loads = numberParam(params, 'loads', 12, 4, 24)
  const cargo = numberParam(params, 'cargo', loads * 7, 0, capacityLimit(loads))
  const season = numberParam(params, 'season', 0, 0, 2)
  const water = numberParam(params, 'water', 0, 0, 2)
  const station = numberParam(params, 'station', 3, origin + 1, last - 1)
  const halt = numberParam(params, 'halt', 0, 0, 6)
  const flat = !!numberParam(params, 'flat', 0, 0, 1)
  const profile = scene === 0 && !!numberParam(params, 'profile', 0, 0, 1)
  const position = numberParam(params, 'position', 52, 0, 100)
  const letter = numberParam(params, 'letter', 0, 0, 3)
  const result = caravan({ origin, loads, cargo, season, water, station, halt })
  const {
    fullKm,
    fullDays,
    room,
    crew,
    daily,
    freight,
    capacity,
    legs,
    hardest,
    firstStop,
    maxCargo,
  } = result
  const leg = numberParam(params, 'leg', hardest.start, origin, last)
  const active = legs.find((l) => l.end > leg) ?? legs[legs.length - 1]
  const passage = (l: typeof active) => names[l.start] + '至' + names[l.end]
  const changeOrigin = (origin: number) => set({ origin, leg: null, station: null })
  const updateLoads = (loads: number) =>
    set({ loads, cargo: Math.min(cargo, capacityLimit(loads)), leg: null })
  const { person, pack, pace } = seasons[season]
  const supplies = (
    <details>
      <summary>这支商队的数是怎么算的？</summary>
      <p>
        {loads} 头驮畜，每头净载 {packCapacity}{' '}
        公斤。每三头配一人照管，不足三头也配一人，另加两人，共 {crew} 人。每捆货重 {bundleSize}{' '}
        公斤。全队还能带 {room} 公斤给养。
      </p>
      <p>
        {seasons[season].name}每天每人带粮水 {person} 公斤，每头牲口另带水和草料 {pack}{' '}
        公斤，全队日耗 {daily} 公斤。沿路能找到的一部分水草已扣除。假定每天走 {pace}{' '}
        公里，停留也计消耗。
      </p>
      <p>
        相邻今地中心的直线距离取到约五公里，逐段按整天向上取整。经过缺水的地方仍要走完原来的路。每次补给假定都能补满，货物全程随队。未计绕行、疫病、买卖与沿途损失。
      </p>
    </details>
  )
  const fix = firstStop ? (
    <>
      <p role="status" className="story-note">
        在{names[firstStop.start]}装不够下一程的给养，差{' '}
        <strong>{firstStop.need - room} 公斤</strong>。
        {maxCargo < 0
          ? '即使卸完货，全程也有一段走不通。'
          : maxCargo === 0
            ? '卸完货才勉强能走通。'
            : '全程最多能带 ' + maxCargo + ' 捆货。'}
      </p>
      <div className="choice-row">
        {maxCargo >= 0 && (
          <button onClick={() => set({ cargo: maxCargo })}>卸下 {cargo - maxCargo} 捆</button>
        )}
        {water !== 0 && <button onClick={() => set({ water: 0, leg: null })}>恢复沿途补给</button>}
        {halt > 0 && <button onClick={() => set({ halt: 0, leg: null })}>取消停留</button>}
        {maxCargo < 0 && season !== 0 && (
          <button onClick={() => set({ season: 0, leg: null })}>改在春秋出发</button>
        )}
      </div>
    </>
  ) : (
    <p role="status" className="story-note">
      能走通。{passage(hardest)}最费时，留足给养还余 <strong>{room - hardest.need} 公斤</strong>
      驮重。
    </p>
  )
  const routeCaption =
    scene === 0 ? (
      <>
        <b>{names[origin]}至敦煌</b>示意里程约 {fullKm} 公里 · 计划 {fullDays} 天
      </>
    ) : scene === 1 ? (
      <>
        <b>货物 {freight} 公斤</b>余下可装 {room} 公斤 · 够用 {Math.floor(room / daily)} 天
      </>
    ) : scene === 3 ? (
      <>
        <b>
          {passage(hardest)} · {hardest.days} 天
        </b>
        含等待 {halt} 天 · 需 {hardest.need} 公斤
      </>
    ) : scene === 4 ? (
      <>
        <b>{firstStop ? '止步于' + names[result.reached] : '送达 ' + cargo + ' 捆'}</b>可走约{' '}
        {result.carriedKm} 公里 · 全程约 {fullKm} 公里
      </>
    ) : (
      <>
        <b>
          {passage(active)} · {active.days} 天
        </b>
        给养需 {active.need} 公斤 ·{' '}
        {room >= active.need ? '装得下' : '少 ' + (active.need - room) + ' 公斤'}
      </>
    )
  const stops: MapStop[] = oases.flatMap((o, i) => {
    if (scene !== 0 && i < origin) return []
    const dry = i !== last && i > origin && (water === 2 || (water === 1 && station === i))
    return [
      {
        ...o,
        fixed: scene === 0 && i > 2,
        key: String(i),
        name: o.name + (dry ? ' · 缺水' : ''),
        selected:
          scene === 0
            ? i === origin
            : scene === 3
              ? i === hardest.start
              : scene === 4
                ? i === result.reached
                : i === leg,
        focus: i === last || i === origin,
        color: dry ? '#9b371b' : '#1d5e51',
      },
    ]
  })
  const lines = legs.map((l) => ({
    id: String(l.start) + '-' + l.end,
    points: oases.slice(l.start, l.end + 1).map((o) => o.point),
    width: (scene === 2 && l === active) || (scene === 3 && l === hardest) ? 6 : 3,
    color: '#a9571d',
    blocked: l.need > room,
  }))
  return {
    stage:
      scene === 5 ? (
        letter === 3 ? (
          <Photo
            image="flagship/silk-road-letter.webp"
            alt="图版左边密布墨迹，右上方可见一片外封。"
            caption="粟特古信札第二号"
            credit="英国图书馆藏 · 斯坦因 1921 年图版"
            contain
          />
        ) : (
          <StoryMap
            key="letters"
            {...{ expanded, dark, inspect }}
            bounds={[65, 32, 114, 43]}
            label="一封信中的三地"
            shortLabel="商信"
            picker="地名"
            stops={anchors.map(({ point, name }, i) => ({
              point,
              name,
              key: String(i),
              selected: i === letter,
            }))}
            onPick={(key) => set({ letter: Number(key) })}
            foot={70}
            caption={
              <b>
                {['出土地', '信里提到的城', '收信地'][letter]} · {anchors[letter].name}
              </b>
            }
          />
        )
      ) : (
        <StoryMap
          key="hexi"
          region="hexi"
          {...{ dark, expanded, inspect, flat, lines, stops }}
          section={
            profile
              ? { line: hexiSection, index: position, change: (position) => set({ position }) }
              : undefined
          }
          bounds={
            scene === 0
              ? [94, 37.3, 103.3, 41.25]
              : [94, oases[origin].point[1] - 0.7, oases[origin].point[0] + 0.6, 41.2]
          }
          label="河西走廊"
          shortLabel="河西"
          picker={scene === 0 ? '起点' : '沿途'}
          onPick={(key) => {
            const n = Number(key)
            if (scene === 0) changeOrigin(n)
            else if (scene === 2) set({ leg: n })
            else go(2, { leg: n })
          }}
          caption={routeCaption}
          foot={85}
          shortFoot={57}
        />
      ),
    panel: (i) =>
      i !== scene ? null : (
        <div className="story-module">
          {i === 0 && (
            <>
              <Choices
                label="从哪里接货"
                items={names.slice(0, 3)}
                value={origin}
                change={changeOrigin}
              />
              <p>
                {
                  [
                    '全程都由你押运。',
                    '已经有人把货送过了武威以西的山口。',
                    '从这里起，只剩瓜州和敦煌两站。',
                  ][origin]
                }
              </p>
            </>
          )}
          {i === 1 && (
            <>
              <Choices
                label="出发季节"
                items={seasons.map((s) => s.name)}
                value={season}
                change={(season) => set({ season, leg: null })}
              />
              <Scale label="驮畜" unit="头" min={4} max={24} value={loads} change={updateLoads} />
              <Scale
                label="丝货"
                unit="捆"
                min={0}
                max={capacityLimit(loads)}
                value={cargo}
                change={(cargo) => set({ cargo })}
              />
              <p>
                {crew} 人押运，净载 {capacity} 公斤。每天走 {pace} 公里，全队日耗 {daily} 公斤。
              </p>
              {fix}
            </>
          )}
          {i === 2 && (
            <>
              <Choices
                label="在哪里补足水粮"
                items={['逐站补给', '一处缺水', '起点带齐']}
                value={water}
                change={(water) => set({ water, leg: null })}
              />
              {water === 1 && (
                <Choices
                  label="缺水的地方"
                  items={names.slice(origin + 1, last)}
                  value={station - origin - 1}
                  change={(n) => set({ station: n + origin + 1, leg: null })}
                />
              )}
              <Choices
                label="查看两次补给之间的路"
                items={legs.map(passage)}
                value={legs.indexOf(active)}
                change={(n) => set({ leg: legs[n].start })}
              />
              <p>
                {passage(active)}约 {active.km} 公里，用时 {active.days} 天
                {active.delay > 0 ? '，其中等了 ' + active.delay + ' 天' : ''}
                。图中灰色虚线表示给养装不下。
              </p>
              {fix}
            </>
          )}
          {i === 3 && (
            <>
              <Scale
                label="路上等待"
                unit="天"
                min={0}
                max={6}
                value={halt}
                change={(halt) => set({ halt })}
              />
              <div className="choice-row">
                <button onClick={() => set({ halt: 2 })}>试试多等两天</button>
              </div>
              <p>
                每天多耗 {daily} 公斤，等 {halt} 天就要多带 {halt * daily} 公斤。
              </p>
              {fix}
            </>
          )}
          {i === 4 && (
            <>
              <h3>
                {names[origin]}出发 · {seasons[season].name} · {loads} 头驮畜
              </h3>
              <p>
                计划 {fullDays} 天，沿途共需 {fullDays * daily} 公斤给养。
                {firstStop
                  ? '照现在的装法，货交不到敦煌。'
                  : '到达敦煌时，能交付 ' + freight + ' 公斤丝货。'}
              </p>
              <div className="story-rows">
                {legs.map((l) => (
                  <button key={l.start} onClick={() => go(2, { leg: l.start })}>
                    <span>
                      {passage(l)} · {l.days} 天
                    </span>
                    <b>
                      {l.start > result.reached
                        ? '未到'
                        : l.need <= room
                          ? l.need + ' 公斤'
                          : '差 ' + (l.need - room) + ' 公斤'}
                    </b>
                  </button>
                ))}
              </div>
              {fix}
              <button className="story-primary" onClick={() => go(1)}>
                重新配货
              </button>
              <div className="choice-row">
                <button onClick={() => go(5, { letter: 0 })}>拿一封商信，核对这段路</button>
              </div>
            </>
          )}
          {i === 5 ? (
            <>
              <Choices
                label="查看信件"
                items={['出土地', '信中所述', '收信地', '信文与外封']}
                value={letter}
                change={(letter) => set({ letter })}
              />
              <p>
                {letter === 3
                  ? '左边是信文，右上是外封。可以放大看看两处字迹的疏密。'
                  : anchors[letter].note}
              </p>
              <LetterInquiry
                load={
                  '按这次的装法，从' +
                  names[origin] +
                  '带上 ' +
                  cargo +
                  ' 捆丝货，' +
                  (firstStop
                    ? '会在' + names[firstStop.start] + '装不下下一程的给养。'
                    : '能够走到敦煌。')
                }
                passage={passage(hardest)}
                goTo={(letter) => set({ letter })}
                review={() => go(4)}
              />
            </>
          ) : (
            <>
              <MapMode
                flat={flat}
                set={set}
                profile={i === 0 ? profile : undefined}
                profileLabel="看张掖南北的地形剖面"
                hint="剖面从南到北，穿过张掖。移动滑块，对照祁连山与山前平地的高差。"
              />
              {supplies}
            </>
          )}
        </div>
      ),
    credits: (
      <>
        <RegionCredit factor={14} />
        <MapCredit />
        <SourceCredit path="flagship/sources.html#silk-road">
          题图取自 Liuxingy 拍摄的肃南吊达坂，CC BY-SA 4.0。信件据斯坦因《Serindia》图版 CLIV。
        </SourceCredit>
      </>
    ),
    cues:
      scene === 2
        ? legs.map((l) => ({ leg: l.start }))
        : scene === 5
          ? [{ letter: 0 }, { letter: 1 }, { letter: 2 }, { letter: 3 }]
          : [],
  }
}
