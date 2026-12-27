import { numberParam, type StoryRenderer } from './StoryReader'
import { StoryMap, MapCredit, type MapLine, type Bounds, type Position } from './StoryMap'
import { Choices, MapMode, RegionCredit, SourceCredit } from './StoryFields'
import type { Transect } from './regions'

const fanyang: Position = [116.36, 39.89]
const lingchang: Position = [114.55, 35.57]
const chenliu: Position = [114.35, 34.8]
const luoyang: Position = [112.45, 34.66]
const changan: Position = [108.94, 34.26]
const tong: Position = [110.3, 34.61]
const lingbao: Position = [110.77, 34.55]
const shan: Position = [111.2, 34.78]
const mawei: Position = [108.35, 34.36]
const chengdu: Position = [104.07, 30.66]
const lingwu: Position = [106.2, 37.98]
const fengxiang: Position = [107.4, 34.52]
const ye: Position = [114.38, 36.32]
const battle: Position = [114.33, 36.13]
const bridge: Position = [112.78, 34.91]
const yangzhou: Position = [119.43, 32.4]
const heyin: Position = [113.35, 34.97]
const mouth: Position = [110.29, 34.62]
const defile: Transect = {
  from: [110.65, 34.85],
  to: [110.65, 34.2],
  labels: ['北 · 河东', '南 · 秦岭'],
}

const tang = '#29604d'
const rebel = '#a24b30'
const grain = '#896020'

interface MapScene {
  key: string
  label: string
  prompt: string
  bounds: Bounds
  closeup?: Bounds
  stops: [name: string, point: Position, caption: string, note: string][]
  fixed?: [name: string, point: Position][]
  paths?: (index: number) => MapLine[]
}
function path(id: string, color: string, ...points: Position[]): MapLine {
  return { id, color, points, arrow: true }
}
const maps: MapScene[] = [
  {
    key: 'frontier',
    label: '北方三镇',
    prompt: '找一找三镇的治所',
    bounds: [107.7, 33.2, 121.8, 42.4],
    stops: [
      [
        '平卢',
        [120.44, 41.58],
        '营州 · 今辽宁朝阳一带',
        '起初，安禄山守的是东北边地。平卢军的治所在营州，离两京都远。',
      ],
      [
        '范阳',
        fanyang,
        '幽州 · 今北京一带',
        '从营州往西南，到燕山南麓就是范阳军的治所。顺着山前平地南下，往洛阳去，用不着翻太行山。',
      ],
      [
        '河东',
        [112.55, 37.87],
        '太原 · 太行山以西',
        '从范阳向西南，越过太行山，河东节度使驻在太原。安禄山兼领河东，手里的三镇就分处太行山两侧了。',
      ],
    ],
    fixed: [
      ['长安', changan],
      ['洛阳', luoyang],
    ],
  },
  {
    key: 'advance',
    label: '范阳至洛阳',
    prompt: '沿叛军进兵方向看',
    bounds: [111.5, 33.9, 117.5, 40.65],
    stops: [
      [
        '范阳',
        fanyang,
        '十一月 · 南下',
        '平卢远在东北，河东隔着山。安禄山亲率的大军从三镇当中的范阳出发。',
      ],
      [
        '灵昌',
        lingchang,
        '黄河古渡 · 今滑县一带',
        '《资治通鉴》记载，叛军用绳索把破船和草木拦在河中，夜里结冰，搭成了临时浮桥。唐代黄河下游和今天走向不同。',
      ],
      [
        '陈留郡',
        chenliu,
        '今开封一带 · 转向西',
        '过河以后，陈留太守举城投降。叛军顺着平地向西，迫近洛阳。',
      ],
      [
        '洛阳',
        luoyang,
        '十二月 · 东都失守',
        '从范阳到洛阳，大军始终走在太行山以东、以南。洛阳向西，黄河紧挨着南面的山，沿河通行的地方越来越少。',
      ],
    ],
    paths: (n) => [
      path('south', rebel, fanyang, [114.6, 37.8], lingchang),
      ...(n >= 2 ? [path('turn', rebel, lingchang, chenliu)] : []),
      ...(n >= 3 ? [path('west', rebel, chenliu, [113.4, 34.79], luoyang)] : []),
    ],
  },
  {
    key: 'pass',
    label: '潼关与灵宝',
    prompt: '出关前后，谁占着高处？',
    bounds: [109.98, 34.06, 111.47, 35.02],
    stops: [
      [
        '潼关',
        tong,
        '守关 · 西面通长安',
        '黄河从北向南，到潼关附近折向东。守军能借地势挡住从东面来的叛军，一出关却要沿这段窄路向东走。',
      ],
      [
        '灵宝',
        lingbao,
        '出关 · 唐军向东',
        '唐军在灵宝西原与崔乾祐交手。伏兵从南边的高处发起攻击。北面有黄河，后面还有大批唐军往前赶。',
      ],
      [
        '陕郡',
        shan,
        '失关 · 叛军向西',
        '长安原想让哥舒翰拿回陕郡。战败次日，崔乾祐向西攻克了潼关。',
      ],
    ],
    paths: (n) =>
      n === 0
        ? []
        : n === 1
          ? [path('sortie', tang, tong, lingbao)]
          : [path('seize', rebel, lingbao, tong)],
  },
  {
    key: 'flight',
    label: '马嵬分兵',
    prompt: '分头走的两支队伍',
    bounds: [103.2, 29.9, 109.95, 38.8],
    stops: [
      [
        '马嵬驿',
        mawei,
        '长安以西 · 今兴平一带',
        '玄宗向西走到马嵬时，太子还跟在身边。兵变以后，禁军也分成了两支。',
      ],
      [
        '成都',
        chengdu,
        '玄宗入蜀',
        '山道能把逃难的队伍引入蜀地，也会挡住从蜀地出来的兵。太子身边的人担心，万一栈道被烧，再想回来便难了。',
      ],
      [
        '灵武',
        lingwu,
        '太子北上',
        '李亨在灵武即位，成为唐肃宗。这里是朔方军的驻地，他可以从西北召集兵马，准备反攻长安。',
      ],
    ],
    fixed: [['长安', changan]],
    paths: (n) => [
      path('leave', tang, changan, mawei),
      ...(n >= 1
        ? [path('shu', '#775333', mawei, [107.18, 34.4], [106.65, 33.9], [106, 32.42], chengdu)]
        : []),
      ...(n >= 2 ? [path('north', tang, mawei, [107.8, 35.45], [106.4, 36], lingwu)] : []),
    ],
  },
  {
    key: 'recovery',
    label: '收复两京',
    prompt: '沿唐军反攻方向看',
    bounds: [106.92, 33.8, 113.16, 35.32],
    stops: [
      [
        '凤翔',
        fengxiang,
        '九月 · 从关中西部出发',
        '叛军把守长安，唐军还能在关中西部集结。唐肃宗派儿子李俶统兵，郭子仪率中军。',
      ],
      [
        '长安',
        changan,
        '香积寺北 · 夺回长安',
        '两军在长安西南交战。叛军骑兵企图绕到唐军背后，仆固怀恩引回纥兵截击。叛军败退，连夜撤出长安。',
      ],
      [
        '陕州',
        shan,
        '十月 · 过潼关向东',
        '回纥将领分兵沿南山搜伏。郭子仪的部队交战不利，叛军追下山，回纥兵从山上攻到叛军背后。',
      ],
      [
        '洛阳',
        luoyang,
        '东都收复 · 安庆绪北逃',
        '从东边赶来增援的洛阳守军也在陕州一带战败。唐军继续向东，安庆绪放弃洛阳，北渡黄河。',
      ],
    ],
    fixed: [['潼关', tong]],
    paths: (n) => [
      path('capital', tang, fengxiang, [108.78, 34.11], changan),
      ...(n >= 2 ? [path('east', tang, changan, tong, lingbao, shan)] : []),
      ...(n >= 3 ? [path('luo', tang, shan, luoyang)] : []),
    ],
  },
  {
    key: 'siege',
    label: '相州与河阳',
    prompt: '从围城到守桥',
    bounds: [110.85, 34.17, 115.23, 37],
    stops: [
      [
        '邺城',
        ye,
        '相州 · 史思明南来解围',
        '安庆绪退守的邺城在黄河以北。唐军原先面向城池，援军从北方来，战场移到城南的安阳河一带。',
      ],
      [
        '安阳河',
        battle,
        '两军溃散 · 唐军南退',
        '风沙里，两边都在退。红线向北，史思明的军队溃散。绿线向南，唐军一退就得担心身后的洛阳。',
      ],
      [
        '河阳',
        bridge,
        '抢占渡口 · 洛阳在南岸',
        '诸将一度打算放弃洛阳，退守蒲州、陕州。张用济说两地连年饥荒。郭子仪派五百骑兵抢先赶回河阳，张用济带五千步兵跟上，在两岸筑城。',
      ],
      [
        '陕州',
        shan,
        '杜甫西行 · 石壕村一带',
        '“三男邺城戍”，三个儿子去的是北面的邺城。“急应河阳役”，老妇提起的是唐军争夺的渡口。天亮了，杜甫只写下“独与老翁别”。',
      ],
    ],
    fixed: [['洛阳', luoyang]],
    paths: (n) =>
      n === 0
        ? [path('relief', rebel, [114.85, 36.95], ye)]
        : n === 1
          ? [
              path('retreat', rebel, battle, [115.03, 36.84]),
              path('south', tang, battle, [113.58, 35.36]),
            ]
          : n === 2
            ? [path('bridge', tang, battle, [113.58, 35.36], bridge)]
            : [path('poet', '#775333', luoyang, shan)],
  },
  {
    key: 'peace',
    label: '再争洛阳',
    prompt: '从河阳往北看',
    bounds: [111.78, 33.9, 117.2, 40.52],
    closeup: [112.22, 34.46, 113, 35.1],
    stops: [
      [
        '河阳',
        bridge,
        '759年 · 隔河争城',
        '洛阳在黄河南面。李光弼移兵河阳，依托两岸和河中的城垒作战。史思明占了洛阳，渡河的路上还有唐军。',
      ],
      ['洛阳', luoyang, '762年 · 再次收复', '史朝义在洛阳一带战败，向河北撤退。唐军一路北追。'],
      [
        '幽州',
        fanyang,
        '763年 · 河北诸将归降',
        '这里就是安禄山起兵的范阳。李怀仙归唐后仍在幽州带兵。再看南边的魏州和恒州，魏博的田承嗣、成德的李宝臣也各自掌握兵马。',
      ],
    ],
    fixed: [
      ['魏州', [115.15, 36.28]],
      ['恒州', [114.57, 38.15]],
    ],
    paths: (n) =>
      n === 0
        ? [path('keep', tang, luoyang, bridge)]
        : [path('flee', rebel, luoyang, [114.32, 36.44], [116.1, 38.4], [116.8, 39.42])],
  },
  {
    key: 'freight',
    label: '江淮运粮',
    prompt: '跟一袋米换船入关',
    bounds: [108.02, 31.6, 120.2, 35.84],
    stops: [
      [
        '扬州',
        yangzhou,
        '江船交给汴船',
        '来自江南的米，在扬州转上北行的船。船过淮水，再循汴河往西北行。',
      ],
      [
        '河阴',
        heyin,
        '汴船交给河船',
        '北上的船到了黄河边，船工把米卸下。接下来要逆黄河而上，熟悉三门一带险滩的船工接手。',
      ],
      [
        '渭口',
        mouth,
        '河船交给渭船',
        '渭水在潼关附近汇入黄河。来船要朝长安去，就得离开黄河，改走渭水。',
      ],
      [
        '长安',
        changan,
        '渭船入关 · 米进太仓',
        '从扬州到长安，米换过三回船。跑黄河的船不必再上渭水，卸完米，就能回去接下一船。',
      ],
    ],
    paths: (n) => [
      path(
        'canal',
        grain,
        yangzhou,
        [119.03, 33.56],
        [118.48, 33.11],
        [117.96, 33.48],
        [116.98, 33.63],
        [115.66, 34.4],
        chenliu,
        heyin,
      ),
      ...(n >= 2 ? [path('river', grain, heyin, [112, 35.02], [111.2, 34.82], mouth)] : []),
      ...(n >= 3 ? [path('wei', grain, mouth, [109.5, 34.5], changan)] : []),
    ],
  },
]

export const shihaoStory: StoryRenderer = ({ scene, params, set, dark, expanded, inspect }) => {
  const map = maps[scene]
  const which = numberParam(params, map.key, 0, 0, map.stops.length - 1)
  const pick = (index: number) => set({ [map.key]: index })
  const [name, , caption, note] = map.stops[which]
  const flat = !!numberParam(params, 'flat', 0, 0, 1)
  const profile = scene === 2 && !!numberParam(params, 'profile', 0, 0, 1)
  const position = numberParam(params, 'position', 34, 0, 100)
  return {
    stage: (
      <StoryMap
        {...{ flat, dark, expanded, inspect }}
        region="plains"
        detail="central"
        water={['yellow-upper', 'yellow', 'wei', 'yangtze', 'huai']}
        picker="地名"
        bounds={which === 0 && map.closeup ? map.closeup : map.bounds}
        label={map.label}
        shortLabel="战局"
        onPick={(k) => pick(map.stops.findIndex(([name]) => name === k))}
        stops={[
          ...map.stops.map(([name, point], i) => ({
            key: name,
            point,
            name,
            selected: which === i,
            focus: scene === 1 && (point === chenliu || point === lingchang),
          })),
          ...(map.fixed ?? []).map(([name, point]) => ({
            key: name,
            point,
            name,
            fixed: true,
            focus: point === luoyang && scene === 5,
          })),
        ]}
        lines={map.paths?.(which)}
        section={
          profile
            ? { line: defile, index: position, change: (position) => set({ position }) }
            : undefined
        }
        caption={
          <>
            <b>{name}</b>
            {caption}
          </>
        }
        foot={84}
        shortFoot={58}
      />
    ),
    panel: (i) =>
      i !== scene ? null : (
        <div className="story-module">
          <Choices
            label={map.prompt}
            items={map.stops.map(([name]) => name)}
            value={which}
            change={pick}
          />
          <p className="story-note" role="status">
            {note}
          </p>
          <MapMode
            flat={flat}
            set={set}
            profile={scene === 2 ? profile : undefined}
            profileLabel="看灵宝以西的地形剖面"
            hint="沿东经110.65°向南，拖动滑块找出黄河低地和南面的山。剖面采用现代地形，不能据此量出唐代道路的宽度。"
          />
        </div>
      ),
    credits: (
      <>
        <RegionCredit factor={28} coastal detail={11} />
        <MapCredit />
        <SourceCredit path="regions/sources.html#southward">
          山河纪制图。蓝线取部分河道今貌，黄河下游改道频繁，图中略去。箭头只表示行进方向。
        </SourceCredit>
      </>
    ),
    cues: map.stops.map((_, i) => (scene === 2 ? { pass: i, profile: null } : { [map.key]: i })),
  }
}
