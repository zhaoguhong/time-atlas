import { isStory, storyLinks, type StoryId } from '../data/topic-stories'

export const storyPositionKey = 'time-atlas:topic-playback:v1'
const fields: Record<StoryId, string[]> = {
  southward: [
    'focus',
    'flat',
    'profile',
    'position',
    'district',
    'measure',
    'base',
    'horses',
    'campaign',
    'north',
    'overlay',
  ],
  sichuan: [
    'basin',
    'flat',
    'profile',
    'position',
    'invite',
    'wei',
    'later',
    'song',
    'contest',
    'guess',
  ],
  xiangyang: [
    'place',
    'flat',
    'profile',
    'position',
    'crossing',
    'campaign',
    'blockade',
    'voyage',
    'fall',
    'south',
    'fleet',
  ],
  'marching-army': [
    'origin',
    'season',
    'carrier',
    'troops',
    'teams',
    'supply',
    'ration',
    'grain',
    'delay',
    'compare',
    'march',
    'camp',
    'home',
    'profile',
    'view',
    'challenge',
    'crew',
    'replay',
  ],
  'grand-canal': [
    'reach',
    'year',
    'lock',
    'need',
    'sea',
    'closure',
    'transfer',
    'span',
    'months',
    'month',
    'reserve',
    'relief',
  ],
  'nanhai-shipwreck': ['hold', 'stern', 'photo', 'kiln', 'clues', 'layer'],
  'xinhai-revolution': ['day', 'thread', 'city', 'edict'],
  'silk-road': [
    'origin',
    'season',
    'loads',
    'letter',
    'cargo',
    'water',
    'halt',
    'station',
    'flat',
    'leg',
    'profile',
    'position',
  ],
  'tang-turning-point': [
    'frontier',
    'advance',
    'pass',
    'flight',
    'recovery',
    'siege',
    'peace',
    'freight',
    'flat',
    'profile',
    'position',
  ],
  'tax-money-markets': [
    'cash',
    'loan',
    'harvest',
    'food',
    'market',
    'debate',
    'defer',
    'farmYear',
    'harvest2',
    'harvest3',
    'market2',
    'market3',
  ],
}

// Retain only this work's controls. A directory link always uses the local catalog path.
export function storyParams(id: StoryId, hash: string) {
  const input = new URLSearchParams(hash)
  if (id === 'tang-turning-point') {
    // Only old links with an explicit Shihao control are unambiguous.
    // The old geography and poetry now meet in the sixth scene.
    const old = ['focus', 'battle', 'bridge', 'voice', 'proof', 'ending']
    const scene = Number(input.get('scene') ?? 1)
    const field = old[scene - 1]
    if (
      field &&
      old.some((key) => /^[0-3]$/.test(input.get(key) ?? '')) &&
      !fields[id].some((key) => input.has(key))
    ) {
      const stop = Number(input.get(field))
      const places = [
        [0, 2, 3, 2],
        [0, 1, 2],
        [2, 2, 3, 3],
        [3, 3, 3],
        [3, 2, 3],
        [3, 3, 3],
      ]
      input.set('siege', String(places[scene - 1][stop] ?? 3))
      input.set('scene', '6')
    }
  }
  const params = new URLSearchParams()
  for (const key of [...fields[id], 'scene']) {
    const value = input.get(key)
    if (value && /^[a-zA-Z0-9_.\u3400-\u9fff-]{1,64}$/.test(value)) params.set(key, value)
  }
  return params
}

export interface StoryPosition {
  id: StoryId
  hash: string
  scene: number
  /** A question opened from a link may temporarily cover the reader's own plan. */
  freeHash?: string
}

function isChallenge(params: URLSearchParams) {
  const task = params.get('challenge')
  return task === 'rain' || task === 'return'
}

// Challenge links omit the reader's plan. Keep it off the URL, including when
// sharing a scene, reading its cited passage or changing the replay day.
function freeMarch(hash: unknown) {
  if (typeof hash !== 'string' || !hash || hash.length > 2048) return
  const params = storyParams('marching-army', hash)
  const scene = Number(params.get('scene'))
  if (!Number.isInteger(scene) || scene < 1 || scene > storyLinks['marching-army'].sceneCount)
    return
  for (const key of ['scene', 'challenge', 'crew', 'replay']) params.delete(key)
  if (!params.toString()) return
  params.set('scene', String(scene))
  return params.toString()
}

export function coveredMarch() {
  const bookmark = savedStories().find((s) => s.id === 'marching-army')
  if (!bookmark?.freeHash) return
  const values = storyParams('marching-army', bookmark.freeHash)
  const scene = Number(values.get('scene'))
  values.delete('scene')
  return { scene, values: Object.fromEntries(values) }
}

// Only one bookmark per story, most recently visited first. Imported hashes are
// local control values, never destinations. Rebuild links from the current catalog.
export function decodeStories(entries: unknown[]): StoryPosition[] {
  const positions = new Map<StoryId, StoryPosition>()
  for (const entry of entries) {
    if (!entry || typeof entry !== 'object' || !('id' in entry) || !('hash' in entry)) continue
    const { id, hash } = entry
    if (
      typeof id !== 'string' ||
      !isStory(id) ||
      positions.has(id) ||
      typeof hash !== 'string' ||
      hash.length > 2048
    )
      continue
    const params = storyParams(id, hash)
    const scene = Number(params.get('scene'))
    if (!Number.isInteger(scene) || scene < 1 || scene > storyLinks[id].sceneCount) continue
    params.set('scene', String(scene))
    const clean = params.toString()
    if (clean === 'scene=1') continue
    const position: StoryPosition = { id, scene, hash: clean }
    if (id === 'marching-army' && isChallenge(params) && 'freeHash' in entry) {
      const free = freeMarch(entry.freeHash)
      if (free) position.freeHash = free
    }
    positions.set(id, position)
  }
  return [...positions.values()]
}

export function savedStories(): StoryPosition[] {
  try {
    const saved = JSON.parse(localStorage.getItem(storyPositionKey) ?? 'null')
    // Keep the original single-position record readable in both directions.
    return decodeStories([saved, ...(Array.isArray(saved?.earlier) ? saved.earlier : [])])
  } catch {
    return []
  }
}

function savePositions(positions: StoryPosition[]) {
  try {
    const [current, ...earlier] = positions.map(({ id, hash, freeHash }) => ({
      id,
      hash,
      freeHash,
    }))
    if (current) localStorage.setItem(storyPositionKey, JSON.stringify({ ...current, earlier }))
    else localStorage.removeItem(storyPositionKey)
    return true
  } catch {
    // The current URL still identifies this position when storage is unavailable.
    return false
  }
}

export function mergeStories(imported: StoryPosition[]) {
  if (!imported.length) return true
  return savePositions(decodeStories([...savedStories(), ...imported]))
}

export function rememberStory(id: StoryId, hash: string, previous?: string) {
  if (hash === 'scene=1') {
    // An untouched first scene does not erase this story's plan. A reset
    // removes only the exact plan this tab last wrote.
    if (previous && previous !== hash) forgetStory(id, storyParams(id, previous).toString())
    return
  }
  const [next] = decodeStories([{ id, hash }])
  if (!next) return
  const saved = savedStories()
  if (id === 'marching-army' && isChallenge(new URLSearchParams(next.hash))) {
    const old = saved.find((s) => s.id === id)
    if (old) {
      const free = old.freeHash ?? freeMarch(old.hash)
      // A trial launched inside an existing simulation already carries its
      // parameters. A direct question or answer has no simulation attached.
      if (free && (!freeMarch(next.hash) || (old.freeHash && previous === old.hash)))
        next.freeHash = free
    }
  }
  savePositions([next, ...saved.filter((s) => s.id !== id)])
}

export function lastStory() {
  return savedStories()[0] ?? null
}

export function forgetStory(id: StoryId, hash: string, freeHash?: string) {
  const saved = savedStories()
  const rest = saved.filter(
    (entry) => entry.id !== id || entry.hash !== hash || entry.freeHash !== freeHash,
  )
  if (rest.length !== saved.length) savePositions(rest)
  return rest
}
