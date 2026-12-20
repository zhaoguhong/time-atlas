// Browser compatibility checks v1.0.0 sha256:26133e57acdac384cd0ad2d37e1cb9b044c0c9065233c8dcffa6a25e0c054e4e
import assert from 'node:assert/strict'
import { readdirSync, readFileSync, realpathSync, statSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { extname, join, resolve, sep } from 'node:path'
import { parseArgs } from 'node:util'
import { pathToFileURL } from 'node:url'

// Check emitted assets, including CSS that Astro inlines into individual pages.
const cssLiteral = /\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g
const styleTag = /(<style\b[^>]*>)([\s\S]*?)(<\/style\s*>)/gi
const htmlNoise = /<!--[\s\S]*?-->|<script\b[^>]*>[\s\S]*?<\/script\s*>/gi

function checkMedia(css, file) {
  const text = css.replace(cssLiteral, ' ')
  for (const match of text.matchAll(/@media\b([^{};]+)/gi)) {
    if (/[<>=]/.test(match[1])) {
      throw new Error(
        file + ': use min-/max- queries for older WebViews: ' + match[0].slice(0, 180),
      )
    }
  }
}

function attributes(tag) {
  const attrs = {}
  for (const m of tag.matchAll(/\s([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)) {
    attrs[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4]
  }
  return attrs
}

function checkPage(html, file) {
  const clean = html.replace(htmlNoise, '')
  const viewports = []
  for (const [tag] of clean.matchAll(
    /<(?:meta|link|style|source)\b(?:"[^"]*"|'[^']*'|[^'">])*>/gi,
  )) {
    const attrs = attributes(tag)
    if (/^<meta\b/i.test(tag) && attrs.name?.toLowerCase() === 'viewport') {
      viewports.push((attrs.content ?? '').toLowerCase().replace(/\s/g, '').split(','))
    }
    if (attrs.media)
      checkMedia('@media ' + attrs.media.replace(/&lt;/gi, '<').replace(/&gt;/gi, '>'), file)
  }
  assert.equal(viewports.length, 1, file + ': expected one viewport meta tag')
  const viewport = viewports[0]
  assert(
    viewport.filter((v) => v.startsWith('width=')).length === 1 &&
      viewport.filter((v) => v.startsWith('initial-scale=')).length === 1 &&
      viewport.includes('width=device-width') &&
      viewport.some((v) => /^initial-scale=1(?:\.0+)?$/.test(v)),
    file + ': expected width=device-width, initial-scale=1',
  )
  for (const [, , css] of clean.matchAll(styleTag)) checkMedia(css, file)
}

export function checkStatic(directory) {
  const root = resolve(directory)
  assert(statSync(join(root, 'index.html')).isFile(), 'Missing dist/index.html')
  let html = 0
  let css = 0
  for (const item of readdirSync(root, { recursive: true, withFileTypes: true })) {
    const path = join(item.parentPath, item.name)
    assert(!item.isSymbolicLink(), 'Unexpected symlink in build: ' + path)
    if (!item.isFile()) continue
    if (/\.css$/i.test(item.name)) {
      checkMedia(readFileSync(path, 'utf8'), path)
      css++
    } else if (/\.html?$/i.test(item.name)) {
      checkPage(readFileSync(path, 'utf8'), path)
      html++
    }
  }
  console.log('[compat] ' + html + ' HTML, ' + css + ' CSS: viewport and media queries passed')
}

// Make modern parsers reject selected features. This models individual failures, not an entire WebView.
export function legacyCSS(css) {
  return css
    .replace(/(\d)[dsl]vh\b/gi, '$1unknownvh')
    .replace(/:has\(/gi, ':unsupported-has(')
    .replace(/@container\b/gi, '@unsupported-container')
    .replace(/\bcontainer-type\s*:/gi, 'unsupported-container-type:')
    .replace(/@media\b[^{};]*[<>=][^{};]*\{/gi, '@media not all{')
}

const origin = 'https://compat.invalid'
const types = {
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.html': 'text/html; charset=utf-8',
  '.json': 'application/json',
  '.geojson': 'application/geo+json',
  '.gz': 'application/gzip',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.wasm': 'application/wasm',
  '.jpg': 'image/jpeg',
  '.avif': 'image/avif',
}

// Serve only files under dist. No dev server, SPA fallback, external map tiles or analytics.
function serve(root, legacy, errors, base) {
  return async (route) => {
    const url = new URL(route.request().url())
    if (url.origin !== origin) return route.abort()
    try {
      if (!url.pathname.startsWith(base)) throw new Error('Request outside configured base path')
      const path = decodeURIComponent(url.pathname.slice(base.length - 1))
      const file = realpathSync(
        resolve(root, '.' + path + (path.endsWith('/') ? 'index.html' : '')),
      )
      if (!file.startsWith(root + sep) || !statSync(file).isFile()) throw new Error('Outside build')
      const ext = extname(file)
      const contentType = types[ext] ?? 'application/octet-stream'
      if (legacy && (ext === '.css' || ext === '.html')) {
        const text = readFileSync(file, 'utf8')
        const body =
          ext === '.css'
            ? legacyCSS(text)
            : text.replace(styleTag, (_, start, css, end) => start + legacyCSS(css) + end)
        return route.fulfill({ body, contentType })
      }
      return route.fulfill({ path: file, contentType })
    } catch (error) {
      if (
        error.code !== 'ENOENT' ||
        ['script', 'stylesheet', 'document'].includes(route.request().resourceType())
      ) {
        errors.push(url.pathname + ': ' + error.message)
      }
      return route.fulfill({ status: 404 })
    }
  }
}

async function exercise(browser, scenario, profile, root, { live, base }) {
  const { width, height, legacy = false } = profile
  const mobile = width < 768
  const context = await browser.newContext({
    viewport: { width, height },
    isMobile: mobile,
    hasTouch: mobile,
    reducedMotion: 'reduce',
    locale: 'zh-CN',
    serviceWorkers: 'block',
  })
  const page = await context.newPage()
  page.setDefaultTimeout(live ? 45000 : 20000)
  const errors = []
  const label = [
    browser.browserType().name(),
    browser.version(),
    width + 'x' + height,
    legacy ? 'simulated' : 'native',
    scenario.path,
  ].join(' ')
  try {
    page.on('pageerror', (error) => errors.push(error.message))
    if (!live) await context.route('**/*', serve(root, legacy, errors, base))
    if (legacy)
      await page.addInitScript(() => {
        Reflect.deleteProperty(AbortSignal.prototype, 'throwIfAborted')
        Reflect.deleteProperty(AbortSignal.prototype, 'reason')
      })
    const url = live
      ? new URL(scenario.live)
      : new URL(base + scenario.path.replace(/^\//, ''), origin)
    assert(live ? url.protocol === 'https:' : url.origin === origin, 'Invalid case URL')
    const response = await page.goto(url.href, { waitUntil: 'domcontentloaded' })
    assert(response?.ok(), 'Navigation failed: ' + response?.status())
    if (live) assert.equal(new URL(page.url()).origin, url.origin, 'Unexpected redirect')
    // DOMContentLoaded may precede a blocking stylesheet on a cold connection.
    await page.waitForFunction(() =>
      Array.from(document.querySelectorAll('link[rel~="stylesheet"]')).every(
        (link) => link.disabled || !matchMedia(link.media || 'all').matches || link.sheet,
      ),
    )
    await page.evaluate(async () => {
      await document.fonts.ready
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    })
    // Validate the first visible screen without scrolling a broken control into view.
    async function visible(selector) {
      // Playwright's visible locator can depend on checkVisibility(), absent in Chromium 102.
      const handle = await page
        .waitForFunction((selector) => {
          const el = document.querySelector(selector)
          if (!el) return null
          const { x, y, width, height } = el.getBoundingClientRect()
          const style = getComputedStyle(el)
          if (!width || !height || style.visibility !== 'visible' || style.opacity === '0')
            return null
          return { x, y, width, height }
        }, selector)
        .catch((error) => {
          throw new Error(selector + ' not visible: ' + error.message)
        })
      const b = await handle.jsonValue()
      await handle.dispose()
      assert(
        b && b.x >= -1 && b.y >= -1 && b.x + b.width <= width + 1 && b.y + b.height <= height + 1,
        selector + ' outside viewport: ' + JSON.stringify(b),
      )
      return b
    }
    async function tap(selector) {
      const box = await visible(selector)
      const x = box.x + box.width / 2
      const y = box.y + box.height / 2
      if (mobile) await page.touchscreen.tap(x, y)
      else await page.mouse.click(x, y)
    }
    await scenario.check({ page, visible, tap, width, height, mobile, legacy })
    const metrics = await page.evaluate(async () => {
      await document.fonts.ready
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      return [innerWidth, document.documentElement.scrollWidth, document.body.scrollWidth]
    })
    assert(
      Math.abs(metrics[0] - width) <= 1 && Math.max(...metrics) <= width + 1,
      'Horizontal overflow or desktop viewport: ' + metrics.join('/'),
    )
    assert.equal(errors.length, 0, errors.join('\n'))
    console.log('[compat] OK ' + label)
  } catch (error) {
    const file = join(mkdtempSync(join(tmpdir(), 'compat-')), 'failure.png')
    const screenshot = await page.screenshot({ path: file, timeout: 4000 }).then(
      () => file,
      () => 'unavailable',
    )
    throw new Error(
      [label, error.message, ...new Set(errors), 'Screenshot: ' + screenshot].join('\n'),
      { cause: error },
    )
  } finally {
    await context.close()
  }
}

async function main() {
  const { values } = parseArgs({
    options: {
      base: { type: 'string', default: '/' },
      static: { type: 'boolean' },
      browser: { type: 'boolean' },
      webkit: { type: 'boolean' },
      live: { type: 'boolean' },
      dist: { type: 'string', default: 'dist' },
      chromium: { type: 'string' },
    },
  })
  assert(
    !(values.static && (values.browser || values.webkit || values.live || values.chromium)),
    'Conflicting modes',
  )
  assert(
    !(values.chromium && (values.webkit || values.live)),
    'Use a custom Chromium only on local builds',
  )
  assert(
    /^\/(?:[a-zA-Z0-9_-]+\/)*$/.test(values.base),
    'Invalid base path, expected / or /project/',
  )
  const root = values.live ? null : realpathSync(values.dist)
  if (!values.live && !values.browser) checkStatic(root)
  if (values.static) return
  const { default: cases } = await import(pathToFileURL(resolve('scripts/compat-cases.mjs')))
  assert(Array.isArray(cases) && cases.length, 'Missing site checks')
  const { chromium, webkit } = await import('playwright')
  const engine = values.webkit ? webkit : chromium
  const profiles = [
    { width: 390, height: 844 },
    { width: 1366, height: 900 },
  ]
  if (!values.live && !values.webkit && !values.chromium)
    profiles.unshift({ width: 376, height: 710, legacy: true })
  const browser = await engine.launch(
    values.webkit
      ? {}
      : {
          executablePath: values.chromium,
          args: values.live ? [] : ['--enable-unsafe-swiftshader'],
        },
  )
  try {
    for (const scenario of cases) {
      for (const profile of profiles) await exercise(browser, scenario, profile, root, values)
    }
  } finally {
    await browser.close()
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  main().catch((error) => {
    console.error('[compat]', error.message)
    process.exitCode = 1
  })
}
