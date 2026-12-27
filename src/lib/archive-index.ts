// Server-rendered indexes used by both the static build and the development server.
import { people, events } from '../data/catalog'
import { dynasties } from '../data/dynasties'
import { worldPolities } from '../data/world-polities'
import { cityGuides } from '../data/city-guides'
import { readingQuestions, type ReadingQuestion } from '../data/reading-questions'
import { articleSlug } from '../data/article-slugs'
import { articleById } from '../data/articles'
import { questionLink } from './question-link'
import { trackHref, trackHrefForPerson } from './track-links'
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
function cityGuideLinks(base: string, compact = false) {
  const paths: Record<string, string> = routes.places
  const links = Object.entries(cityGuides).map(([id, guide]) => {
    const href = base + 'places/' + paths[id] + '/#city-guide'
    return compact
      ? `<a href="${href}">${escapeHtml(guide.city)}</a>`
      : `<a class="archive-city-guide" href="${href}"><small>${escapeHtml(guide.city)} · ${guide.stops.length} 站</small><strong>${escapeHtml(guide.title)}</strong></a>`
  })
  return `<section id="city-guides"><h2>从一座城读历史</h2><nav aria-label="城市导读" class="${compact ? 'reader-cities' : 'archive-grid'}">${links.join('')}</nav></section>`
}

export function questionRoutes(base: string) {
  const event = (id: keyof typeof routes.events) => base + 'events/' + routes.events[id] + '/'
  const city = (id: keyof typeof routes.places) =>
    base + 'places/' + routes.places[id] + '/#city-guide'
  // Resolve against the edited essay, since paragraphs can move between editions.
  const topic = (id: string, phrase: string) => {
    const matches = Object.entries(articleById.get(id)?.article.headings ?? {}).filter(
      ([, heading]) => heading.includes(phrase),
    )
    if (matches.length !== 1)
      throw new Error(`Expected one heading matching "${phrase}" in ${id}, found ${matches.length}`)
    return base + 'topics/' + articleSlug(id) + '/#topic-paragraph-' + matches[0][0]
  }
  type Path = { hint: string; steps: [string, string][] }
  const paths: Record<ReadingQuestion, Path> = {
    huangzhou: {
      hint: '先读乌台诗案，再去地图上找黄州，看看两年后苏轼笔下的赤壁。',
      steps: [
        ['乌台诗案', event('wutai-poetry')],
        ['苏轼到黄州', trackHrefForPerson('sushi', base, 'sushi-huangzhou')],
        ['苏轼与赤壁', event('sushi-red-cliff')],
      ],
    },
    qin: {
      hint: '把时空柱停在公元前221年，左右对照秦灭六国和罗马、迦太基的三次交战。',
      steps: [
        ['秦统一六国', event('qin-unifies')],
        ['中外时空柱', base + '#visual=pillar&side=compare&year=-221&span=80&scope=nearby'],
        ['布匿战争', event('world-punic')],
      ],
    },
    changan: {
      hint: '跟着玄奘西行，回到长安看译场里的人怎样分工，再比较同一部经的两种译法。',
      steps: [
        ['往返路线', trackHref('person-xuanzang', base, 'xuanzang-west')],
        ['长安译场', city('changan')],
        ['两种译法', topic('buddhist-texts-and-networks', '一部佛经的两种译法')],
      ],
    },
    linan: {
      hint: '从《清明上河图》里的汴京出发，读过靖康之变，再逛一逛临安的夜市。',
      steps: [
        ['开封街市', city('kaifeng')],
        ['靖康之变', event('jingkang')],
        ['南宋临安', city('hangzhou')],
      ],
    },
    silver: {
      hint: '从墨西哥西岸驶向马尼拉，看白银怎样换成亚洲货物，再跟着一批中国瓷器出海。',
      steps: [
        ['西航到马尼拉', trackHref('manila-galleons', base, 'galleon-westbound')],
        ['白银流向', topic('age-of-exploration', '全球白银环流')],
        ['瓷器出海', topic('porcelain-world', '瓷器怎样翻山渡海')],
      ],
    },
    road: {
      hint: '比较商队可走的几条路，到敦煌看藏经洞，再读粟特商人留下的信。',
      steps: [
        ['丝路地图', trackHref('silk-road', base)],
        ['敦煌三站', city('dunhuang')],
        ['商人的信', topic('silk-road', '信任从哪里来')],
      ],
    },
  }
  return paths
}

function questionPaths(base: string) {
  const paths = questionRoutes(base)
  const questions = (Object.keys(paths) as ReadingQuestion[]).map((id) => {
    const { title } = readingQuestions[id]
    const { steps, hint } = paths[id]
    const links = steps
      .map(
        ([label, href], index) =>
          `<li><a href="${escapeHtml(questionLink(href, id, index))}">${escapeHtml(label)}</a></li>`,
      )
      .join('')
    return `<section class="reading-question" id="question-${id}" aria-labelledby="title-${id}"><h3 id="title-${id}">${escapeHtml(title)}</h3><p>${escapeHtml(hint)}</p><ol>${links}</ol></section>`
  })
  return `<section id="questions"><h2>从一个问题读起</h2><div class="question-grid">${questions.join('')}</div></section>`
}

export function archiveIndex(folder: 'directory' | Folder, base: string) {
  if (folder === 'directory')
    return {
      title: '山河纪全站目录',
      description: '按人物、事件、地点、政权、专题或轨迹浏览山河纪。',
      body: `<div class="archive-hub"><h1>山河纪全站目录</h1><nav class="reader-cities" aria-label="推荐阅读"><a href="#questions">从一个问题读起</a><a href="#city-guides">城市导读</a></nav><nav class="archive-grid" aria-label="分类索引">${folders.map((key) => `<a href="${base}${key}/"><strong>${readingDirectories[key]}</strong><span>${descriptions[key]}</span></a>`).join('')}</nav>${questionPaths(base)}${cityGuideLinks(base)}</div>`,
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
    body: `<h1>${title}</h1>${folder === 'places' ? cityGuideLinks(base, true) : ''}<ul>${rows.join('')}</ul>`,
  }
}
