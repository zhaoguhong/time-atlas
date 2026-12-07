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
  return Array.from(value, (char) => variants!.get(char) ?? char).join('')
}
export function normalizeSearchText(value: string) {
  const text = value.normalize('NFKC').toLowerCase().replace(/\s+/g, '')
  return /\p{Script=Han}/u.test(text) ? foldCharacters(text) : text
}
export function prepareQuery(query: string) {
  return {
    text: normalizeSearchText(query),
    terms: query.trim().split(/\s+/).filter(Boolean).map(normalizeSearchText),
  }
}
export type SearchQuery = ReturnType<typeof prepareQuery>
export function matchesFields(fields: string[], query: SearchQuery) {
  return (
    fields.some((field) => field.includes(query.text)) ||
    query.terms.every((term) => fields.some((field) => field.includes(term)))
  )
}
