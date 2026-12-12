import { fetchWithDeadline } from './fetch-json'

/** JSON is embedded once in generated HTML and reused by the interactive atlas. */
export function recordFromHtml<T>(html: string, kind: 'record' | 'topic' = 'record'): T {
  const match = html.match(
    kind === 'topic'
      ? /<script id="reading-topic" type="application\/json">([\s\S]*?)<\/script>/
      : /<script id="reading-record" type="application\/json">([\s\S]*?)<\/script>/,
  )
  if (!match) throw new Error('Reading data is missing')
  return JSON.parse(match[1]) as T
}

export async function fetchRecordHtml<T>(
  url: string,
  kind: 'record' | 'topic' = 'record',
): Promise<T> {
  const html = await fetchWithDeadline(url, (response) => response.text())
  return recordFromHtml<T>(html, kind)
}
