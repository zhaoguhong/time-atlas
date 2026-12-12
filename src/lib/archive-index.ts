// Server-rendered indexes used by both the static build and the development server.
import { people, events } from '../data/catalog'
import { dynasties } from '../data/dynasties'
import { worldPolities } from '../data/world-polities'
import { cityGuides } from '../data/city-guides'
import { places } from './exploration'
import { formatEventDate, compactYear, lifeDates } from './history'
import { readingDirectories } from './seo'
import routes from '../data/generated/reading-routes.json'

export const escapeHtml = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!,
  )
type Folder = Exclude<keyof typeof readingDirectories, 'topics' | 'tracks'>
const descriptions: Record<keyof typeof readingDirectories, string> = {
  people: '按姓名查人物，读生平和年谱',
  events: '按年代查史事，读经过与出处',
  places: '从古地名、城邑和遗址读起',
  dynasties: '查存续年代、都城与同时期大事',
  polities: '查世界各地的政权与时代背景',
  topics: '沿一个问题，连贯地读一篇历史文章',
  tracks: '在地图上看人物行迹、远洋航行与交通商路',
}
const folders = ['people', 'events', 'places', 'dynasties', 'polities', 'topics', 'tracks'] as const
function cityGuideLink(base: string) {
  return `<a class="archive-city-guide" href="${base + 'places/' + routes.places.kaifeng + '/'}#city-guide"><small>从一座城读历史 · 开封</small><strong>${escapeHtml(cityGuides.kaifeng.title)}</strong><span>阅读三站导读 →</span></a>`
}
export function archiveIndex(folder: 'directory' | Folder, base: string) {
  if (folder === 'directory')
    return {
      title: '山河纪全站目录',
      description: '按人物、事件、地点、政权、专题或轨迹浏览山河纪。',
      body: `<div class="archive-hub"><h1>山河纪全站目录</h1><nav class="archive-grid" aria-label="分类索引">${folders.map((key) => `<a href="${base}${key}/"><strong>${readingDirectories[key]}</strong><span>${descriptions[key]}</span></a>`).join('')}</nav>${cityGuideLink(base)}</div>`,
    }
  const item = (url: string, name: string, detail = '') =>
    `<li><a href="${escapeHtml(url)}">${escapeHtml(name)}</a>${detail ? ' · ' + escapeHtml(detail) : ''}</li>`
  const paths: Record<string, string> = routes[folder]
  const url = (id: string) => base + folder + '/' + paths[id] + '/'
  const rows =
    folder === 'places'
      ? places.map((p) => item(url(p.id), p.name + ' · ' + p.modern))
      : folder === 'people'
        ? people.map((p) => item(url(p.id), p.name, lifeDates(p) + ' · ' + p.role))
        : folder === 'events'
          ? events.map((e) => item(url(e.id), e.title, formatEventDate(e)))
          : (folder === 'dynasties' ? dynasties : worldPolities).map((d) =>
              item(url(d.id), d.name + ' · ' + compactYear(d.from) + '—' + compactYear(d.to)),
            )
  const title = readingDirectories[folder]
  return {
    title,
    description: descriptions[folder],
    body: `<h1>${title}</h1>${folder === 'places' ? cityGuideLink(base) : ''}<ul>${rows.join('')}</ul>`,
  }
}
