import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import test from 'node:test'

const base = 'https://example.org/atlas/'
const track = base + 'tracks/travel/'
const page = (url, body) => `<title>Atlas</title><meta name="description" content="History" />
  <link rel="canonical" href="${url}"><meta property="og:url" content="${url}">
  <meta property="og:image" content="${base}image.png"><main>${body}</main>`

function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), 'time-atlas-publication-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const write = (file, content) => {
    mkdirSync(dirname(join(dir, file)), { recursive: true })
    writeFileSync(join(dir, file), content)
  }
  const sitemap = (...urls) =>
    write(
      'sitemap.xml',
      '<urlset>' + urls.map((url) => `<url><loc>${url}</loc></url>`).join('') + '</urlset>',
    )
  sitemap(base, track)
  write('robots.txt', 'Sitemap: ' + base + 'sitemap.xml\n')
  write('manifest.json', '{"id":"./","start_url":"./","scope":"./","icons":[{"src":"image.png"}]}')
  write('image.png', 'test')
  write(
    'index.html',
    page(base, '<h1>Atlas</h1><a href="tracks/travel/?route=a&amp;stop=b#station">Travel</a>'),
  )
  write('old/index.html', `<link rel="canonical" href="${track}">`)
  write(
    'tracks/travel/index.html',
    page(
      track,
      `<article><h1>Travel</h1>
    <p id="station">Station</p><a href="/atlas/#year=100&amp;visual=pillar">Map</a>
    <h2>参考来源</h2><ul><li><a href="https://example.net/">Source</a></li></ul></article>
    <script>const sample = '<img src="/missing.jpg">'</script>`,
    ),
  )
  const check = () =>
    spawnSync(process.execPath, [join(import.meta.dirname, 'check-publication.mjs'), dir], {
      encoding: 'utf8',
    })
  return { write, sitemap, check }
}

test('subpath publications support aliases, route state, local fragments and external sources', (t) => {
  const { check } = fixture(t)
  const result = check()
  assert.equal(result.status, 0, result.stderr)
  assert.match(result.stdout, /3 HTML files, 2 sitemap pages, 1 static articles/)
})

test('catches broken assets, subpath escapes, missing anchors and empty static readers', (t) => {
  const { check, write } = fixture(t)
  write(
    'tracks/travel/index.html',
    page(base, '<h1>Travel</h1><img src="/atlas/Image.png"><script src="/app.js"></script>'),
  )
  const result = check()
  assert.equal(result.status, 1)
  for (const error of [
    'expected one canonical',
    'outside site base /app.js',
    'missing /atlas/Image.png',
    'missing anchor',
    'missing static article text',
  ])
    assert.ok(result.stderr.includes(error), result.stderr)
})

test('detects duplicate, missing and nonexistent sitemap entries', (t) => {
  const { check, sitemap } = fixture(t)
  sitemap(base, base, base + 'unwritten/')
  const result = check()
  assert.equal(result.status, 1)
  assert.match(result.stderr, /duplicate https:/)
  assert.match(result.stderr, /canonical absent from sitemap/)
  assert.match(result.stderr, /no generated page/)
})
