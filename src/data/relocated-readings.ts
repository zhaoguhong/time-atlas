// The original guides still decode saved event marks and positional links.
export const relocatedGroups = [
  ['reformation'],
  ['chinese-literature-and-performance', 'tang-poets-lives', 'poetry-in-exile'],
  ['observing-sky-measuring-position', 'longitude-and-clock', 'measuring-a-day'],
  ['disease-medicine-public-health', 'vaccine-to-eradication'],
] as const

export const recordActivities = {
  'depth-augsburg-peace': 'reformation',
  'modern-smallpox-eradication': 'disease-medicine-public-health',
  'sushi-red-cliff': 'chinese-literature-and-performance',
} as const
export const clockId = 'observing-sky-measuring-position'
export const scrollId = 'writing-and-knowledge'
export const clockPath = 'topics/age-of-exploration/longitude/'
export const relocatedBookmarks = new Map<string, string>()
for (const [id, ...aliases] of relocatedGroups) {
  const event = Object.entries(recordActivities).find(([, key]) => key === id)?.[0]
  if (!event && id !== clockId) throw new Error('Missing reading destination for ' + id)
  for (const key of [id, ...aliases])
    relocatedBookmarks.set(key, event ? 'event:' + event : 'topic:age-of-exploration')
}
