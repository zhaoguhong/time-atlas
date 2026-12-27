import assert from 'node:assert/strict'
import { readFile, writeFile } from 'node:fs/promises'
import { format } from 'prettier'

const args = process.argv.slice(2)
assert(
  args.every((arg) => arg === '--write'),
  'Only --write is supported',
)
const coverage = JSON.parse(await readFile('public/data/coverage.json', 'utf8'))
const path = 'README.md'
const readme = await readFile(path, 'utf8')
const block = /<!-- coverage:start -->[\s\S]*?<!-- coverage:end -->/
assert(block.test(readme), 'README coverage markers are missing')
const { total, curatedIntroductions, basicRecords } = coverage.people
const people =
  curatedIntroductions === total && basicRecords === 0
    ? `${total} 位，均有编辑介绍`
    : `${total} 位，其中 ${curatedIntroductions} 份有编辑介绍、${basicRecords} 份为基础身份记录`
const section = `<!-- coverage:start -->

| 内容 | 当前收录 |
| --- | --- |
| 历史事件 | ${coverage.events.total} 个，其中中国之外的事件 ${coverage.events.world} 个 |
| 人物 | ${people} |
| 朝代与政权档案 | 中国 ${coverage.dynasties.total} 个、世界 ${coverage.worldPolities.total} 个 |
| 历史专题 | ${coverage.topics.total} 篇文章，${coverage.topics.series} 个系列，${coverage.topics.stories} 部独立互动共 ${coverage.topics.storyScenes} 幕 |
| 专题史事 | 导读收录 ${coverage.topics.uniqueRelatedEvents} 则，连同文中地图共 ${coverage.topics.uniqueEvents} 则（均已去重） |
| 地点档案 | ${coverage.places.total} 个，地图地名标签 ${coverage.places.labels} 个 |
| 已核对活动年谱 | ${coverage.journeys.people} 位人物，共 ${coverage.journeys.nodes} 条活动记录 |

统计依据为 ${coverage.generatedAt.slice(0, 10)} 生成的[覆盖清单](public/data/coverage.json)。人物介绍详略不一，只有能独立核对的活动记录才收入年谱。各地区和时代的收录深度也有差异。

<!-- coverage:end -->`
const formatted = (await format(section, { parser: 'markdown' })).trim()
const next = readme.replace(block, formatted)
if (args.includes('--write')) {
  if (next !== readme) await writeFile(path, next)
  console.log('README coverage synchronized.')
} else {
  assert.equal(
    next,
    readme,
    'README coverage is stale. Run npm run data:docs after updating coverage.',
  )
  console.log('README coverage matches coverage.json.')
}
