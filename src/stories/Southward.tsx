import { numberParam, type StoryRenderer } from './StoryReader'
import { Choices, MapMode, RegionCredit, SourceCredit } from './StoryFields'
import { StoryMap, MapCredit } from './StoryMap'
import {
  southwardMap,
  campaignOverlay,
  plainsWater,
  campaigns,
  districts,
} from './southward-geography'
import { qinlingSection } from './regions'

const scenes = [
  {
    key: 'focus',
    heading: '山川与平原',
    prompt: '换个地方看山势',
    items: [
      [
        '远看山川',
        '西边的高原到了东边，渐渐让位给盆地、丘陵和平原。蓝线标出今天的长江、黄河等部分河段。',
        '现代地形与河流',
      ],
      [
        '洛阳以东',
        '洛阳往东，黄河两岸的山地渐渐让开。平原从燕山脚下一直伸到淮河流域。',
        '从山间走向平原',
      ],
      [
        '关中以南',
        '长安往南过秦岭，才到汉水流域。大车从平原开到这里，路便难走了。',
        '关中和汉中之间是秦岭',
      ],
      [
        '长江上下游',
        '从建业往西，穿过三峡就到了巴蜀。橙线沿今天的长江示意顺水东下的方向。',
        '船顺水往东，开向建业',
      ],
    ],
  },
  {
    key: 'district',
    heading: '西晋六郡',
    prompt: '选一个郡',
    items: districts.map((d) => [d.name, d.detail, '']),
  },
  {
    key: 'base',
    heading: '田、粮仓和造船场',
    prompt: '看出兵前的准备',
    items: [
      [
        '许县屯田',
        '196年，曹操在许县附近招人种田。往南到江陵，路上还隔着一条汉水。',
        '196年 · 曹操屯田',
      ],
      [
        '襄阳积粮',
        '羊祜让吴军撤去一处威胁晋军的驻防，就有余力减下守兵，在更靠近江陵的地方种粮。',
        '269年起 · 羊祜守襄阳',
      ],
      [
        '蜀地造船',
        '魏军灭蜀汉以后，巴蜀落到魏、晋手中。晋军在长江上游有了木料和造船的人手。',
        '263年后 · 从巴蜀可以入峡',
      ],
      [
        '楼船下峡',
        '王濬在上游造的船一开动，吴军既要防北岸来兵，也要防西边来的船。橙线沿现代河道标出三峡以东的一段。',
        '280年 · 沿江顺水东下',
      ],
    ],
  },
  {
    key: 'horses',
    heading: '从牧场到渡口',
    prompt: '换一处地方看骑兵',
    items: [
      [
        '并州移牧',
        '《魏书》写到北魏从河西移马到并州放牧，再逐渐向南转。这里只标并州大致方位，史书没有列出一路上的牧场。',
        '北魏 · 让马适应水土',
      ],
      [
        '河阳备马',
        '黄河以北的河阳离洛阳很近。朝廷把一批战马养在这里，是为京师有事时就近取用。',
        '北魏 · 洛阳附近的牧场',
      ],
      [
        '退回赤壁',
        '回到比北魏早几百年的赤壁之战。冷天缺草，眼前还有大江。周瑜算的正是北军到了这里还能用上多少骑兵。',
        '208年 · 江边缺草',
      ],
    ],
  },
  {
    key: 'campaign',
    heading: '三场江上战事',
    prompt: '比较三个战场',
    items: campaigns.map(([name, before, after], i) => [
      name,
      before + after,
      ['火船从南岸逼近北岸', '晋军顺江东下', '两路隋军分别渡江'][i],
    ]),
  },
  {
    key: 'north',
    heading: '两次北伐',
    prompt: '从长安看到大都',
    items: [
      [
        '417年取长安',
        '王镇恶的水军从黄河转入渭水。橙线沿今天的渭水示意往西去长安的方向。',
        '逆渭水西上',
      ],
      [
        '418年失关中',
        '夏军分守青泥、潼关，晋军将领互相残杀。刘义真离开长安后，撤退的车队在青泥一带被追上。',
        '城外两处要道被扼住',
      ],
      [
        '1363年回应天',
        '徐达在鄱阳湖刚赢了一仗，就被朱元璋派回应天，提防东面的张士诚。四年后，徐达攻取了张士诚的平江。',
        '从鄱阳湖赶回应天',
      ],
      [
        '1368年向西',
        '徐达拿下山东一带，又从济宁带船往西攻取汴梁、洛阳，直到潼关。元军退向西边，大都少了援兵。',
        '从山东打到潼关',
      ],
      [
        '1368年向北',
        '到了临清，傅友德开路，顾时疏河。大军在直沽架设浮桥，水陆并进，攻下通州。元顺帝北走，徐达进了大都。',
        '从临清水陆并进',
      ],
    ],
  },
] as const

const amount = (i: number, m: number) =>
  m ? districts[i].counties + ' 县' : districts[i].households.toLocaleString('zh-CN') + ' 户'

export const southwardStory: StoryRenderer = ({
  scene,
  params,
  set,
  dark,
  expanded,
  inspect,
  go,
}) => {
  const { key, heading, prompt, items } = scenes[scene]
  const index = numberParam(params, key, 0, 0, items.length - 1)
  const measure = numberParam(params, 'measure', 0, 0, 1)
  const flat = !!numberParam(params, 'flat', 0, 0, 1)
  const position = numberParam(params, 'position', 46, 0, 100)
  const profile = scene === 0 && !!numberParam(params, 'profile', 0, 0, 1)
  const overlay = scene === 4 && !!numberParam(params, 'overlay', 0, 0, 1)
  const map = overlay ? campaignOverlay(index) : southwardMap(scene, index, measure, profile)
  const pick = (i: number) => set(scene === 0 ? { focus: i, profile: null } : { [key]: i })
  const [title, note, legend] = items[index]
  return {
    stage: (
      <StoryMap
        region="plains"
        detail="central"
        {...map}
        {...{ flat, dark, expanded, inspect }}
        water={plainsWater}
        label={heading}
        shortLabel={['山川', '六郡', '屯田与造船', '战马', '长江', '北伐'][scene]}
        picker={scene === 1 ? '郡名' : undefined}
        onPick={
          scene === 1 ? (name) => pick(districts.findIndex((d) => d.name === name)) : undefined
        }
        section={
          profile
            ? { line: qinlingSection, index: position, change: (position) => set({ position }) }
            : undefined
        }
        caption={
          <>
            <b>{title}</b>
            {scene === 1
              ? amount(index, measure) + ' · 圆面积表示' + (measure ? '县数' : '户数')
              : legend}
          </>
        }
        foot={84}
        shortFoot={56}
      />
    ),
    panel: (i) =>
      i !== scene ? null : (
        <div className="story-module">
          {scene === 1 ? (
            <>
              <Choices
                label="圆的面积表示"
                items={['登记户数', '所辖县数']}
                value={measure}
                change={(measure) => set({ measure })}
              />
              <div className="story-rows" role="group" aria-label={prompt}>
                {districts.map(({ name }, n) => (
                  <button
                    key={name}
                    type="button"
                    aria-pressed={n === index}
                    onClick={() => pick(n)}
                  >
                    <span>{name}</span>
                    <b>{amount(n, measure)}</b>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <Choices
              label={prompt}
              items={items.map((item) => item[0])}
              value={index}
              change={pick}
            />
          )}
          {scene === 4 && (
            <Choices
              label="从三峡一直看到京口"
              items={['看一处战场', '三战同图']}
              value={Number(overlay)}
              change={(value) => set({ overlay: value || null })}
            />
          )}
          <p className="story-note" role="status">
            {overlay && (
              <strong>
                {
                  [
                    '先找赤壁。两军隔江相对，黄盖送去一封降书，让北岸的曹军放松了戒备。',
                    '顺着王濬的船往东看。船从三峡出来，还得越过吴军拦在水里的铁链。',
                    '把目光留在吴国旧都。如今这里叫建康。两处渡口，一处在城西南，一处在城东北。',
                  ][index]
                }{' '}
              </strong>
            )}
            {scene === 1 && (
              <strong>
                {title} · {amount(index, measure)}　
              </strong>
            )}
            {overlay ? campaigns[index][2] : note}
          </p>
          {scene === 1 && (
            <small>
              据《晋书》卷十四、十五《地理志》。每郡取一点示位，圆只比数量。各郡面积不同，户籍也有漏登。不能用这六个数推算南北人口密度或粮食产量。
            </small>
          )}
          {scene === 4 && (
            <>
              <small>
                {overlay
                  ? '同一比例下，橙线是所选年份，灰线是另外两次战事。渡口相距很近，可切回单场放大看。'
                  : '单场地图随年份缩放。'}
                赤壁只标大致战区。箭头示意来向，沿江航线取长江今道。
              </small>
              {overlay && (
                <button className="story-primary" onClick={() => go(5, { north: 3 })}>
                  换到北伐，徐达为什么先往西？
                </button>
              )}
            </>
          )}
          <MapMode
            flat={flat}
            set={
              scene === 0
                ? (values) => set(values.profile === 1 ? { ...values, focus: 2 } : values)
                : set
            }
            profile={scene === 0 ? profile : undefined}
            profileLabel="看穿过秦岭的地形剖面"
            hint="沿东经108.9°从关中往南。拖动图下的滑块，从平地走进秦岭。"
          />
          {scene === 5 && (
            <button className="story-primary" onClick={() => go(4, { campaign: 1, overlay: null })}>
              再看王濬的船往哪边走
            </button>
          )}
        </div>
      ),
    credits: (
      <>
        <RegionCredit factor={28} coastal detail={11} />
        <MapCredit />
        <SourceCredit path="regions/sources.html#southward">
          山河纪制图。只绘部分现代河段，黄河下游历代屡次改道，图上略去。
        </SourceCredit>
      </>
    ),
    cues:
      scene === 1
        ? [
            { district: 0, measure: 0 },
            { district: 1, measure: 0 },
            { district: 1, measure: 1 },
            { district: 2, measure: 0 },
            { district: 3, measure: 0 },
          ]
        : items.map((_, i) => (scene === 0 ? { focus: i, profile: null } : { [key]: i })),
  }
}
