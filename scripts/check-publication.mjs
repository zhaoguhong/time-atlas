// Check the files that will actually be served, without a SPA fallback or network access.
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative, resolve, sep } from 'node:path'

const dist = resolve(process.argv[2] ?? join(import.meta.dirname, '../dist'))
const read = (file) => readFileSync(join(dist, file), 'utf8')
const files = new Set(
  readdirSync(dist, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => relative(dist, join(entry.parentPath, entry.name)).split(sep).join('/')),
)
const htmlFiles = [...files].filter((file) => file.endsWith('.html'))
let errors = 0
let references = 0
let articles = 0
function fail(file, reason) {
  if (++errors <= 25) console.error(file + ': ' + reason)
}

// build-pages.mjs emits quoted attributes and escapes these five entities in HTML and XML.
const entities = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" }
const decode = (value) => value.replace(/&(amp|lt|gt|quot|#39);/g, (_, key) => entities[key])
function canonicalLinks(html) {
  return [...html.matchAll(/<link\s+rel="canonical"\s+href="([^"]+)"/gi)].map((m) => decode(m[1]))
}
const [home] = canonicalLinks(read('index.html'))
if (!/^https?:\/\/[^?#]+\/$/.test(home)) throw new Error('Invalid homepage canonical: ' + home)
const site = new URL(home)
const pageUrl = (file) => new URL(file.replace(/(^|\/)index\.html$/, '$1'), site).href
const sitemap = new Set()
const xml = read('sitemap.xml')
for (const [, loc] of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
  const url = decode(loc.trim())
  if (sitemap.has(url)) fail('sitemap.xml', 'duplicate ' + url)
  sitemap.add(url)
}
if (!sitemap.has(home) || sitemap.size !== (xml.match(/<url>/g) ?? []).length)
  fail('sitemap.xml', 'expected homepage and one distinct location per URL')
if (
  !read('robots.txt')
    .split(/\r?\n/)
    .includes('Sitemap: ' + new URL('sitemap.xml', site).href)
)
  fail('robots.txt', 'expected sitemap for ' + home)

const ids = new Map()
const anchors = []
function checkLink(file, from, value) {
  if (!value || !URL.canParse(value, from))
    return fail(file, 'invalid URL ' + JSON.stringify(value))
  const url = new URL(value, from)
  if (url.origin !== site.origin) return
  ++references
  if (!url.pathname.startsWith(site.pathname)) return fail(file, 'outside site base ' + value)
  try {
    const path = decodeURIComponent(url.pathname.slice(site.pathname.length))
    const directory = path && !path.endsWith('/') ? path + '/' : path
    const key = files.has(path) ? path : directory + 'index.html'
    if (!files.has(key)) return fail(file, 'missing ' + value)
    // The map uses #year=... and #visual=... as state, not document fragment IDs.
    if (url.hash && key.endsWith('.html') && !(key === 'index.html' && url.hash.includes('=')))
      anchors.push({ file, key, id: decodeURIComponent(url.hash.slice(1)), value })
  } catch {
    fail(file, 'malformed encoding in ' + value)
  }
}

function checkPage(file, url, html, scripts) {
  const links = canonicalLinks(html)
  if (links.length !== 1 || links[0] !== url) fail(file, 'expected one canonical ' + url)
  const og = html.match(/<meta property="og:url" content="([^"]+)"/)?.[1]
  if (!og || decode(og) !== url) fail(file, 'og:url does not match canonical')
  const image = html.match(/<meta property="og:image" content="([^"]+)"/)?.[1]
  if (image) checkLink(file, url, decode(image))
  else fail(file, 'missing og:image')
  if (!/<title>\s*[^<\s]/.test(html) || !/<meta name="description" content="\s*[^"\s]/.test(html))
    fail(file, 'missing page title or description')
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? ''
  if (!/<h1\b[^>]*>\s*[^<\s]/.test(main)) fail(file, 'missing static heading')
  const parts = file.split('/')
  if (parts.length < 3) return
  if (parts.length === 4 && parts[0] === 'topics' && parts[1] === 'series') {
    const ordered = main.match(/<ol aria-label="系列阅读顺序">([\s\S]*?)<\/ol>/)?.[1] ?? ''
    const topics = [...ordered.matchAll(/<li><a href="[^"]*?\/topics\/([\w-]+)\/"/g)].map(
      (item) => item[1],
    )
    if (topics.length < 2 || new Set(topics).size !== topics.length)
      fail(file, 'missing or duplicate series articles')
    return
  }
  ++articles
  const article = main.match(/<article\b[^>]*>([\s\S]*?)<\/article>/)?.[1] ?? ''
  const [body, ...sources] = article.split('<h2>参考来源</h2>')
  if (!/<h1\b[^>]*>\s*[^<\s]/.test(body) || !/<p\b[^>]*>\s*[^<\s]/.test(body))
    fail(file, 'missing static article text')
  if (
    !sources.length ||
    sources.some((section) => !/^\s*<ul>\s*<li>\s*<a href="[^"]+"/.test(section))
  )
    fail(file, 'missing static references')
  if (parts[0] === 'tracks' || parts.length > 3) return
  const schema = scripts.get('article-structured-data')
  if (schema?.['@type'] !== 'Article' || schema.url !== url || schema.mainEntityOfPage !== url)
    fail(file, 'missing or inconsistent Article JSON-LD')
  if (parts[0] === 'topics') {
    if (
      !scripts.get('reading-topic')?.article?.id ||
      !body.includes('data-article-block="paragraph-')
    )
      fail(file, 'missing topic payload or paragraphs')
  } else {
    const key = html.match(/data-record-key="([^"]+)"/)?.[1]
    if (!key || !html.includes('data-static-reader')) fail(file, 'missing static reader')
    if (parts[0] === 'events' || parts[0] === 'people') {
      const id = scripts.get('reading-record')?.id
      if (!id || key !== (parts[0] === 'people' ? 'person:' : 'event:') + id)
        fail(file, 'record payload does not match reader')
    }
  }
}

for (const file of htmlFiles) {
  const url = pageUrl(file)
  const scripts = new Map()
  // Preserve external script URLs, while keeping inline code and serialized records out of the DOM scan.
  const html = read(file)
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi, (_, attrs, text) => {
      const id = attrs.match(/\sid="([^"]+)"/)?.[1]
      if (id && /\stype="application\/(?:ld\+)?json"/.test(attrs)) {
        try {
          scripts.set(id, JSON.parse(text))
        } catch {
          fail(file, 'invalid JSON in ' + id)
        }
      }
      return '<script' + attrs + '></script>'
    })
  if (sitemap.has(url)) checkPage(file, url, html, scripts)
  else {
    // Attribution documents and aliases are served directly but do not belong in the sitemap.
    for (const target of canonicalLinks(html))
      if (!sitemap.has(target)) fail(file, 'canonical absent from sitemap ' + target)
  }
  const pageIds = new Set()
  ids.set(file, pageIds)
  for (const [, attribute, a, b] of html.matchAll(
    /\s(href|src|poster|id)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi,
  )) {
    const value = decode(a ?? b)
    if (attribute.toLowerCase() === 'id') {
      if (pageIds.has(value)) fail(file, 'duplicate id ' + value)
      pageIds.add(value)
    } else checkLink(file, url, value)
  }
}

const pages = new Set(htmlFiles.map(pageUrl))
for (const url of sitemap) if (!pages.has(url)) fail('sitemap.xml', 'no generated page for ' + url)
for (const { file, key, id, value } of anchors)
  if (!ids.get(key)?.has(id)) fail(file, 'missing anchor ' + value)
const manifest = JSON.parse(read('manifest.json'))
const manifestUrl = new URL('manifest.json', site)
for (const key of ['id', 'start_url', 'scope'])
  if (new URL(manifest[key], manifestUrl).href !== home)
    fail('manifest.json', key + ' should point to ' + home)
for (const icon of manifest.icons) checkLink('manifest.json', manifestUrl, icon.src)

console.log(
  `Checked ${home}: ${htmlFiles.length} HTML files, ${sitemap.size} sitemap pages, ` +
    `${articles} static articles, ${references} local references, ${anchors.length} anchors, ${errors} errors.`,
)
if (errors) process.exitCode = 1
