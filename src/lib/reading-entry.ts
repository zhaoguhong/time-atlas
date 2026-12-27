import routes from '../data/generated/question-routes.json'
import { questionLink } from './question-link'

const base = import.meta.env.BASE_URL

function resolveStep(value: unknown) {
  if (typeof value !== 'string') return
  const match = /^([a-z]+)\.([1-9]\d?)$/.exec(value)
  if (!match || !Object.hasOwn(routes, match[1])) return
  const id = match[1] as keyof typeof routes
  const index = Number(match[2]) - 1
  const route = routes[id]
  const current = route.steps[index]
  if (!current) return
  return { id, index, route, current }
}

// Preserve native fragments, including the text-only edition. Navigation
// context is local to this history entry and never part of a copied article URL.
function captureReadingEntry() {
  if (!location.search) return
  const url = new URL(location.href)
  const guide = url.searchParams.get('guide')
  const hash = url.searchParams.get('via')
  const paragraph = /^#topic-paragraph-(\d+)$/.exec(url.hash)
  const state = { ...history.state }
  if (guide) {
    url.searchParams.delete('guide')
    const step = resolveStep(guide)
    if (step && base + step.current.href === url.pathname + url.search + url.hash)
      state.questionStep = guide
  } else if (hash && paragraph && /^topics\/[a-z0-9-]+\/$/.test(url.pathname.slice(base.length))) {
    url.searchParams.delete('via')
    if (hash.length <= 2048)
      state.storyEntry = { path: url.pathname, paragraph: Number(paragraph[1]), hash }
  } else return
  history.replaceState(state, '', url)
}

// Rebuild every destination from the current catalog, not browser input.
export function questionStep(key = history.state?.questionStep, path = location.pathname) {
  const step = resolveStep(key)
  if (!step || base + step.current.href.split(/[?#]/)[0] !== path) return
  const { id, index, route, current } = step
  const { steps, title } = route
  const link = (i: number) => questionLink(base + steps[i].href, id, i)
  const links = []
  if (index) links.push({ href: link(index - 1), label: '上一站' })
  links.push(
    index + 1 < steps.length
      ? { href: link(index + 1), label: '下一站 · ' + steps[index + 1].label }
      : { href: base + 'directory/#question-' + id, label: '回看这条路线' },
  )
  return {
    key,
    target: current.href.split('#')[1],
    label: `${index + 1} / ${steps.length} · ${title}`,
    links,
  }
}

export function exitQuestion() {
  const { questionStep, ...state } = history.state ?? {}
  history.replaceState(state, '')
}

export function prepareReadingEntry(root: HTMLElement | null) {
  captureReadingEntry()
  if (!root) return
  const step = questionStep()
  if (step) {
    const title = root.querySelector(step.target === 'city-guide' ? '#city-guide h2' : 'article h1')
    const nav = document.createElement('nav')
    nav.className = 'question-trail'
    nav.setAttribute('aria-label', '问题连读')
    const label = document.createElement('strong')
    label.textContent = step.label
    nav.append(label)
    for (const { label, href } of step.links) {
      const a = document.createElement('a')
      a.href = href
      a.textContent = label
      nav.append(a)
    }
    const exit = document.createElement('button')
    exit.type = 'button'
    exit.textContent = '退出连读'
    exit.onclick = () => {
      exitQuestion()
      nav.remove()
    }
    nav.append(exit)
    title?.after(nav)
    // Cleaning the route query can cancel a pending native fragment scroll.
    const navigation = performance.getEntriesByType('navigation')[0] as
      PerformanceNavigationTiming | undefined
    if (
      step.target === 'city-guide' &&
      location.hash === '#city-guide' &&
      navigation?.type === 'navigate'
    ) {
      title?.closest('#city-guide')?.scrollIntoView({ block: 'start' })
    }
  }
}
