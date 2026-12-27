import { dispatchLedger, monthlyCargo, type DispatchPlan } from './grain'
import { storyParams } from '../lib/story-position'
import { storyUrl } from '../data/topic-stories'
import { topicExperiments } from '../data/topic-experiments'

export const conditions = ['正常通航', '运河枯水', '运河停航', '海运停航']

export function readDispatch(params: URLSearchParams) {
  function amount(key: string, fallback: number, min: number, max: number) {
    const value = params.get(key)?.trim()
    const n = Number(value)
    return value && Number.isInteger(n) && n >= min && n <= max ? n : fallback
  }
  // Older links used the presence of a disruption length to open the six-month ledger.
  const duration = amount('months', 0, 1, 3)
  const span = params.get('span')
  const halfYear = span === '6' || (span !== '1' && duration > 0)
  const plan: DispatchPlan = {
    demand: amount('need', 10, 4, 14),
    quota: amount('sea', 3, 0, monthlyCargo),
    transfer: amount('transfer', 9, 2, monthlyCargo),
    closure: amount('closure', 1, 0, 3),
    span: halfYear ? 6 : 1,
    months: duration || 3,
    reserve: amount('reserve', 15, 0, 84),
    relief: amount('relief', 0, 0, 3),
  }
  const log = dispatchLedger(plan)
  const month = amount('month', plan.months, 1, 6)
  const entry = log.entries[halfYear ? month - 1 : 0]
  const label = halfYear
    ? '第' + month + '个月 · ' + (entry.reopened ? '恢复通航' : conditions[entry.condition])
    : '假设运量 · ' + conditions[entry.condition]
  return { ...plan, ...log, halfYear, month, entry, label }
}
export type Account = ReturnType<typeof readDispatch>

export function transferLesson(params: URLSearchParams) {
  const via = new URLSearchParams(params)
  via.set('scene', '5')
  return (
    import.meta.env.BASE_URL +
    topicExperiments.grain.path +
    '?via=' +
    encodeURIComponent(via.toString())
  )
}

// The inline lesson can also be opened with a reading link from the story.
// Only offer a return to the ledger from the independent experiment.
export function incomingLedger() {
  if (!location.pathname.startsWith(import.meta.env.BASE_URL + topicExperiments.grain.path)) return
  const via = new URLSearchParams(location.search).get('via')
  if (!via || via.length > 2048) return
  const params = storyParams('grand-canal', via)
  if (params.get('scene') !== '5') return
  params.delete('scene')
  return { account: readDispatch(params), back: storyUrl('grand-canal', 5, params.toString()) }
}
