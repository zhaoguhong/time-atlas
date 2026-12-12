import traditionalCharacters from 'opencc-js/dict/TSCharacters'

// Fold both sides of a lookup only. Titles, quotes and source spellings stay intact.
let variants: Map<string, string> | undefined
function foldCharacters(value: string) {
  variants ??= new Map(
    traditionalCharacters.split('|').map((pair) => {
      const [original, simplified] = pair.split(' ')
      return [original, simplified]
    }),
  )
  // Most catalog fields contain no variant. Copy only the runs around replacements
  // instead of allocating one array entry per character of every summary.
  let result = ''
  let start = 0
  let index = 0
  for (const char of value) {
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
