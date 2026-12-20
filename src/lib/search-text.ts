import traditionalCharacters from 'opencc-js/dict/TSCharacters'

// Fold both sides of a lookup only. Titles, quotes and source spellings stay intact.
// Mark the first UTF-16 unit, then verify whole code points only on a possible hit.
// A shared high surrogate is a false positive, never a replacement on its own.
const variantStarts = new Uint8Array(0x10000)
let variants: Map<string, string> | undefined
function foldCharacters(value: string) {
  variants ??= new Map(
    traditionalCharacters.split('|').map((pair) => {
      const [original, simplified] = pair.split(' ')
      variantStarts[original.charCodeAt(0)] = 1
      return [original, simplified]
    }),
  )
  let first = 0
  while (first < value.length && !variantStarts[value.charCodeAt(first)]) first++
  if (first === value.length) return value
  let result = ''
  let start = 0
  let index = first
  for (const char of value.slice(first)) {
    const replacement = variants.get(char)
    if (replacement) {
      result += value.slice(start, index) + replacement
      start = index + char.length
    }
    index += char.length
  }
  return start ? result + value.slice(start) : value
}
export function normalizeSearchText(value: string) {
  const text = value.normalize('NFKC').toLowerCase().replace(/\s+/g, '')
  return /\p{Script=Han}/u.test(text) ? foldCharacters(text) : text
}
export function prepareQuery(query: string) {
  const terms = query.trim().split(/\s+/).filter(Boolean).map(normalizeSearchText)
  return { text: terms.join(''), terms }
}
export type SearchQuery = ReturnType<typeof prepareQuery>
export function matchesFields(fields: string[], query: SearchQuery) {
  return (
    !query.text ||
    fields.some((field) => field.includes(query.text)) ||
    (query.terms.length > 1 &&
      query.terms.every((term) => fields.some((field) => field.includes(term))))
  )
}
