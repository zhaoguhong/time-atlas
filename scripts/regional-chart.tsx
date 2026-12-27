import { GuanzhongMap } from '../src/components/GuanzhongMap'
import { createRoot } from 'react-dom/client'
import { StoryMap } from '../src/stories/StoryMap'
import { southwardMap, plainsWater } from '../src/stories/southward-geography'
import { sichuanMap, sichuanWater } from '../src/stories/sichuan-geography'
import { xiangyangMap } from '../src/stories/xiangyang-geography'
import { TwinCities } from '../src/components/TwinCities'
import '../src/stories/stories.css'

const name = location.search.slice(1)
function Figure() {
  if (name === 'guanzhong-luoyang') return <GuanzhongMap mode="luoyang" />
  if (name === 'guanzhong-old-road') return <GuanzhongMap mode="old-road" />
  if (name === 'guanzhong-relay') return <GuanzhongMap mode="relay" />
  if (name.endsWith('-portrait')) {
    const region =
      name === 'plains-portrait' ? 'plains' : name === 'sichuan-portrait' ? 'sichuan' : 'xiangyang'
    const map =
      region === 'plains'
        ? southwardMap(0, 3)
        : region === 'sichuan'
          ? sichuanMap(2, 2)
          : xiangyangMap(0, 2)
    return (
      <>
        <style>
          {
            '.story-map .stage-label,.story-pin span,.story-cartography>g[opacity]:not([stroke-linejoin]){display:none}'
          }
        </style>
        <StoryMap
          region={region}
          {...map}
          label=""
          expanded
          water={region === 'plains' ? plainsWater : sichuanWater}
          stops={map.stops.filter(({ key }) => key !== 'mouth')}
          bounds={
            region === 'plains'
              ? [104, 25, 118.5, 38]
              : region === 'sichuan'
                ? [103.88, 30.24, 107, 33.49]
                : [111.1, 30.42, 113.35, 33.12]
          }
        />
      </>
    )
  }
  if (name.endsWith('-cover')) {
    const region =
      name === 'plains-cover' ? 'plains' : name === 'sichuan-cover' ? 'sichuan' : 'xiangyang'
    const map =
      region === 'plains'
        ? southwardMap(0, 0)
        : region === 'sichuan'
          ? sichuanMap(0, 0)
          : xiangyangMap(0, 1)
    return (
      <>
        <style>
          {'.story-map .stage-label,.story-pin span,.story-cartography>g[opacity]{display:none}'}
        </style>
        <StoryMap
          region={region}
          {...map}
          label=""
          expanded
          water={region === 'plains' ? plainsWater : sichuanWater}
          stops={region === 'xiangyang' ? map.stops : []}
          lines={[]}
          bounds={
            region === 'plains'
              ? [86, 20, 124, 44]
              : region === 'sichuan'
                ? [102.46, 28.75, 110.42, 33.56]
                : [109.05, 30.4, 113.82, 33.18]
          }
        />
      </>
    )
  }
  if (name.startsWith('plains-')) {
    const plans = {
      'plains-basins': [0, 0, '从高原到平原'],
      'plains-east': [4, 1, '280 年 · 从三峡到建业'],
      'plains-households': [1, 0, '《晋书》六郡 · 圆面积表示户数'],
      'plains-north': [5, 3, '1368 年 · 向西与向北'],
    } as const
    const [scene, step, label] = plans[name as keyof typeof plans]
    const map = southwardMap(scene, step)
    if (name === 'plains-north') {
      const north = southwardMap(5, 4)
      map.stops.push(...north.stops.filter((s) => s.key !== 'dadu'))
      map.lines.push(...north.lines)
    }
    return <StoryMap region="plains" {...map} expanded label={label} water={plainsWater} />
  }
  if (name.startsWith('sichuan-')) {
    const basin = name === 'sichuan-basin',
      detour = name === 'sichuan-detour'
    const index = basin ? 0 : detour ? 2 : 3
    const map = sichuanMap(index, basin ? 0 : 2)
    return (
      <StoryMap
        region="sichuan"
        {...map}
        expanded
        label={basin ? '四川盆地与长江上游' : detour ? '263 年 · 剑阁以西' : '930 年 · 从遂州回援'}
        water={sichuanWater}
        bounds={
          basin
            ? [102.46, 28.75, 110.42, 33.56]
            : detour
              ? [103.06, 30.34, 108.12, 33.37]
              : [102.76, 30.09, 107.35, 32.9]
        }
      />
    )
  }
  if (name === 'xiangyang-bridge') return <TwinCities mode={0} />
  const basin = name === 'xiangyang-basin'
  const map = basin ? xiangyangMap(0, 1) : xiangyangMap(4, 0)
  return (
    <StoryMap
      region="xiangyang"
      {...map}
      expanded
      label={basin ? '南阳盆地与汉水' : '1272 年 · 来自上游的船队'}
      water={['han', 'yangtze']}
      bounds={basin ? [110.26, 30.16, 115.1, 33.22] : [110.2, 30.9, 113.9, 32.62]}
    />
  )
}
createRoot(document.getElementById('chart')!).render(
  <main className="story-page" style={{ display: 'block', position: 'relative' }}>
    <style>
      {
        '.story-screen .stage-tools{display:none}.story-map .stage-label{top:15px;left:15px;font-size:15px;}.story-map .story-pin span{font-size:13px;}'
      }
    </style>
    <div className="story-screen" style={{ position: 'absolute', inset: 0, gridArea: 'auto' }}>
      <Figure />
    </div>
  </main>,
)
