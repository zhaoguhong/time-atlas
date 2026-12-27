import { crossings, TwinCities } from '../components/TwinCities'
import { numberParam, type StoryRenderer } from './StoryReader'
import { Choices, MapMode, RegionCredit, SourceCredit } from './StoryFields'
import { StoryMap, MapCredit } from './StoryMap'
import { xiangyangMap } from './xiangyang-geography'
import { xiangyangSection } from './regions'

const steps = [
  {
    key: 'place',
    label: '顺着汉水找地方',
    items: [
      ['襄阳、樊城', '汉水在两城之间转弯。北岸是樊城，南岸是襄阳。'],
      ['南阳', '虚线标出陆路来向。南阳以南的平缓地带一直延伸到汉水岸边。'],
      ['郢州', '郢州在下游。从南边来的粮船沿汉水上溯，先过这里，再到襄阳。'],
      ['长江', '沿现代河道看到武汉。古今水口有变化，支流和湖泊也曾经改道。'],
    ],
  },
  { key: 'crossing', label: '对照四种情形', items: crossings },
  {
    key: 'campaign',
    label: '从南向北的两次尝试',
    items: [
      [
        '219年 · 关羽',
        '棕线那头的江陵在长江边，是关羽的后方。徐晃原先屯兵的宛，在今南阳，图上用绿线标出来。',
      ],
      [
        '1134年 · 岳飞',
        '岳飞收复郢州，进到襄阳，又拿回邓州。虚线表示战事推进的方向。鄂州是他后来驻军的地方。',
      ],
    ],
  },
  {
    key: 'blockade',
    label: '站在来援的船上',
    items: [
      ['沿河上行', '要从郢州一带送粮到襄阳，船要逆水向北走。'],
      ['下游筑堡', '两岸筑堡，水中筑台。灰色虚线表示接下来的船路受阻。图上只指下游一带。'],
      [
        '援军抵达',
        '宋军想从堡垒前面通过，先要应付蒙古军的水师。1269年夏天的这场战斗，守堡的一方赢了。',
      ],
    ],
  },
  {
    key: 'voyage',
    label: '船队和消息的先后',
    items: [
      ['上游进城', '张贵带头，张顺断后。两岸和水上都有人拦截，这一次接船的人还在城里。'],
      ['约定接应', '往下游送信的人到了郢州，又把回信带回襄阳。虚线标出消息来往的方向。'],
      [
        '东下遇阻',
        '张贵出发时，手上有约定的日期。到龙尾洲附近，接应的人却已退去。图上不标龙尾洲的具体遗址。',
      ],
    ],
  },
  {
    key: 'fall',
    label: '浮桥的最后几个月',
    items: [
      ['浮桥还在', '外来的援军很难闯进来，浮桥还把南北两城连在一起。'],
      ['元军断桥', '隔江消息还可以传，原本能够过桥的人马却过不去了。'],
      ['樊城失守', '正月，守樊城的牛富战死。北岸换了旗，襄阳独守。'],
      ['襄阳降元', '二月，吕文焕交城。就在这一年，元廷下令在襄阳造船。'],
    ],
  },
  {
    key: 'south',
    label: '顺流而下还要过几关',
    items: [
      ['襄阳', '船从这里出发，橙线只沿汉水画到郢州一带。'],
      ['郢州', '两座城夹河设防。元军另开旁边的水路，拖船绕过去。'],
      [
        '鄂州、汉阳',
        '两城所在的地方，汉水与长江交会。东下前先在这里站稳脚跟，后面的粮船才有接应。',
      ],
      ['长江', '蓝线是今天的河道。元军当时借别的水口入江，再向上游取鄂州、汉阳。'],
    ],
  },
]

export const xiangyangStory: StoryRenderer = ({
  scene,
  params,
  set,
  dark,
  expanded,
  inspect,
  go,
}) => {
  const { key, label, items } = steps[scene]
  const index = numberParam(params, key, 0, 0, items.length - 1)
  const fleet = scene === 1 && !!numberParam(params, 'fleet', 0, 0, 1)
  const city = (scene === 1 && !fleet) || scene === 5
  const mode = scene === 1 ? index : index === 0 ? 1 : 3
  const flat = !!numberParam(params, 'flat', 0, 0, 1)
  const position = numberParam(params, 'position', 50, 0, 100)
  const profile = scene === 0 && !!numberParam(params, 'profile', 0, 0, 1)
  const map = xiangyangMap(scene, index)
  const pick = (i: number) => set({ [key]: i })
  const [title, note] = items[index]
  const camera = scene === 0 || scene === 6
  const captions = [
    '南阳盆地南缘',
    '汉水上的粮船',
    '虚线示意方向',
    '从下游来援',
    '仍是顺流',
    '正月到二月',
    '走到长江',
  ]
  const caption = (
    <>
      <b>{title}</b>
      {
        [
          '蓝线 · 汉水和长江今道',
          index % 2 ? '粮船停在城外' : '粮船抵达襄阳',
          '两次向北用兵',
          '逆水向北',
          '消息和航行示意',
          '南宋 · 咸淳九年',
          '河道今貌',
        ][scene]
      }
    </>
  )
  return {
    stage: city ? (
      <div className="story-towns">
        <TwinCities mode={mode} fall={scene === 5 ? Math.max(0, index - 1) : 0} />
        <div className="stage-label">
          {scene === 1 ? '两岸示意 · ' + title : '1273年 · ' + title}
        </div>
      </div>
    ) : (
      <StoryMap
        region="xiangyang"
        {...{ ...map, flat, dark, expanded, inspect }}
        water={['han', 'yangtze']}
        label={captions[scene]}
        shortLabel="襄樊"
        picker={camera ? '地名' : undefined}
        onPick={camera ? (k) => pick(map.stops.findIndex((s) => s.key === k)) : undefined}
        section={
          profile
            ? { line: xiangyangSection, index: position, change: (position) => set({ position }) }
            : undefined
        }
        caption={caption}
        foot={84}
        shortFoot={56}
      />
    ),
    panel: (i) =>
      i !== scene ? null : (
        <div className="story-module">
          <Choices label={label} items={items.map((row) => row[0])} value={index} change={pick} />
          {scene === 1 && (
            <Choices
              label="跟着同一艘粮船"
              items={['看两城浮桥', '拉远看汉水']}
              value={Number(fleet)}
              change={(value) => set({ fleet: value || null })}
            />
          )}
          <p className="story-note" role="status">
            {scene === 1 && (
              <strong>
                {index % 2 ? '粮船受阻' : '粮船靠岸'} · {index >= 2 ? '桥断' : '桥通'}　
              </strong>
            )}
            {note}
          </p>
          {fleet && (
            <small>
              橙线跟着上游来船，灰虚线表示没能走完的水路。绿虚线沿汉水今道标到长江附近。受阻位置仅作示意。
            </small>
          )}
          {city ? (
            <small>
              城楼、旗色和桥面均为示意。
              {scene === 1
                ? '切换两条路的通断来比较，四种情形不按时间排序。'
                : '深绿旗表示宋军，红旗表示元军。'}
            </small>
          ) : (
            <MapMode
              flat={flat}
              set={set}
              profile={scene === 0 ? profile : undefined}
              profileLabel="看盆地东西的地形剖面"
              hint="剖面取在襄阳以北，沿北纬 32.21° 从西往东。移动滑块，对照汉水两侧的山地与低地。"
            />
          )}
          {scene === 6 && (
            <button className="story-primary" onClick={() => go(0, { profile: 1 })}>
              再看盆地剖面
            </button>
          )}
        </div>
      ),
    credits: (
      <>
        <RegionCredit factor={12} />
        <MapCredit />
        <SourceCredit path="regions/sources.html#xiangyang">
          山河纪绘制双城示意图和汉水流域地形图。
        </SourceCredit>
      </>
    ),
    cues: items.map((_, i) => ({ [key]: i })),
  }
}
