import { numberParam, type StoryRenderer } from './StoryReader'
import { Choices, MapMode, RegionCredit, SourceCredit } from './StoryFields'
import { StoryMap, MapCredit } from './StoryMap'
import { sichuanMap, sichuanWater, outcomes, passPlaces, passQuestions } from './sichuan-geography'
import { sichuanSection } from './regions'

const scenes = [
  {
    key: 'basin',
    heading: '山水之间',
    legend: '现代地形和河道',
    items: [
      ['成都', '在地图上往西北看，成都平原靠着山。从山里流出来的岷江给许多田地送水。'],
      ['都江堰', '这里是岷江出山的地方。山口下游的成都平原上，分水的渠道一直修到田间。'],
      ['汉中', '北面来的军队，常先在汉中一带集中。绿虚线经剑门指向成都，示意金牛道的大方向。'],
      ['三峡', '沿着长江逆水西去，还可以从东边进盆地。橙线借今天的河道，指向上游的重庆。'],
      ['重庆', '长江到这里接纳了从北边流来的嘉陵江。两条河在图上都用蓝色表示。'],
    ],
  },
  {
    key: 'invite',
    heading: '请来的援军',
    legend: '从涪县到葭萌',
    items: [
      ['汉中的威胁', '刘璋担心曹操占领汉中后接着南下。虚线指向他想防守的一面。'],
      ['到涪县相迎', '刘璋从成都来会刘备，交给他更多兵马。涪县在今天绵阳一带。'],
      ['驻兵葭萌', '葭萌在今广元昭化，距汉中比成都近。刘备在这里经营人心。'],
      ['回兵成都', '刘备掉头往南。另一路从荆州溯江西上，图中只画峡江到今重庆一段。'],
    ],
  },
  {
    key: 'wei',
    heading: '263年 · 关口和后方',
    legend: '绿线是钟会，棕线是邓艾',
    items: [
      ['姜维守关', '钟会从汉中往南打到剑阁。路越走越远，粮食越来越难运。'],
      ['邓艾进山', '阴平在今甘肃文县一带。江由在今平武县，守将马邈向魏军投降。'],
      ['逼近涪县', '涪县在剑阁身后。姜维若回兵救援，钟会就能沿大路前进。'],
      ['成都请降', '诸葛瞻从涪县退到绵竹，战败身亡。灰线连的是传出降令的成都和姜维原先守的剑阁。'],
    ],
  },
  {
    key: 'later',
    heading: '930年 · 谁先赶到',
    legend: '绿线为蜀地军队，棕线为后唐军',
    items: [
      ['围攻遂州', '孟知祥派兵围住了后唐守将夏鲁奇。遂州在盆地里面，位置比剑门靠南得多。'],
      [
        '前锋破关',
        '后唐军翻山回袭拿下剑门。前锋又一度打进剑州，主力却没能马上跟过来。放大地图看关与城的位置。',
      ],
      ['赵廷隐回援', '孟知祥从遂州抽出一万人。等石敬瑭赶来，赵廷隐已在剑州布好阵势。'],
      ['后唐退兵', '次年正月遂州失守。石敬瑭又一次进兵不利，先回到剑门，后来撤军。'],
    ],
  },
  {
    key: 'song',
    heading: '964年至965年 · 两路进军',
    legend: '陆路方向与长江今道',
    items: [
      ['分路伐蜀', '一支军队从北面入蜀，另一支由东边的归州进峡。图上只画沿江的一段水路。'],
      ['利州取粮', '王全斌夺取利州，有了存粮。面前是主力要走的剑门大道。'],
      [
        '分兵绕关',
        '宋军另派一支兵从来苏搭桥绕往关南，王昭远后撤。虚线标主力来向，小路和渡口的位置未在图上标出。',
      ],
      ['先到成都', '王全斌进了成都，从峡路上来的军队还要十多天才到。橙线标出沿长江上溯的方向。'],
    ],
  },
  { key: 'contest', heading: '同一张图，换个年份', legend: '虚线标出进军方向', items: outcomes },
] as const

export const sichuanStory: StoryRenderer = ({
  scene,
  params,
  set,
  dark,
  expanded,
  inspect,
  go,
}) => {
  const { key, heading, legend, items } = scenes[scene]
  const index = numberParam(params, key, 0, 0, items.length - 1)
  const flat = !!numberParam(params, 'flat', 0, 0, 1)
  const position = numberParam(params, 'position', 72, 0, 100)
  const profile = scene === 0 && !!numberParam(params, 'profile', 0, 0, 1)
  const question = scene === 5 ? passQuestions[index] : undefined
  const places = question ? passPlaces[index] : []
  const guess = places.find((p) => p.key === params.get('guess'))?.key
  const revealed = question && guess === question.answer
  const map = sichuanMap(scene, index, guess ?? '')
  const pick = (i: number) => set(scene === 5 ? { contest: i, guess: null } : { [key]: i })
  const [title, note] = items[index]
  return {
    stage: (
      <StoryMap
        region="sichuan"
        {...map}
        {...{ flat, dark, expanded, inspect }}
        water={sichuanWater}
        label={heading}
        shortLabel={['四川盆地', '刘备入蜀', '263年', '930年', '宋军入蜀', '剑门'][scene]}
        picker={scene === 0 || question ? '地名' : undefined}
        onPick={
          question
            ? (guess) => set({ guess })
            : scene === 0
              ? (name) => pick(map.stops.findIndex((s) => s.key === name))
              : undefined
        }
        section={
          profile
            ? { line: sichuanSection, index: position, change: (position) => set({ position }) }
            : undefined
        }
        caption={
          <>
            <b>{title}</b>
            {question ? (revealed ? question.result : question.ask) : legend}
          </>
        }
        foot={84}
        shortFoot={56}
      />
    ),
    panel: (i) =>
      i !== scene ? null : (
        <div className="story-module">
          <Choices
            label={scene === 0 ? '从成都向四周看' : scene === 5 ? '比较剑门的得失' : '按先后看战局'}
            items={items.map((item) => item[0])}
            value={index}
            change={pick}
          />
          {question && (
            <Choices
              label={question.prompt}
              items={places.map((p) => p.name)}
              value={places.findIndex((p) => p.key === guess)}
              change={(i) => set({ guess: places[i].key })}
            />
          )}
          <p className="story-note" role="status">
            {question && !revealed
              ? guess
                ? question.hint
                : '在图上或上面三个地名里选一处。'
              : note}
          </p>
          {question && (
            <div className="choice-row">
              <button
                type="button"
                onClick={() => set({ guess: revealed ? null : question.answer })}
              >
                {revealed ? '回到关前再试' : '直接看战局'}
              </button>
            </div>
          )}
          <MapMode
            flat={flat}
            set={set}
            profile={scene === 0 ? profile : undefined}
            profileLabel="看岷山到成都的地形剖面"
            hint="剖面沿东经104.07°向南穿过成都。将滑块移到距起点约297公里处，就到了成都附近。"
          />
          {scene === 5 && (
            <button
              className="story-primary"
              onClick={() => go(index + 2, { [scenes[index + 2].key]: 0 })}
            >
              重看{title}的战局
            </button>
          )}
        </div>
      ),
    credits: (
      <>
        <RegionCredit factor={11} />
        <MapCredit />
        <SourceCredit path="regions/sources.html#sichuan">
          山河纪绘制四川盆地和剑门地形图，各条虚线只表示方向。
        </SourceCredit>
      </>
    ),
    cues: question
      ? passQuestions.flatMap(({ answer }, contest) => [
          { contest, guess: null },
          { contest, guess: answer },
        ])
      : items.map((_, i) => ({ [key]: i })),
  }
}
