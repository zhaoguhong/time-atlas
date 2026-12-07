import { kangxiViews } from '../data/qing-rulers'
import type { ReadingCatalog } from '../data/expand-catalog'
import { journeyByPerson } from '../data/journeys'
import { normalizeSearchText } from './search-text'

const roster = {
  type: 'rulers' as const,
  id: 'qing',
  title: '查看清朝历代皇帝',
  sub: '按承继顺序，从努尔哈赤到溥仪',
  rank: 0.5,
}
export function createSearchActions(personById: ReadingCatalog['personById']) {
  const journeyNames = new Map<string, Set<string>>()
  for (const id of journeyByPerson.keys()) {
    const person = personById.get(id)!
    for (const name of [person.name, person.courtesy, ...(person.aliases ?? [])]) {
      if (!name) continue
      const key = normalizeSearchText(name)
      const ids = journeyNames.get(key) ?? new Set()
      ids.add(id)
      journeyNames.set(key, ids)
    }
  }
  function journeyResult(id: string, rank: number) {
    return {
      type: 'journey' as const,
      id,
      title: '在地图上看' + personById.get(id)!.name + '的行迹',
      sub: journeyByPerson.get(id)!.nodes.length + ' 条已核对的活动记录',
      rank,
    }
  }

  function searchActions(query: string) {
    const q = normalizeSearchText(query)
      .replace(/^(?:请问|我想知道|我想看)/, '')
      .replace(/[？?。！!]+$/, '')
    if (!q) return []
    const qing = q.match(/^(?:清朝|清代|大清)(?:的)?(.*)$/)
    if (qing) {
      const question = qing[1]
      if (!question) return [roster]
      const role = question.match(/^(.*?)(?:皇帝|君主)(.*)$/)
      if (role) {
        const before = /^(?:都有哪几位|都?有哪些|一共有几位|有几位|有多少位|历代|历任|所有|全部)?$/
        const after =
          /^(?:都有谁|都?有哪些|都有哪几位|有谁|顺序|列表|名单|次序|有几位|有多少位|一览表|一览)?$/
        if (before.test(role[1]) && after.test(role[2])) return [{ ...roster, rank: -1 }]
        return [
          {
            type: 'dynasty' as const,
            id: 'qing',
            title: '清朝',
            sub: '相关政权档案 · 存续年代、都城与同时期大事',
            rank: 3,
          },
        ]
      }
    }
    if (/^康熙(?:帝)?(?:在位时|时期)(?:的世界|世界发生了什么)$/.test(q))
      return [{ type: 'view' as const, id: 'kangxi-world', ...kangxiViews.world, rank: -1 }]
    if (/^康熙(?:帝)?(?:第一次|首次)南巡去了哪(?:里|儿|些地方)$/.test(q))
      return [{ type: 'view' as const, id: 'kangxi-first-tour', ...kangxiViews.tour, rank: -1 }]
    const journey = q.match(
      /^(.+?)(?:的)?(?:都?去过哪(?:里|儿|些地方)|到过哪(?:里|儿|些地方)|行迹|足迹|年谱|游历路线)$/,
    )
    const ids = journeyNames.get(journey?.[1] ?? q)
    return Array.from(ids ?? [], (id) => journeyResult(id, journey ? -1 : 0.5))
  }

  const suggestedSearchActions = [
    { ...roster, title: '清朝有哪些皇帝？' },
    { ...journeyResult('sushi', 0), title: '苏轼去过哪里？' },
  ]
  return { searchActions, suggestedSearchActions }
}
