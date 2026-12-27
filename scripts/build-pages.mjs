import { access, mkdir, readFile, writeFile, rm } from 'node:fs/promises'
import { resolve } from 'node:path'
import { createServer, minifySync } from 'vite'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

const root = resolve(import.meta.dirname, '..')
const dist = resolve(root, 'dist')
await writeFile(
  resolve(dist, 'assets/opencc-dictionary-license.txt'),
  'opencc-data dictionary from opencc-js. https://github.com/nk2028/opencc-data\n\n' +
    (await readFile(resolve(root, 'LICENSES/OpenCC-Apache-2.0.txt'), 'utf8')),
)
const template = (await readFile(resolve(dist, 'index.html'), 'utf8'))
  .replace(
    /<script>([\s\S]*?)<\/script>/g,
    (_, code) => `<script>${minifySync('theme.js', code, { module: false }).code}</script>`,
  )
  .replace(/>\s+</g, '><')
const base = template.match(/src="([^"]*)assets\/[^"/]+\.js"/)?.[1]
if (!base?.startsWith('/')) throw new Error('Static pages require an absolute Vite base path')
const origin = new URL(template.match(/rel="canonical" href="([^"]+)"/)[1]).origin
const escape = (value = '') =>
  String(value).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  )
const url = (path) => new URL(`${base}${path}`, origin).href
const server = await createServer({
  root,
  server: { middlewareMode: true, ws: false },
  optimizeDeps: { noDiscovery: true, include: [] },
  logLevel: 'error',
})
try {
  const { visibleSourceNote } = await server.ssrLoadModule('/src/lib/editorial-notes.ts')
  const { readerShell } = await server.ssrLoadModule('/src/lib/static-reader-shell.ts')
  const { default: PlaceTopics } = await server.ssrLoadModule('/src/components/PlaceTopics.tsx')
  const { archiveIndex } = await server.ssrLoadModule('/src/lib/archive-index.ts')
  const {
    events,
    people,
    eventById: eventsById,
    personById: peopleById,
  } = await server.ssrLoadModule('/src/data/content.ts')
  const { formatEventDate, lifeDates, compactYear, MIN_YEAR } =
    await server.ssrLoadModule('/src/lib/history.ts')
  const { kangxiViews } = await server.ssrLoadModule('/src/data/qing-rulers.ts')
  const { pairedReading } = await server.ssrLoadModule('/src/data/person-pairs.ts')
  const { rulerRosters } = await server.ssrLoadModule('/src/data/ruler-rosters.ts')
  const { dynasties } = await server.ssrLoadModule('/src/data/dynasties.ts')
  const { worldPolities } = await server.ssrLoadModule('/src/data/world-polities.ts')
  const { places, eventAtPlace, namesPlace } = await server.ssrLoadModule('/src/lib/exploration.ts')
  const { cityGuides, cityMapLabel, cityStopMapUrl } = await server.ssrLoadModule(
    '/src/data/city-guides.ts',
  )
  const { personEra, personEraUrl } = await server.ssrLoadModule('/src/lib/person-era.ts')
  const { placeReading } = await server.ssrLoadModule('/src/data/place-reading.ts')
  const { journeys, journeyByPerson } = await server.ssrLoadModule('/src/data/journeys.ts')
  const { eventRegion, relatedReading, eventsForPerson } =
    await server.ssrLoadModule('/src/lib/time-pillar.ts')
  const { readingDirectories, breadcrumbData } = await server.ssrLoadModule('/src/lib/seo.ts')
  const routes = JSON.parse(
    await readFile(resolve(root, 'src/data/generated/reading-routes.json'), 'utf8'),
  )
  const eventHref = (id) => `${base}events/${routes.events[id]}/`
  const personHref = (id) => `${base}people/${routes.people[id]}/`
  const placeHref = (id) => `${base}places/${routes.places[id]}/`
  const linkList = (records, href, title) =>
    `<ul>${records.map((r) => `<li><a href="${href(r.id)}">${escape(title(r))}</a></li>`).join('')}</ul>`
  const roleSourcesHtml = (sources, label) =>
    sources?.length
      ? `<div class="role-sources" role="group" aria-label="${escape(label)}的出处">${sources.map((s) => `<a href="${escape(s.url)}" target="_blank" rel="noopener noreferrer"><span>${escape(s.title)}</span><span aria-hidden="true">↗</span></a>`).join('')}</div>`
      : ''
  const sourcesHtml = (sources) =>
    `<h2>参考来源</h2><ul>${sources.map((s) => `<li><a href="${escape(s.url)}">${escape(s.title)}</a>${paragraphsHtml(visibleSourceNote(s.note))}</li>`).join('')}</ul>`
  const paragraphsHtml = (text) =>
    String(text ?? '')
      .split(/\n\s*\n/)
      .filter(Boolean)
      .map((p) => `<p>${escape(p)}</p>`)
      .join('')
  const { readingArticles } = await server.ssrLoadModule('/src/data/articles.ts')
  const { topicRouteById } = await server.ssrLoadModule('/src/data/topic-routes.ts')
  const { trackCollections, trackCategoryLabels } =
    await server.ssrLoadModule('/src/lib/track-atlas.ts')
  const {
    trackHrefForPerson,
    trackHrefForTopic,
    linksToTracks,
    linksFromTrack,
    trackConnections,
    suShiHuangzhou,
  } = await server.ssrLoadModule('/src/lib/track-links.ts')
  const trackRecordHref = (kind, id) =>
    ({ event: eventHref, person: personHref, place: placeHref })[kind](id)
  const trackLinksHtml = (title, links) =>
    links.length
      ? `<nav class="track-reading-links" aria-label="${escape(title)}"><strong>${escape(title)}</strong><ul>${links.map(({ href, label }) => `<li><a href="${escape(href)}">${escape(label)}</a></li>`).join('')}</ul></nav>`
      : ''
  for (const { trackId, routeId, stopId, kind, id } of trackConnections) {
    const track = trackCollections.find((item) => item.id === trackId)
    const candidateRoutes = track?.routes.filter((route) => !routeId || route.id === routeId)
    if (
      !candidateRoutes?.length ||
      (stopId && !candidateRoutes.some((route) => route.stops.some((stop) => stop.id === stopId)))
    )
      throw new Error(
        'Missing track connection: ' + [trackId, routeId, stopId].filter(Boolean).join('/'),
      )
    const destination =
      kind === 'article'
        ? readingArticles.some((article) => article.id === id)
        : Object.hasOwn(
            routes[kind === 'person' ? 'people' : kind === 'place' ? 'places' : 'events'],
            id,
          )
    if (!destination) throw new Error('Missing track reading destination: ' + kind + '/' + id)
  }
  const { articleReadingLinks } = await server.ssrLoadModule(
    '/src/lib/topic-reading-presentation.ts',
  )
  const { articleSlugs, articleSlug } = await server.ssrLoadModule('/src/data/article-slugs.ts')
  const { activityAnchor } = await server.ssrLoadModule('/src/lib/article-url.ts')
  const { articleVisuals } = await server.ssrLoadModule('/src/data/article-media.ts')
  const supplementalMedia = (id) =>
    (articleVisuals[id] ?? [])
      .map(
        ({ media: m }) =>
          `<figure style="margin:1em 0"><img style="max-width:100%;height:auto" width="${m.width}" height="${m.height}" loading="lazy" src="${escape(base + m.src)}" alt="${escape(m.alt)}"><figcaption>${escape(m.caption)} <a href="${escape(m.sourceUrl)}">${escape(m.credit)}</a></figcaption></figure>`,
      )
      .join('')
  const { clockId, scrollId, recordActivities } = await server.ssrLoadModule(
    '/src/data/relocated-readings.ts',
  )
  const { topicExperiments } = await server.ssrLoadModule('/src/data/topic-experiments.ts')
  const { articleActivities, activityByTopic, supplementaryActivities, formerActivityHeading } =
    await server.ssrLoadModule('/src/data/article-activities.ts')
  const { topicFilms, filmPreview, articleCovers, hasPlayableMedia } = await server.ssrLoadModule(
    '/src/data/topic-films.ts',
  )
  for (const id of new Set([...Object.keys(topicFilms), ...Object.keys(articleCovers)])) {
    if (!readingArticles.some((a) => a.id === id) && !supplementaryActivities.has(id))
      throw new Error('Orphan topic illustration: ' + id)
  }
  for (const article of readingArticles) {
    const film = topicFilms[article.id]
    if (articleCovers[article.id]) {
      await access(resolve(dist, article.cover.src))
      if (!film) continue
    }
    if (!film || !film.shots.length || !film.title || !film.credit)
      throw new Error('Missing film or credits for ' + article.id)
    const resources = new Set()
    for (const [i, shot] of film.shots.entries()) {
      if (!shot.image || !shot.caption || !shot.alt || !shot.label || !(shot.seconds > 0))
        throw new Error('Incomplete film shot for ' + article.id)
      resources.add(filmPreview(article.id, i))
      resources.add(shot.image)
      if (shot.clip) resources.add(shot.clip)
    }
    if (film.video) resources.add(film.video)
    if (film.sourceUrl && !/^https?:/.test(film.sourceUrl))
      resources.add(film.sourceUrl.split('#')[0])
    await Promise.all([...resources].map((path) => access(resolve(dist, path))))
  }
  function filmHtml(topicId) {
    const film = topicFilms[topicId]
    if (!film) return ''
    const playable = hasPlayableMedia(film)
    const size = 'width="1280" height="720" style="width:100%;height:auto;display:block"'
    const preview = (index) =>
      `<img loading="lazy" src="${escape(base + filmPreview(topicId, index))}" alt="${escape(film.shots[index].alt)}" ${size}>`
    const shots = film.shots
      .map((shot, index) => {
        const href = escape(base + (shot.clip ?? shot.image))
        return `<li><a href="${href}">${playable ? '' : preview(index)}${escape(shot.label)}</a><p>${escape(shot.caption)}</p>${shot.material ? '<small>' + escape(shot.material) + '</small>' : ''}</li>`
      })
      .join('')
    const source = film.sourceUrl
      ? escape(/^https?:/.test(film.sourceUrl) ? film.sourceUrl : base + film.sourceUrl)
      : null
    const credit = source ? `<a href="${source}">${escape(film.credit)}</a>` : escape(film.credit)
    const alias = topicId === 'porcelain-world' ? '<span id="topic-activity"></span>' : ''
    const start = `<figure id="topic-film" tabindex="-1" data-article-block="film" style="max-width:48rem;margin:1rem 0">${alias}`
    if (!playable)
      return `${start}<figcaption>专题图集 · <strong>${escape(film.title)}</strong></figcaption><ol style="padding-inline-start:1.5em">${shots}</ol><p>图像来源 · ${credit}</p></figure>`
    const visual = film.video
      ? `<video controls playsinline preload="none" aria-label="${escape(film.title)}" poster="${escape(base + filmPreview(topicId, 0))}" src="${escape(base + film.video)}" ${size}></video>`
      : preview(0)
    return `${start}${visual}<figcaption><strong>${escape(film.title)}</strong><details><summary>分镜与出处</summary><ol>${shots}</ol><p>${credit}</p></details></figcaption></figure>`
  }
  for (const [topicId, heading] of [
    ...articleActivities.map((a) => [a.topicId, a.heading]),
    ['buddhist-texts-and-networks', supplementaryActivities.get(scrollId).heading],
    [topicExperiments.clock.topicId, topicExperiments.clock.heading],
    ...Object.entries(formerActivityHeading),
  ]) {
    const article = readingArticles.find((a) => a.id === topicId)
    if (
      Object.values(article?.article.headings ?? {}).filter((title) => title === heading).length !==
      1
    )
      throw new Error(`Missing or ambiguous section for ${topicId}: ${heading}`)
  }
  if (
    activityByTopic.size !== articleActivities.length ||
    Object.keys(formerActivityHeading).some((id) => activityByTopic.has(id))
  )
    throw new Error('An article has conflicting activity entries')
  const { letterLayers, letterPlaces, letterCollection, letterTranslation } =
    await server.ssrLoadModule('/src/data/sogdian-letter.ts')
  const staticLetter =
    letterLayers
      .map(
        (layer) =>
          `<h3>${escape(layer.title)}</h3><p>${escape(layer.note)}</p><dl>${letterPlaces
            .filter((p) => p.layer === layer.id)
            .map(
              (p) => `<dt>${escape(p.name)} · ${escape(p.source)}</dt><dd>${escape(p.note)}</dd>`,
            )
            .join('')}</dl>`,
      )
      .join('') +
    `<p><a href="${escape(letterCollection)}">馆藏原件</a> · <a href="${escape(letterTranslation)}">第 2 号信英译</a></p>`
  const experiments = Object.values(topicExperiments)
  const experimentParents = new Map(
    experiments.map(({ topicId, path, topicPath }) => [
      path,
      { name: readingArticles.find((article) => article.id === topicId).name, path: topicPath },
    ]),
  )
  const { grainTransferRoutes, grainLessonSources } = await server.ssrLoadModule(
    '/src/data/grain-map-lesson.ts',
  )
  const { shipwreckDatingClues, shipwreckDatingFinding, shipwreckDatingSources } =
    await server.ssrLoadModule('/src/data/shipwreck-dating.ts')
  const { seriesEpisode, storyLinks, storyPath, storyPageTitle } = await server.ssrLoadModule(
    '/src/data/topic-stories.ts',
  )
  const { stories } = await server.ssrLoadModule('/src/stories/chapters.ts')
  const { placeTopics, placeTopicHref } = await server.ssrLoadModule('/src/data/place-topics.ts')
  const { topicQuestions } = await server.ssrLoadModule('/src/data/topic-questions.ts')
  const storyReadings = JSON.parse(
    await readFile(resolve(root, 'src/data/generated/story-readings.json'), 'utf8'),
  )
  // Give preset links a real fragment target in the text-only edition too.
  const presets = [
    ...[...placeTopics.values()].flat().filter((link) => link.scene),
    ...topicQuestions
      .filter((question) => question.scene)
      .map(({ topic, scene, preset }) => ({ id: topic, scene, preset })),
  ]
  const storyPaths = new Map()
  for (const [id, meta] of Object.entries(storyLinks)) {
    const parent = readingArticles.find((topic) => topic.id === id)
    const path = storyPath(id)
    if (!parent || stories[id]?.scenes.length !== meta.sceneCount || !stories[id].sources.length)
      throw new Error('Incomplete story: ' + id)
    await access(resolve(dist, 'images/topic-films', meta.image))
    storyPaths.set(id, path)
    experimentParents.set(path, {
      name: parent.name,
      path: 'topics/' + articleSlug(id) + '/',
      image: 'images/topic-films/' + meta.image,
    })
  }
  function storyLink(id) {
    const path = storyPaths.get(id)
    if (!path) return ''
    return (
      '<p><a href="' +
      base +
      path +
      '">' +
      escape(storyLinks[id].format) +
      ' · ' +
      escape(storyLinks[id].action) +
      '</a></p>'
    )
  }
  const slugs = readingArticles.map((a) => articleSlug(a.id))
  if (
    new Set(slugs).size !== slugs.length ||
    Object.keys(articleSlugs).length !== readingArticles.length ||
    slugs.some((slug) => !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug))
  )
    throw new Error('Article slugs must be complete, unique and URL-safe')
  const { highlights, topicSubjects, portraitCovers, featuredTopics, topicSeries, seriesPath } =
    await server.ssrLoadModule('/src/data/topic-highlights.ts')
  for (const image of [...Object.values(portraitCovers), ...featuredTopics.map((f) => f.art)])
    if (image) await access(resolve(dist, 'images/topic-films', image))
  for (const feature of featuredTopics) {
    await access(resolve(dist, 'images/topic-films', feature.image))
    if (feature.pairedCover) await access(resolve(dist, feature.pairedCover))
  }
  const seriesPages = new Map(topicSeries.map((series) => [seriesPath(series), series]))
  if (seriesPages.size !== topicSeries.length) throw new Error('Duplicate series path')
  const directory =
    '<h1>历史专题</h1>' +
    '<nav aria-label="专题系列">' +
    topicSeries
      .map((series) => `<a href="${base}${seriesPath(series)}">${escape(series.name)}</a>`)
      .join(' · ') +
    '</nav>' +
    topicSubjects
      .map((subject) => {
        const items = readingArticles
          .filter((a) => a.subject === subject)
          .map((a) => {
            const path = base + 'topics/' + articleSlug(a.id) + '/'
            const standalone = storyLink(a.id)
            const { inlineAction, action: primary } = highlights[a.id]
            const exercise = inlineAction || (!standalone && primary)
            const action =
              (standalone || '') +
              (exercise && activityByTopic.has(a.id)
                ? `<p><a href="${path}#${activityAnchor(a.id)}">${escape(exercise)}</a></p>`
                : '')
            const section = a.directorySection
              ? `<a href="${path}#topic-paragraph-${a.directorySection.paragraph}">${escape(a.directorySection.question)}</a>`
              : ''
            return `<li><a href="${path}">${escape(a.question ?? a.name)}</a><p>${escape(a.description)}</p>${action}${section}</li>`
          })
          .join('')
        return `<section><h2>${escape(subject)}</h2><ul>${items}</ul></section>`
      })
      .join('')
  const recordEntries = new Map()
  for (const [kind, records] of Object.entries({
    events,
    people,
    dynasties,
    polities: worldPolities,
    places,
  })) {
    for (const record of records)
      recordEntries.set(`${kind}/${routes[kind][record.id]}/`, {
        key: `${kind === 'events' ? 'event' : kind === 'people' ? 'person' : kind === 'places' ? 'place' : 'dynasty'}:${record.id}`,
        payload:
          kind === 'events'
            ? {
                id: record.id,
                sources: record.sources,
                roleSources: record.roleSources,
                background: record.background,
                impact: record.impact,
                details: record.details,
                narrative: record.narrative,
              }
            : kind === 'people'
              ? {
                  id: record.id,
                  sources: record.sources,
                  roleSources: record.roleSources,
                  biography: record.biography,
                }
              : null,
      })
  }
  async function page(path, title, description, body, article = false, interactive = true, topic) {
    const canonical = url(path)
    const lightReader = !!path && !path.startsWith('topics/') && !path.startsWith('tracks/')
    const entry = recordEntries.get(path)
    const payload = entry?.payload
      ? `<script id="reading-record" type="application/json">${JSON.stringify(entry.payload).replace(/</g, '\\u003c')}</script>`
      : ''
    const topicPayload = topic
      ? `<script id="reading-topic" type="application/json">${JSON.stringify(topic).replace(/</g, '\\u003c')}</script>`
      : ''
    let html = template.replace(/<title>.*?<\/title>/, `<title>${escape(title)}</title>`)
    const parent = experimentParents.get(path)
    const series = seriesPages.get(path)
    const poster = topic && articleCovers[topic.article.id]
    const shot = series
      ? { image: filmPreview(series.topics[0], 0), alt: series.name }
      : topic
        ? poster
          ? { image: poster.src, alt: poster.alt }
          : topicFilms[topic.article.id]?.shots[0]
        : parent?.image && { image: parent.image, alt: parent.name }
    const shareImage = shot
      ? /\.(jpe?g|png|webp)$/i.test(shot.image)
        ? shot.image
        : filmPreview(topic.article.id, 0)
      : 'icons/icon-512.png'
    for (const [attribute, key, value] of [
      ['property', 'og:image', url(shareImage)],
      ['property', 'og:image:alt', shot?.alt ?? '山河纪'],
      ['name', 'twitter:card', shot ? 'summary_large_image' : 'summary'],
      ['name', 'description', description],
      ['property', 'og:title', title],
      ['property', 'og:description', description],
      ['property', 'og:url', canonical],
      ['property', 'og:type', article ? 'article' : 'website'],
    ])
      html = html.replace(
        new RegExp(`<meta\\s+${attribute}="${key}"\\s+content="[^"]*"\\s*/>`),
        `<meta ${attribute}="${key}" content="${escape(value)}" />`,
      )
    html = html.replace(
      /<link rel="canonical" href="[^"]+"\s*\/>/,
      `<link rel="canonical" href="${escape(canonical)}" />`,
    )
    const schema = article
      ? `<script id="article-structured-data" type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Article', headline: title.replace(/ · 山河纪$/, ''), description, url: canonical, mainEntityOfPage: canonical, inLanguage: 'zh-CN', isPartOf: { '@type': 'WebSite', name: '山河纪 · Time Atlas', url: url('') } }).replace(/</g, '\\u003c')}</script>`
      : ''
    const breadcrumbs = path
      ? breadcrumbData(
          `${base}${path}`,
          title.replace(/ · 山河纪$/, ''),
          url(''),
          experimentParents.get(path),
        )
      : null
    const breadcrumbSchema = breadcrumbs
      ? `<script id="breadcrumb-structured-data" type="application/ld+json">${JSON.stringify(breadcrumbs).replace(/</g, '\\u003c')}</script>`
      : ''
    const navigation =
      `<a href="${base}directory/">全站目录</a> · ` +
      Object.entries(readingDirectories)
        .map(([folder, name]) => `<a href="${base}${folder}/">${name}</a>`)
        .join(' · ')
    const breadcrumbHtml = breadcrumbs
      ? `<nav aria-label="当前位置">${breadcrumbs.itemListElement.map((item, index) => (index === breadcrumbs.itemListElement.length - 1 ? `<span aria-current="page">${escape(item.name)}</span>` : `<a href="${escape(item.item)}">${escape(item.name)}</a>`)).join(' › ')}</nav>`
      : ''
    html = html
      .replace('</head>', () => `${schema}${breadcrumbSchema}${payload}</head>`)
      .replace(
        '<div id="root"></div>',
        lightReader
          ? readerShell({
              base,
              key: entry?.key,
              breadcrumbHtml,
              filter: !entry && path !== 'directory/',
              body,
            })
          : `<div id="root"><main class="seo-content"><nav aria-label="内容目录"><a href="${base}">山河纪</a> · ${navigation}</nav>${breadcrumbHtml}${body}</main></div>`,
      )
    // Stream the readable article first. The deferred entry finds its JSON outside the React root.
    if (topicPayload) html = html.replace('</body>', () => `${topicPayload}</body>`)
    if (!interactive && !lightReader)
      html = html.replace(/<script type="module"[^>]*>[\s\S]*?<\/script>/g, '')
    const output = resolve(dist, path, 'index.html')
    await mkdir(resolve(output, '..'), { recursive: true })
    await writeFile(output, html)
  }
  await page(
    '',
    '山河纪 · Time Atlas',
    '在地图上读历史，在时间中看山河。探索历史疆域、事件、人物与历史专题。',
    `<h1>山河纪 · Time Atlas</h1><p>在地图上读历史，在时间中看山河。</p>${directory.replace('<h1>', '<h2>').replace('</h1>', '</h2>')}`,
  )
  await page(
    'topics/',
    '历史专题 · 山河纪',
    '阅读山河纪历史专题，沿正文、地图与史料来源理解历史。',
    directory,
  )
  for (const [path, series] of seriesPages) {
    const list = series.topics
      .map((id) => {
        const article = readingArticles.find((item) => item.id === id)
        if (!article) throw new Error('Unknown article in ' + series.name + ': ' + id)
        const href = base + 'topics/' + articleSlug(id) + '/'
        const activity =
          storyLink(id) ||
          `<a href="${href}#${activityAnchor(id)}">${escape(highlights[id].action)}</a>`
        return `<li><a href="${href}">${escape(article.name)}</a><p>${escape(article.description)}</p>${activity}</li>`
      })
      .join('')
    await page(
      path,
      series.name + ' · 山河纪',
      series.guide,
      `<h1>${escape(series.name)}</h1><p>${escape(series.guide)}</p><ol aria-label="系列阅读顺序">${list}</ol><a href="${base}topics/">浏览全部专题</a>`,
    )
  }
  const trackPaths = new Set(['tracks/'])
  const trackSections = Object.entries(trackCategoryLabels).map(([key, label]) => {
    const entries = trackCollections.filter((track) => track.category === key)
    return `<h2>${escape(label)}</h2>${linkList(
      entries,
      (id) => base + 'tracks/' + id + '/',
      (track) => track.title,
    )}`
  })
  await page(
    'tracks/',
    '历史轨迹 · 山河纪',
    '按名称、年代和地点寻找人物行迹、远洋航行与交通商路。',
    `<h1>历史轨迹</h1>${trackSections.join('')}`,
  )
  for (const track of trackCollections) {
    const path = `tracks/${track.id}/`
    if (!/^[a-z0-9-]+$/.test(track.id) || trackPaths.has(path))
      throw new Error('Invalid or duplicate track ID: ' + track.id)
    trackPaths.add(path)
    const routeSections = track.routes.map((route) => {
      const stops = route.stops.map(
        (stop) =>
          `<li id="${escape(route.id + '--' + stop.id)}"><strong>${escape(stop.name)}</strong> · ${escape(stop.dateLabel)}<p>${escape(stop.text)}</p>${paragraphsHtml(stop.dateNote)}${trackLinksHtml('从本站接着读', linksFromTrack(track.id, base, trackRecordHref, stop.id))}<ul>${stop.sources.map((source) => `<li><a href="${escape(source.url)}">${escape(source.title)}</a></li>`).join('')}</ul></li>`,
      )
      return `<section><h2>${escape(route.name)}</h2><p>${escape(route.period)}</p><p>${escape(route.note)}</p><ol>${stops.join('')}</ol>${sourcesHtml(route.sources)}</section>`
    })
    await page(
      path,
      `${track.title} · 山河纪`,
      [track.period, ...track.places].join(' · '),
      `<article><h1>${escape(track.title)}</h1>${track.overview ? `<p>${escape(track.overview)}</p>` : ''}${trackLinksHtml('相关专题与档案', linksFromTrack(track.id, base, trackRecordHref))}${routeSections.join('')}</article>`,
    )
  }
  const clock = supplementaryActivities.get(clockId)
  const experimentReadings = {
    clock: {
      summary: '阅读测量方法与出处',
      body: `<p>${escape(clock.fallback)}</p>${supplementalMedia(clockId)}<p>十八世纪的航海钟把港口的时间带到了海上，早期绕洋的船队还没有这样的钟。</p>`,
      sources: clock.sources,
    },
    grain: {
      summary: '阅读运粮办法与出处',
      body: grainTransferRoutes
        .map(
          (route) =>
            `<h2>${escape(route.label)}</h2><p>${escape(route.period)}</p><p>${route.stages.map(escape).join(' → ')}</p><p>${escape(route.handling)}</p><p>${escape(route.condition)}</p>`,
        )
        .join(''),
      sources: grainLessonSources,
    },
    shipwreck: {
      summary: '阅读线索、判断与出处',
      body: `<ul>${shipwreckDatingClues.map(({ label, observation }) => `<li><strong>${escape(label)}</strong><p>${escape(observation)}</p></li>`).join('')}</ul><p>${escape(shipwreckDatingFinding)}</p>`,
      sources: shipwreckDatingSources,
    },
  }
  for (const { kind, path, title, topicPath, description } of experiments) {
    const reading = experimentReadings[kind]
    const sources = reading.sources.map(({ label, href, detail }) => ({
      title: label,
      url: href,
      note: detail,
    }))
    await page(
      path,
      `${title} · 山河纪`,
      description,
      `<article><h1>${escape(title)}</h1><p>${escape(description)}</p><details><summary>${escape(reading.summary)}</summary>${reading.body}${sourcesHtml(sources)}</details><p><a href="${base}${topicPath}">回到专题《${escape(experimentParents.get(path).name)}》</a></p></article>`,
    )
  }
  for (const [id, path] of storyPaths) {
    const parent = experimentParents.get(path)
    const { title } = storyLinks[id]
    const { scenes, summary, sources } = stories[id]
    const episode = seriesEpisode(id)
    const next = episode?.next
    const series = episode
      ? `<details><summary>${escape(episode.name)} · ${escape(episode.position)}</summary><nav aria-label="${escape(episode.name)}"><ol>${episode.topics
          .map((topic) => {
            const label = escape(storyLinks[topic].title)
            return topic === id
              ? `<li><span aria-current="page">${label}</span></li>`
              : `<li><a href="${base}${storyPath(topic)}">${label}</a></li>`
          })
          .join('')}</ol></nav></details>`
      : ''
    const forward = next
      ? '<p>' +
        escape(episode.name) +
        ' · <a href="' +
        base +
        storyPath(next) +
        '">接着看 · ' +
        escape(storyLinks[next].title) +
        '</a></p>'
      : ''
    const text = scenes
      .map(({ title, stamp, paragraphs }, index) => {
        const scene = index + 1
        const anchors = new Set(
          presets
            .filter((link) => link.id === id && link.scene === scene && link.preset)
            .map((link) => decodeURIComponent(placeTopicHref(link, base).split('#')[1])),
        )
        const markers = [...anchors]
          .map((anchor) => `<span id="${escape(anchor)}"></span>`)
          .join('')
        const chapters = new Map(
          storyReadings[id][index].options.map(({ paragraph, title }) => [paragraph, title]),
        )
        const links = [...chapters]
          .map(
            ([paragraph, name]) =>
              `<a href="${base}${parent.path}#topic-paragraph-${paragraph}">${escape(name)}</a>`,
          )
          .join(' · ')
        return (
          `<section id="scene=${scene}">${markers}<h2>${escape(title)}</h2><small>${escape(stamp)}</small>` +
          paragraphs.map((p) => '<p>' + escape(p) + '</p>').join('') +
          '<p>读这一段 · ' +
          links +
          '</p></section>'
        )
      })
      .join('')
    await page(
      path,
      storyPageTitle(id),
      summary,
      '<article><h1>' +
        escape(title) +
        '</h1><p>' +
        escape(summary) +
        '</p><a href="' +
        base +
        parent.path +
        '">阅读原文 · ' +
        escape(parent.name) +
        '</a>' +
        series +
        text +
        forward +
        sourcesHtml(
          sources.map(({ label, href, detail }) => ({ title: label, url: href, note: detail })),
        ) +
        '</article>',
    )
  }
  async function redirect(path, href, title) {
    const dest = resolve(dist, path)
    await mkdir(dest, { recursive: true })
    const target = escape(href)
    const journey = path === 'topics/chinese-literature'
    const plain = journey ? eventHref('sushi-red-cliff') : href
    const refresh = `<meta http-equiv="refresh" content="0;url=${escape(plain)}">`
    // The interactive journey lives in the atlas. A text-only browser needs
    // the event reader instead. Never schedule both refreshes in one document.
    const navigation = journey ? `<noscript>${refresh}</noscript>` : refresh
    const jump = journey
      ? '<script>location.replace(document.getElementById("destination").href)</script>'
      : ''
    await writeFile(
      resolve(dest, 'index.html'),
      `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><link rel="canonical" href="${escape(new URL(plain, url('')).href.split('#')[0])}">${navigation}<title>${escape(title)}</title></head><body><a id="destination" href="${target}">${escape(title)}</a>${jump}</body></html>`,
    )
  }
  for (const [path, href, title] of [
    ['religion-and-society', eventHref('depth-augsburg-peace'), '奥格斯堡宗教和约'],
    [
      'medicine-and-public-health',
      eventHref('modern-smallpox-eradication'),
      '世界卫生组织宣布天花被根除',
    ],
    [
      'chinese-literature',
      base + '#person=sushi&journey=sushi&point=sushi-red-cliff',
      '苏轼在黄州游赤壁',
    ],
    [
      'books-and-society',
      base + 'topics/' + articleSlug('buddhist-texts-and-networks') + '/#diamond-scroll',
      '展开《金刚经》',
    ],
    [
      'series/translation',
      base + 'topics/' + articleSlug('buddhist-texts-and-networks') + '/',
      '从译场到刻版',
    ],
    ['series/navigation', base + topicExperiments.clock.topicPath + '#sea-clock', '大洋上的方向'],
    ['time-and-science', base + topicExperiments.clock.path, topicExperiments.clock.title],
  ])
    await redirect('topics/' + path, href, title)
  for (const a of readingArticles) {
    if (!/^[a-z0-9-]+$/.test(a.id)) throw new Error(`Invalid article ID: ${a.id}`)
    const links = articleReadingLinks(a, eventsById)
    const activity = activityByTopic.get(a.id)
    const activityId = activityAnchor(a.id)
    // Resolve retired chapter links against the current paragraph numbers.
    if (a.legacyIds?.includes('shihao')) {
      const heading = Object.entries(a.article.headings).find(
        ([, title]) => title === activity?.heading,
      )
      if (!heading) throw new Error('Missing Heyang chapter for the former Shihao page')
      const path = 'topics/' + articleSlug(a.id) + '/'
      await redirect('topics/shihao', base + path + '#topic-paragraph-' + heading[0], heading[1])
    }
    const experiment = activity?.experiment
    const film = topicFilms[a.id]
    const filmLink = film
      ? `<li><a href="#topic-film">${hasPlayableMedia(film) ? '专题短片' : '专题图集'}</a></li>`
      : ''
    const filmAfter = a.article.maps?.find((map) => map.id === 'shihao-heyang')?.afterParagraph
    const contents = Object.entries(a.article.headings ?? {})
      .map(([index, title]) => `<li><a href="#topic-paragraph-${index}">${escape(title)}</a></li>`)
      .join('')
    const paragraphs = a.article.paragraphs
      .map((text, index) => {
        const heading = a.article.headings?.[index]
        const optional = a.article.supplements?.includes(index)
        const headingText =
          heading && heading === formerActivityHeading[a.id]
            ? `<span id="topic-activity" tabindex="-1">${escape(heading)}</span>`
            : escape(heading ?? '')
        const headingHtml = heading
          ? `<h2 id="topic-paragraph-${index}" data-article-block="heading-${index}">${optional ? '选读 · ' : ''}${headingText}</h2>`
          : ''
        const activityLink = experiment
          ? `<p><a href="${base}${experiment.path}">${escape(experiment.entryLabel)}</a></p>`
          : ''
        const activityHtml =
          activity && heading === activity.heading
            ? `<section id="${activityId}" tabindex="-1" data-article-block="${experiment ? 'experiment-' + experiment.kind : 'activity-' + a.id}"><details><summary>${escape(activity.title)}</summary><p>${escape(activity.prompt)}</p><p>${escape(activity.fallback)}</p>${activity.group === 'letter' ? staticLetter : ''}</details>${activityLink}</section>`
            : ''
        const paragraph = `<p data-article-block="paragraph-${index}">${escape(text)}</p>`
        const related = links
          .get(index)
          ?.map(({ eventId, label }) => `<a href="${eventHref(eventId)}">${escape(label)}</a>`)
        const furtherReading = related?.length ? `<p>延伸阅读 · ${related.join(' · ')}</p>` : ''
        const scroll = supplementaryActivities.get(scrollId)
        const extra =
          a.id === 'buddhist-texts-and-networks' && heading === scroll.heading
            ? `<section id="diamond-scroll"><strong>${escape(scroll.title)}</strong><p>${escape(scroll.fallback)}</p></section>`
            : a.id === topicExperiments.clock.topicId && heading === topicExperiments.clock.heading
              ? `<p id="sea-clock"><a href="${base}${topicExperiments.clock.path}">十八世纪 · ${escape(topicExperiments.clock.title)}</a></p>`
              : ''
        const gallery = filmAfter === index ? filmHtml(a.id) : ''
        return headingHtml + activityHtml + extra + paragraph + gallery + furtherReading
      })
      .join('')
    const sources = (a.sources ?? [])
      .map(
        (s) =>
          `<li><a href="${escape(s.url)}">${escape(s.title)}</a>${s.note ? `<p>${escape(s.note)}</p>` : ''}</li>`,
      )
      .join('')
    const introduction = (a.introduction ?? [a.description])
      .map((p, i) => `<p data-article-block="introduction-${i}">${escape(p)}</p>`)
      .join('')
    const pair = a.pairedReading
    const paired = pair
      ? `<nav aria-label="两篇连读"><h2>${escape(pair.name)}</h2><p>${escape(pair.guide)}</p><a href="${base}topics/${articleSlug(pair.id)}/#${activityAnchor(pair.id)}">${pair.next ? '接着读' : '回看上篇'} · ${escape(pair.prompt)}</a></nav>`
      : ''
    const companions = a.relatedArticles?.length
      ? `<nav aria-label="相关专题"><h2>相关专题</h2>${linkList(
          a.relatedArticles,
          (id) => `${base}topics/${articleSlug(id)}/`,
          (item) => item.name,
        )}</nav>`
      : ''
    const trackHref = trackHrefForTopic(a.id, base)
    const lead = a.article.media?.find((item) => item.lead)
    const leadHtml = lead
      ? `<figure data-article-block="media-${lead.id}"><img src="${escape(base + lead.src)}" alt="${escape(lead.alt)}" width="${lead.width}" height="${lead.height}" style="max-width:100%;height:auto"><figcaption>${escape(lead.caption)} · ${escape(lead.credit)}${lead.aiGenerated ? ' · AI生成示意图' : ''}</figcaption></figure>`
      : ''
    const body = `<article data-static-topic><h1 data-article-block="start">${escape(a.name)}</h1>${storyLink(a.id)}${activity ? `<p><a href="#${activityId}">本文互动 · ${escape(activity.title)}</a></p>` : ''}${contents ? `<nav aria-label="文章目录"><ol>${filmLink}${contents}</ol></nav>` : ''}${leadHtml}${introduction}${trackHref ? `<p><a href="${escape(trackHref)}">进入轨迹看全程</a></p>` : ''}${trackLinksHtml(
      '在地图上接着看',
      linksToTracks('article', a.id, base).filter((link) => link.href !== trackHref),
    )}${filmAfter == null ? filmHtml(a.id) : ''}${paragraphs}${a.conclusion ? `<p data-article-block="conclusion">${escape(a.conclusion)}</p>` : ''}${paired}${companions}${sources ? `<section data-article-block="sources"><h2>参考来源</h2><ul>${sources}</ul></section>` : ''}</article><p><a href="${base}topics/">浏览全部专题</a></p>`
    const eventIds = new Set([
      ...(a.relatedEventIds ?? []),
      ...(a.article.mapStops ?? []).map(({ eventId }) => eventId),
      ...(a.article.maps ?? []).flatMap(({ eventIds }) => eventIds ?? []),
    ])
    const topicEvents = [...eventIds].flatMap((id) => {
      const event = eventsById.get(id)
      if (!event) return []
      const { year, dateLabel, title, location, locationNote, coordinates, summary } = event
      return [{ id, year, dateLabel, title, location, locationNote, coordinates, summary }]
    })
    const topicRoutes = (a.routeIds ?? []).flatMap((id) => {
      const route = topicRouteById.get(id)
      return route ? [{ id, name: route.name, period: route.period }] : []
    })
    // Match the HTML order so gzip can refer back to the same paragraphs and sources.
    const { introduction: intro, article, sources: references, ...metadata } = a
    await page(
      `topics/${articleSlug(a.id)}/`,
      `${a.name} · 山河纪`,
      a.description,
      body,
      true,
      true,
      {
        article: { introduction: intro, article, sources: references, ...metadata },
        events: topicEvents,
        routes: topicRoutes,
      },
    )
  }
  for (const event of events) {
    const relatedEvents = relatedReading(event, events, people)
    const nextReading = relatedEvents.length
      ? `<section class="reader-event-relations" aria-labelledby="related-events"><h2 id="related-events">沿着线索，继续读</h2><ul>${relatedEvents.map(({ event: target, label, note }) => `<li><a href="${eventHref(target.id)}">${escape(target.title)}</a> · ${escape(formatEventDate(target))}<p>${escape(label)} · ${escape(note)}</p></li>`).join('')}</ul></section>`
      : ''
    const narrative = event.narrative
      ? event.narrative.sections
          .map(
            (section) =>
              `${section.title ? `<h2>${escape(section.title)}</h2>` : ''}${section.paragraphs.map(paragraphsHtml).join('')}`,
          )
          .join('') + paragraphsHtml(event.narrative.note)
      : (event.details ?? []).map(paragraphsHtml).join('') +
        `<h2>当时是什么局势？</h2>${paragraphsHtml(event.background)}<h2>它改变了什么？</h2>${paragraphsHtml(event.impact)}`
    const related = event.people
      .filter((id) => routes.people[id])
      .map(
        (id) =>
          `<li><a href="${personHref(id)}">${escape(peopleById.get(id)?.name)}</a>${paragraphsHtml(event.peopleNotes?.[id])}${roleSourcesHtml(event.roleSources?.[id], peopleById.get(id)?.name)}</li>`,
      )
      .join('')
    const supplementId = recordActivities[event.id]
    const exercise = supplementaryActivities.get(supplementId)
    const supplement = exercise
      ? `<div data-reading-supplement="${escape(supplementId)}"><strong>${escape(exercise.title)}</strong><p>${escape(exercise.fallback)}</p></div>${supplementalMedia(supplementId)}`
      : ''
    await page(
      `events/${routes.events[event.id]}/`,
      `${event.title} · 山河纪`,
      event.summary,
      `<article><h1>${escape(event.title)}</h1><p>${escape(formatEventDate(event))} · ${escape(event.location)}</p>${paragraphsHtml(event.dateNote)}${paragraphsHtml(event.locationNote)}${paragraphsHtml(event.summary)}${narrative}${supplement}${nextReading}${trackLinksHtml('在地图上接着看', linksToTracks('event', event.id, base))}${related ? `<h2>相关人物</h2><ul>${related}</ul>` : ''}${
        places.some((p) => eventAtPlace(event, p))
          ? `<h2>相关地点</h2>${linkList(
              places.filter((p) => eventAtPlace(event, p)),
              placeHref,
              (p) => p.name,
            )}`
          : ''
      }${sourcesHtml(event.sources)}</article>`,
      true,
    )
  }
  for (const [kind, records] of [
    ['dynasties', dynasties],
    ['polities', worldPolities],
  ]) {
    for (const dynasty of records) {
      const world = kind === 'polities'
      const related = events.filter(
        (event) =>
          (!world || eventRegion(event) !== 'china') &&
          (world ? (event.endYear ?? event.year) : event.year) >= dynasty.from &&
          event.year <= dynasty.to,
      )
      const list = !world && rulerRosters[dynasty.id]
      const roster = list
        ? `<section class="reader-roster"><h2 id="${dynasty.id}-rulers">${escape(list.name)}历代皇帝</h2><p>${escape(list.note)}</p><ol>${list.entries
            .map(
              ({ id, label }) =>
                `<li>${id ? `<a href="${personHref(id)}">${escape(label)}</a>` : escape(label)}</li>`,
            )
            .join(
              '',
            )}</ol>${list.sources.map(({ title, url }) => `<a href="${escape(url)}">${escape(title)}</a>`).join('')}</section>`
        : ''
      const chronologyNote = world
        ? '列出档案时间范围内的世界历史节点，用于同时代对照，不表示这些事件都发生在这一政权境内。'
        : '覆盖这一政权的存续年份，包含同时并立政权和周边地区的事件；按时间顺序阅读。'
      await page(
        `${kind}/${routes[kind][dynasty.id]}/`,
        `${dynasty.name} · 山河纪`,
        dynasty.summary,
        `<article><h1>${escape(dynasty.name)}</h1>${paragraphsHtml(dynasty.summary)}${roster}<p>政权档案纪年：${escape(compactYear(dynasty.from))}—${escape(compactYear(dynasty.to))}</p><p>都城与中心：${escape(dynasty.capital)}</p>${paragraphsHtml(dynasty.dateNote)}${paragraphsHtml(dynasty.context)}${(dynasty.sections ?? []).map((s) => `${s.title ? `<h2>${escape(s.title)}</h2>` : ''}${paragraphsHtml(s.text)}`).join('')}${dynasty.to < MIN_YEAR ? '<p>这一朝代早于本版地图范围（约前2070—1912年）；可阅读档案，暂不绘制这一时期的疆域。</p>' : ''}${related.length ? `<h2>同时期主要大事</h2><p>${chronologyNote}</p>${linkList(related, eventHref, (e) => `${formatEventDate(e)} · ${e.title}`)}` : ''}${sourcesHtml(dynasty.sources)}</article>`,
        true,
      )
    }
  }
  for (const place of places) {
    const intro = placeReading[place.id]
    const related = events.filter((e) => eventAtPlace(e, place))
    const guide = cityGuides[place.id]
    const topicLinks = renderToStaticMarkup(createElement(PlaceTopics, { placeId: place.id, base }))
    const guideHtml = guide
      ? `<section class="city-guide" id="city-guide"><h2>${escape(guide.title)}</h2><ol>${guide.stops
          .map((stop) => {
            const e = related.find((e) => e.id === stop.eventId)
            if (!e) throw new Error('Missing city guide event: ' + stop.eventId)
            return `<li><small>${escape(formatEventDate(e))}</small><h3>${escape(stop.title)}</h3><p>${escape(stop.text)}</p><div><a href="${eventHref(e.id)}">${escape(e.title)}</a><a href="${escape(cityStopMapUrl(base, e, place.coordinates))}">${escape(cityMapLabel(guide, stop, e.year))}</a></div></li>`
          })
          .join('')}</ol></section>`
      : ''
    const peopleIds = new Set(related.flatMap((e) => e.people))
    const visits = journeys.flatMap((journey) =>
      journey.nodes
        .filter((node) => namesPlace(node.location, place))
        .map((node) => ({ person: peopleById.get(journey.personId), node })),
    )
    const sources = [
      ...(intro?.sources ?? []),
      ...visits.flatMap((v) => v.node.sources),
      ...related.flatMap((e) => e.sources),
    ]
    const uniqueSources = [...new Map(sources.map((s) => [JSON.stringify(s), s])).values()]
    await page(
      `places/${routes.places[place.id]}/`,
      `${place.name} · 山河纪`,
      intro?.text ?? `${place.name}的历史事件、地名与已核对行迹。`,
      `<article><h1>${escape(place.name)}</h1><p>${escape(place.modern)}</p>${paragraphsHtml(intro?.text)}<p>不同年代的城址与行政范围有所变化，地图坐标为区域参照。以下汇集本版收录的事件与独立核对的行迹。</p>${topicLinks}${guideHtml}${trackLinksHtml('从这里看轨迹', linksToTracks('place', place.id, base))}<h2>本版地图中的地名标签</h2><p>以下是标签在本版地图中的显示区间，不代表建城、改名或城市存续的准确年代。</p><ul>${place.labels.map((label) => `<li>${escape(label.name)} · ${escape(compactYear(label.from))}—${escape(compactYear(label.to))}年</li>`).join('')}</ul><h2>相关事件</h2>${related.length ? linkList(related, eventHref, (e) => `${formatEventDate(e)} · ${e.title}`) : '<p>此地暂未收录可关联的事件。地名标签本身不代表完整的地方史。</p>'}${
        peopleIds.size
          ? `<h2>事件中的关联人物</h2><p>事件参与、决策等关系不证明本人曾到此地。</p>${linkList(
              people.filter((p) => peopleIds.has(p.id)),
              personHref,
              (p) => p.name,
            )}`
          : ''
      }<h2 id="place-visits">独立核对的行迹记录</h2>${visits.length ? visits.map(({ person, node }) => `<section><h3><a href="${personHref(person.id)}">${escape(person.name)}</a> · ${node.dateApproximate ? '约' : ''}${escape(compactYear(node.year))}年 · ${escape(node.kind)} · ${escape(node.location)}</h3>${paragraphsHtml(node.dateNote)}${paragraphsHtml(node.summary)}${paragraphsHtml(node.locationNote)}<a class="place-visit-map" href="${escape(trackHrefForPerson(person.id, base, node.id))}">在地图上看${escape(person.name)}这一站 →</a></section>`).join('') : '<p>本版尚无匹配的已核对行迹，不从关联事件推断到访。</p>'}${sourcesHtml(uniqueSources)}</article>`,
      true,
    )
  }
  function personPairHtml(id) {
    const pair = pairedReading(id)
    if (!pair) return ''
    const other = peopleById.get(pair.personId)
    const shared = pair.eventId && eventsById.get(pair.eventId)
    const otherLink = `<a href="${personHref(other.id)}">读${escape(other.name)}的档案</a>`
    const eventLink = shared ? `<a href="${eventHref(shared.id)}">${escape(shared.title)}</a>` : ''
    return `<section class="person-pair" aria-label="人物对读"><h2>人物对读</h2><p>${escape(pair.question)}</p><div>${otherLink}${eventLink}</div></section>`
  }
  for (const person of people) {
    const related = eventsForPerson(events, person.id)
    const journey = journeyByPerson.get(person.id)
    const era = personEra(person, journey)
    const eraLink = era
      ? `<a class="person-era-action" href="${escape(personEraUrl(base, person.id, era))}">看人物生活的时代 · 时空柱</a>`
      : ''
    const stops = journey?.nodes.map((node) => {
      const citations = node.sources
        .map(
          (source) =>
            `<li><a href="${escape(source.url)}">${escape(source.title)}</a>${paragraphsHtml(source.note)}</li>`,
        )
        .join('')
      return [
        `<li><strong>${escape(compactYear(node.year))}年 · ${escape(node.title)}</strong>`,
        `<p>${escape(node.location)} · ${escape(node.kind)}</p>`,
        paragraphsHtml(node.summary),
        paragraphsHtml(node.dateNote),
        paragraphsHtml(node.locationNote),
        `<a href="${escape(trackHrefForPerson(person.id, base, node.id))}">在地图上看这一站</a>`,
        trackLinksHtml(
          '从这一站接着读',
          linksFromTrack('person-' + person.id, base, trackRecordHref, node.id),
        ),
        `<ul>${citations}</ul></li>`,
      ].join('')
    })
    const trackId = 'person-' + person.id
    const guide =
      person.id === 'sushi'
        ? trackLinksHtml(
            suShiHuangzhou.title,
            suShiHuangzhou.stops.map((id) => ({
              href: trackHrefForPerson(person.id, base, id),
              label: journey.nodes.find((node) => node.id === id).title,
            })),
          )
        : ''
    const stages = journey?.stages
      ? trackLinksHtml(
          '按段看行迹',
          journey.stages.map(({ title, firstNode }) => ({
            href: trackHrefForPerson(person.id, base, firstNode),
            label: title,
          })),
        )
      : ''
    const itinerary = journey
      ? `<section><h2>活动年谱</h2>${paragraphsHtml(journey.introduction)}<a data-reader-journey-fallback class="person-era-action" href="${escape(trackHrefForPerson(person.id, base))}">在地图上看人物经历</a><button data-reader-journey hidden>在地图上看人物经历</button>${stages}${guide}${trackLinksHtml('沿行迹接着读', linksFromTrack(trackId, base, trackRecordHref))}<details><summary>查看 ${stops.length} 条已核对行迹</summary><ol>${stops.join('')}</ol></details></section>`
      : ''
    await page(
      `people/${routes.people[person.id]}/`,
      `${person.name} · 山河纪`,
      person.summary,
      `<article><h1>${escape(person.name)}</h1><p>人物档案 · ${escape(lifeDates(person))} · ${escape(person.role)}</p>${person.courtesy ? `<p>字 ${escape(person.courtesy)}</p>` : ''}${paragraphsHtml(person.lifeDateNote)}${eraLink}${
        person.id === 'kangxi'
          ? Object.values(kangxiViews)
              .map(
                (v) =>
                  `<a class="person-era-action" href="${escape(base + v.hash)}">${escape(v.title)} · ${escape(v.sub)}</a>`,
              )
              .join('')
          : ''
      }${paragraphsHtml(person.biography)}${personPairHtml(person.id)}${trackLinksHtml('相关航程', linksToTracks('person', person.id, base))}${itinerary || '<p>本版尚未整理此人的行迹。</p>'}${related.length ? `<h2>相关事件</h2><ul>${related.map((event) => `<li><a href="${eventHref(event.id)}">${escape(event.title)}</a> · ${escape(formatEventDate(event))}${paragraphsHtml(event.peopleNotes?.[person.id])}${roleSourcesHtml(person.roleSources?.[event.id], event.title)}</li>`).join('')}</ul>` : '<p>本版暂未收录与此人直接关联的事件。</p>'}${sourcesHtml(person.sources)}</article>`,
      true,
    )
  }
  for (const kind of ['directory', 'people', 'events', 'places', 'dynasties', 'polities']) {
    const { title, description, body } = archiveIndex(kind, base)
    await page(`${kind}/`, `${title} · 山河纪`, description, body)
  }
  // Production reading reuses each page's embedded record; separate development JSON is redundant.
  await rm(resolve(dist, 'data/reading'), { recursive: true, force: true })
  const paths = [
    ...trackPaths,
    'directory/',
    'dynasties/',
    'polities/',
    'places/',
    ...dynasties.map((d) => `dynasties/${routes.dynasties[d.id]}/`),
    ...worldPolities.map((d) => `polities/${routes.polities[d.id]}/`),
    ...places.map((p) => `places/${routes.places[p.id]}/`),
    '',
    'topics/',
    ...experiments.map(({ path }) => path),
    ...storyPaths.values(),
    ...seriesPages.keys(),
    'people/',
    'events/',
    ...readingArticles.map((a) => `topics/${articleSlug(a.id)}/`),
    ...people.map((person) => `people/${routes.people[person.id]}/`),
    ...events.map((event) => `events/${routes.events[event.id]}/`),
  ]
  await writeFile(
    resolve(dist, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.map((p) => `<url><loc>${escape(url(p))}</loc></url>`).join('')}</urlset>\n`,
  )
  await writeFile(
    resolve(dist, 'robots.txt'),
    `User-agent: *\nAllow: /\nSitemap: ${url('sitemap.xml')}\n`,
  )
  console.log(
    `Static HTML ready: ${readingArticles.length} topics, ${people.length} people, ${events.length} events, ${dynasties.length} dynasties, ${worldPolities.length} polities, ${places.length} places, directories, home, sitemap and robots.txt.`,
  )
} finally {
  await server.close()
}
