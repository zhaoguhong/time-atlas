import { readdir, readFile, stat } from 'node:fs/promises'
import { posix } from 'node:path'
import { gzipSync } from 'node:zlib'
import { expect, test } from '@playwright/test'
import { setSheet } from './mobile-sheet-helpers'

const paths = [
  ['/people/li-bai/', '李白'],
  ['/events/battle-of-chibi/', '赤壁之战'],
  ['/dynasties/tang/', '唐朝'],
  ['/polities/roman-empire/', '罗马帝国'],
  ['/places/changan/', '长安 / 西安'],
] as const

test('publication keeps original map metadata and ships only unique runtime windows', async () => {
  const original = JSON.parse(await readFile('public/data/provenance.json', 'utf8'))
  const published = JSON.parse(await readFile('dist/data/provenance.json', 'utf8'))
  const files = new Map<string, string>()
  expect(published.epochs).toHaveLength(original.epochs.length)
  for (const [index, epoch] of published.epochs.entries()) {
    expect(epoch.id).toBe(original.epochs[index].id)
    expect(epoch.sourceChunks).toEqual(original.epochs[index].chunks)
    expect(epoch.chunks.length).toBeGreaterThanOrEqual(epoch.sourceChunks.length)
    for (const { file, sha256 } of epoch.chunks) {
      expect(file).toMatch(/\.json$/)
      files.set(sha256, file)
    }
  }
  const shipped = (await readdir('dist/data/maps', { recursive: true, withFileTypes: true }))
    .filter((entry) => entry.isFile())
    .map((entry) => posix.join(entry.parentPath.replaceAll('\\', '/'), entry.name))
  expect(shipped.sort()).toEqual([...files.values()].map((file) => 'dist/data/maps/' + file).sort())
  expect(await readdir('dist/assets')).not.toContainEqual(expect.stringMatching(/^qing-.*\.json$/))
})

test('production ships only the current hashed source files for places and periods', async () => {
  const files = JSON.parse(await readFile('src/data/generated/reading-sources.json', 'utf8'))
  const names = [...new Set(Object.values(files))].map((hash) => `reading-sources-${hash}.json`)
  expect((await readdir('dist/data/reading-sources')).sort()).toEqual(names.sort())
  expect(await readdir('dist/assets')).not.toContainEqual(
    expect.stringMatching(/^reading-sources-/),
  )
  for (const name of names) {
    const path = 'data/reading-sources/' + name
    expect((await readFile('dist/' + path)).equals(await readFile('public/' + path)), name).toBe(
      true,
    )
  }
})

test('publication reuses HTML records and no longer distributes duplicate reading JSON', async () => {
  await expect(stat('dist/data/reading')).rejects.toThrow()
  const topic = await readFile('dist/topics/silk-road/index.html', 'utf8')
  const body = topic.indexOf('</article>')
  const data = topic.match(/<script id="reading-topic" type="application\/json">(.*?)<\/script>/s)!
  expect(body).toBeGreaterThan(0)
  expect(data.index).toBeGreaterThan(body)
  expect(JSON.parse(data[1])).not.toHaveProperty('guides')
  for (const [path] of paths.slice(0, 2)) {
    const html = await readFile(`dist${path}index.html`, 'utf8')
    const payload = JSON.parse(
      html.match(/id="reading-record" type="application\/json">(.*?)<\/script>/s)![1],
    )
    expect(payload.id).toBeTruthy()
    expect(payload.sources.length).toBeGreaterThan(0)
    expect(payload.biography || payload.narrative || payload.background).toBeTruthy()
    expect(payload.coordinates).toBeUndefined()
  }
})

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
  { width: 844, height: 390 },
]) {
  test(`light reading, optional atlas, storage and native navigation ${viewport.width}`, async ({
    page,
    baseURL,
    browserName,
  }, info) => {
    await page.setViewportSize(viewport)
    const errors: string[] = []
    const requests: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('request', (r) => requests.push(r.url()))
    for (const [path, title] of paths) {
      requests.length = 0
      await page.goto(path)
      await expect(page.locator('.reader-body h1')).toHaveText(title)
      await page.waitForLoadState('networkidle')
      expect(
        requests.filter((url) =>
          /geojson|\/data\/maps\/|interactive-entry|app-entry|maplibre|reading-catalog|reading\/.*json/.test(
            url,
          ),
        ),
      ).toEqual([])
      await expect(page.locator('canvas,.atlas-app')).toHaveCount(0)
      expect(
        await page.evaluate(() =>
          performance
            .getEntriesByType('resource')
            .filter((r) => r.name.endsWith('.js'))
            .reduce((sum, r) => sum + (r as PerformanceResourceTiming).decodedBodySize, 0),
        ),
      ).toBeLessThan(20_000)
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      )
      await page.screenshot({ path: info.outputPath(`${path.split('/')[1]}-reader.png`) })
    }
    await page.goto('/people/li-bai/')
    await page.getByRole('button', { name: '收藏', exact: true }).click()
    await expect(page.getByRole('button', { name: '已收藏', exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    // WebKit allows the click to write and only exposes a read permission.
    await page
      .context()
      .grantPermissions(
        browserName === 'webkit' ? ['clipboard-read'] : ['clipboard-read', 'clipboard-write'],
      )
    await page.getByRole('button', { name: '分享', exact: true }).click()
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      new URL('/people/li-bai/', baseURL).href,
    )

    // Use the reader's stable layout for position checks after dismissing the share status.
    await page.reload()
    const readingPosition = await page.evaluate(() => {
      const scroller = document.scrollingElement!
      const middle = Math.floor((scroller.scrollHeight - scroller.clientHeight) / 2)
      window.scrollTo({ top: Math.min(middle, 400), behavior: 'instant' })
      return window.scrollY
    })
    expect(readingPosition).toBeGreaterThan(0)
    const savedPosition = () =>
      page.evaluate(() =>
        Number(localStorage.getItem('time-atlas:reader-position:/people/li-bai/')),
      )
    const expectRestoredPosition = () =>
      expect.poll(() => page.evaluate(() => window.scrollY)).toBe(readingPosition)
    await expect.poll(savedPosition).toBe(readingPosition)
    await page.reload()
    await expectRestoredPosition()
    await expect(page.getByRole('button', { name: '已收藏', exact: true })).toBeAttached()
    await page.getByRole('button', { name: '在地图中查看', exact: true }).click()
    await expect(page.locator('.person-biography')).toBeVisible()
    await expect(page.locator('.map-canvas')).toHaveAttribute('data-rendered', 'true')
    await expect(page).toHaveURL('/people/li-bai/')
    await page.reload()
    await expect(page.locator('.reader-body h1')).toHaveText('李白')
    await expectRestoredPosition()
    await page.getByRole('button', { name: '在地图中查看', exact: true }).click()
    // Reloading the map can start a native scroll to the top after first paint.
    // The next visit must save the same position the reader initially restored.
    expect(await savedPosition()).toBe(readingPosition)
    await expect(page.locator('.person-biography')).toBeVisible()
    await expect(page.locator('.map-canvas')).toHaveAttribute('data-rendered', 'true')
    const event = page.locator('.person-events a').first()
    const destination = await event.getAttribute('href')
    const response = page.waitForResponse(
      (r) => new URL(r.url()).pathname === destination && r.request().resourceType() === 'fetch',
    )
    await event.click()
    expect((await response).status()).toBe(200)
    await expect(page.locator('.event-detail .reference-list')).toBeVisible()
    await page.goBack()
    await expect(page.locator('.person-detail h2')).toHaveText('李白字 太白')
    const header = page.getByRole('banner')
    const reader = header.getByRole('link', { name: '打开独立阅读页', exact: true })
    await expect(reader).toBeHidden()
    await expect(page.getByText('专注阅读 · 关闭地图', { exact: true })).toHaveCount(0)
    await header.getByRole('button', { name: '更多操作' }).click()
    await expect(reader).toHaveAttribute('href', '/people/li-bai/')
    await reader.click()
    await expect(page.locator('.reader-body h1')).toHaveText('李白')
    await expect(page.locator('canvas,.atlas-app')).toHaveCount(0)
    await expectRestoredPosition()
    await page.goto('/')
    await expect(page.locator('.home-resume')).toContainText('李白')
    await page.locator('.home-resume').click()
    await expect(page.locator('.reader-body h1')).toHaveText('李白')
    expect(errors).toEqual([])
  })
}

test('directory search and night mode remain small native enhancements', async ({ page }) => {
  await page.goto('/people/')
  await page.getByLabel('查找本页记录').fill('李白 詩人')
  await expect(page.locator('.reader-body > ul > li:visible')).toHaveCount(1)
  const more = page.locator('summary[aria-label="更多操作"]')
  await more.click()
  await page.getByRole('button', { name: '切换日间与夜间模式' }).click()
  await expect(more).toBeFocused()
  await expect(page.locator('html')).toHaveAttribute('data-color-mode', 'dark')
  await page.locator('.reader-body li:visible a').click()
  await expect(page.locator('.reader-body h1')).toHaveText('李白')
  await expect(page.locator('html')).toHaveAttribute('data-color-mode', 'dark')
  const chapter = page.locator('.reader-sidebar a').first()
  const anchor = await chapter.getAttribute('href')
  await chapter.click()
  const heading = await page.locator(anchor!).boundingBox()
  const actions = await page.locator('.reader-actions').boundingBox()
  expect(heading!.y).toBeGreaterThanOrEqual(actions!.y + actions!.height)
})

test('slow topic startup transfers the paragraph already visible in static HTML', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.addInitScript(() => {
    localStorage.setItem(
      'time-atlas:topic-article:v7:silk-road',
      JSON.stringify({ block: 'introduction-0', offset: 0 }),
    )
  })
  let releaseApp!: () => void
  const holdApp = new Promise<void>((resolve) => {
    releaseApp = resolve
  })
  await page.route(/\/assets\/topic-entry-.*\.js$/, async (route) => {
    await holdApp
    await route.continue()
  })
  await page.goto('/topics/silk-road/')
  const paragraph = page.locator('.seo-content article p').filter({ hasText: '西域都护' }).first()
  const text = await paragraph.innerText()
  try {
    await paragraph.evaluate((element) => {
      const box = element.getBoundingClientRect()
      window.scrollBy(0, box.top + box.height / 3)
    })
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(500)
  } finally {
    releaseApp()
  }

  const resumed = page.locator('.topic-article p').getByText(text, { exact: true })
  await expect(resumed).toBeVisible()
  await expect
    .poll(() =>
      resumed.evaluate((element) => {
        const box = element.getBoundingClientRect()
        const panelTop = element.closest('.panel-scroll')!.getBoundingClientRect().top
        return Math.abs((panelTop - box.top) / box.height - 1 / 3)
      }),
    )
    .toBeLessThan(0.08)
})

test('Silk Road maps render on entering the viewport and release their canvases', async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const requests: string[] = []
  page.on('request', (r) => requests.push(r.url()))
  await page.goto('/topics/silk-road/')
  await expect(page.locator('.topic-introduction h1')).toBeVisible()
  await page.waitForLoadState('networkidle')
  expect(
    requests.filter((url) =>
      /geojson|\/data\/maps\/|\/images\/terrain\/|maplibre|app-entry|HistoryMap|RouteMap|TopicInlineMap|HistoryLab-/.test(
        url,
      ),
    ),
  ).toEqual([])
  const scripts = new Set(
    requests.map((url) => new URL(url).pathname).filter((path) => path.endsWith('.js')),
  )
  const scriptBytes = (
    await Promise.all([...scripts].map((path) => readFile(`dist${path}`)))
  ).reduce((sum, script) => sum + gzipSync(script).byteLength, 0)
  expect(scriptBytes).toBeGreaterThan(0)
  expect(scriptBytes).toBeLessThanOrEqual(200 * 1024)
  await info.attach('topic-initial-javascript', {
    body: `${scriptBytes} bytes gzipped`,
    contentType: 'text/plain',
  })

  const contents = page.getByRole('navigation', { name: '文章目录' })
  await contents.getByRole('button', { name: '文章目录', exact: true }).click()
  await contents.getByRole('button', { name: '路线总览', exact: true }).click()
  await expect(page.locator('#topic-route-overview')).toBeInViewport()
  const figure = page.locator('.topic-map-figure').first()
  await figure.scrollIntoViewIfNeeded()
  await expect(figure.locator('.topic-map-visibility')).toHaveAttribute('aria-expanded', 'true')
  await expect(figure.locator('.topic-inline-map')).toHaveAttribute('data-ready', 'true')
  await page.screenshot({ path: info.outputPath('requested-map.png') })
  const expand = figure.locator('.topic-map-enlarge')
  await expand.scrollIntoViewIfNeeded()
  const position = (await expand.boundingBox())!.y
  await expand.click()
  const dialog = page.getByRole('dialog', { name: /^放大地图：/ })
  await expect(dialog.locator('canvas')).toBeVisible()
  await dialog.getByRole('button', { name: '关闭地图，返回文章' }).click()
  await expect(dialog).toHaveCount(0)
  await expect(expand).toBeFocused()
  expect((await expand.boundingBox())!.y).toBeCloseTo(position, 0)
  await figure.locator('.topic-map-visibility').click()
  await expect(figure.locator('canvas')).toHaveCount(0)
  const overview = page.locator('.topic-route-overview')
  await overview.scrollIntoViewIfNeeded()
  await expect(overview.locator('.topic-route-map')).toHaveAttribute('data-ready', 'true')
  await overview.locator('.topic-route-visibility').click()
  await expect(page.locator('canvas')).toHaveCount(0)
  await page.locator('.letter-map').scrollIntoViewIfNeeded()
  await expect(page.locator('.letter-relief image')).toHaveCount(12)
})

test('related topic events keep the canvas off until the reader requests it', async ({ page }) => {
  const requests: string[] = []
  page.on('request', (r) => requests.push(r.url()))
  await page.goto('/topics/silk-road/')
  await page.locator('.topic-events-summary').click()
  const chapter = page.locator('.topic-chapter-list li').first().getByRole('button')
  requests.length = 0
  await chapter.click()
  await expect(page.locator('.event-detail h2')).toBeVisible()
  await page.waitForLoadState('networkidle')
  expect(
    requests.filter((url) =>
      /geojson|\/data\/maps\/|maplibre|HistoryMap|RouteMap|TopicInlineMap|HistoryLab-/.test(url),
    ),
  ).toEqual([])
  await expect(page.locator('canvas')).toHaveCount(0)
  await page.goBack()
  await expect(page).toHaveURL(/\/topics\/silk-road\/$/)
  await expect(chapter).toBeInViewport()
  await chapter.click()
  await expect(page.locator('.event-detail h2')).toBeVisible()
  await page.locator('.main-nav').getByRole('button', { name: '地图', exact: true }).click()
  await expect(page.locator('.map-canvas')).toHaveAttribute('data-rendered', 'true')
})

test('the workspace loads only the requested topic and can retry without leaving it', async ({
  page,
}) => {
  const requests: string[] = []
  page.on('request', (request) => {
    const path = new URL(request.url()).pathname
    if (/\/topics\/[^/]+\/$/.test(path)) requests.push(path)
  })
  await page.goto('/#view=tours')
  const link = page.locator('.tour-card[href$="/topics/silk-road/"]')
  await expect(link).toBeVisible()
  expect(requests).toEqual([])
  await page.route('**/topics/silk-road/', (route) => route.fulfill({ status: 503 }))
  await link.click()
  await expect(page.getByRole('status').filter({ hasText: '专题正文暂时未能载入' })).toBeVisible()
  await page.unroute('**/topics/silk-road/')
  await page.getByRole('button', { name: '重试', exact: true }).click()
  await expect(page.locator('[data-article-block="introduction-0"]')).toContainText('敦煌')
  await expect(page).toHaveURL(/\/topics\/silk-road\/$/)
  expect(new Set(requests)).toEqual(new Set(['/topics/silk-road/']))
  await expect(page.locator('canvas')).toHaveCount(0)
})

for (const viewport of [
  { width: 320, height: 568 },
  { width: 844, height: 390 },
]) {
  test(
    'compact record contents and share fallback stay reachable at ' + viewport.width,
    async ({ page }) => {
      await page.setViewportSize(viewport)
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.addInitScript(() => {
        Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined })
      })
      await page.goto('/people/su-shi/')
      const menu = page.locator('.reader-contents-menu')
      const toggle = menu.locator('summary')
      await expect(toggle).toBeInViewport()
      await page.getByRole('button', { name: '收藏', exact: true }).click()
      await expect(page.getByRole('button', { name: '已收藏', exact: true })).toBeVisible()
      const toolbar = page.locator('.reader-actions')
      expect((await toolbar.boundingBox())!.height).toBeLessThan(70)
      await toggle.click()
      const link = menu.getByRole('link', { name: '相关事件' })
      await expect(link).toBeInViewport()
      await link.press('Escape')
      await expect(toggle).toBeFocused()
      await toggle.press('Enter')
      await link.click()
      await expect(link).toBeHidden()
      const heading = page.getByRole('heading', { name: '相关事件', exact: true })
      await expect(heading).toBeInViewport()
      const bar = (await toolbar.boundingBox())!
      expect((await heading.boundingBox())!.y).toBeGreaterThanOrEqual(bar.y + bar.height)
      const top = await page.evaluate(() => window.scrollY)
      await page.getByRole('button', { name: '分享', exact: true }).click()
      const message = page.locator('[data-reader-status]')
      await expect(message).toContainText('/people/su-shi/')
      await expect(message).toBeInViewport()
      expect(await page.evaluate(() => window.scrollY)).toBe(top)
      await page.keyboard.press('Escape')
      await expect(message).toBeHidden()
    },
  )
}

test('home requests one catalog and keeps initial map scripts including the worker below 900 KiB', async ({
  page,
}, info) => {
  const requests: string[] = []
  page.on('request', (r) => requests.push(new URL(r.url()).pathname))
  await page.goto('/')
  await expect(page.locator('.map-canvas')).toHaveAttribute('data-rendered', 'true')
  const catalogs = requests.filter((path) => path.includes('reading-catalog-'))
  expect(catalogs).toHaveLength(1)
  expect(
    requests.filter((path) =>
      /polity-reading-|topic-chapters-|person-reading-links-|reading-sources-/.test(path),
    ),
  ).toEqual([])
  const catalogBytes = gzipSync(await readFile('dist' + catalogs[0])).byteLength
  const geography = [...new Set(requests.filter((path) => path.endsWith('.geojson')))]
  expect(geography).toEqual(
    expect.arrayContaining([
      '/data/land.geojson',
      '/data/lakes.geojson',
      '/data/rivers_lake_centerlines.geojson',
    ]),
  )
  const geographyBytes = (
    await Promise.all(
      geography.map(async (path) => gzipSync(await readFile('dist' + path)).byteLength),
    )
  ).reduce((sum, size) => sum + size, 0)
  expect(catalogBytes).toBeLessThanOrEqual(400 * 1024)
  expect(geographyBytes).toBeLessThanOrEqual(320 * 1024)
  const scripts = [...new Set(requests.filter((path) => path.endsWith('.js')))]
  expect(scripts.some((path) => path.includes('maplibre-gl-worker'))).toBe(true)
  const sizes = await Promise.all(
    scripts.map(async (path) => gzipSync(await readFile('dist' + path)).byteLength),
  )
  const bytes = sizes.reduce((sum, size) => sum + size, 0)
  await info.attach('map-initial-javascript', {
    body: JSON.stringify({ bytes, scripts, catalogBytes, geography, geographyBytes }),
    contentType: 'application/json',
  })
  expect(bytes).toBeLessThanOrEqual(900 * 1024)
})

test('a failed topic module keeps the static article usable and offers a working reload', async ({
  page,
}) => {
  const module = /\/assets\/topic-entry-.*\.js$/
  await page.route(module, (route) => route.abort())
  await page.goto('/topics/silk-road/')
  await expect(page.locator('.seo-content article')).toContainText('西域都护')
  const retry = page.locator('[data-atlas-retry]')
  await expect(retry).toBeInViewport()
  await page.unroute(module)
  await retry.click()
  await expect(page.locator('.topic-introduction h1')).toBeVisible()
  await expect(retry).toHaveCount(0)
})

test('optional map commentary loads once, rejects mismatched steps and recovers without losing the event', async ({
  page,
}) => {
  const chapters = /\/assets\/topic-chapters-.*\.json$/
  let attempts = 0
  await page.route(chapters, async (route) => {
    attempts++
    if (attempts === 1)
      return route.fulfill({ status: 200, json: { 'silk-road': [{ eventId: 'wrong' }] } })
    return route.continue()
  })
  await page.goto('/#tour=silk-road&step=0')
  const panel = page.locator('.topic-chapter-context')
  await expect(panel.getByRole('alert')).toContainText('本章导读暂时无法加载')
  const address = page.url()
  const title = await page.locator('.event-detail h2').first().innerText()
  await panel.getByRole('button', { name: '重试加载导读' }).click()
  await expect(panel.locator('.topic-map-reading p')).not.toHaveText('')
  await expect(page).toHaveURL(address)
  await expect(page.locator('.event-detail h2').first()).toHaveText(title)
  expect(attempts).toBe(2)
  await panel.getByRole('button', { name: '专题导读与目录' }).click()
  await page.getByRole('button', { name: '继续第 1 则史事' }).click()
  await expect(panel.locator('.topic-map-reading p')).not.toHaveText('')
  expect(attempts).toBe(2)
})

test('optional encyclopedia links can retry while the biography and chronology remain usable', async ({
  page,
}) => {
  let attempts = 0
  await page.route(/\/assets\/person-reading-links-.*\.json$/, (route) =>
    ++attempts === 1 ? route.fulfill({ status: 503 }) : route.continue(),
  )
  await page.goto('/people/su-shi/')
  await page.getByRole('button', { name: '在地图中查看', exact: true }).click()
  const links = page.getByRole('region', { name: '苏轼的延伸阅读' })
  const retry = links.getByRole('button', { name: '重试加载人物百科链接' })
  await expect(retry).toBeVisible()
  await expect(page.locator('.person-biography')).toContainText('苏轼')
  const chronology = links.getByRole('link', { name: /生平年谱/ }).first()
  await expect(chronology).toBeVisible()
  const href = await chronology.getAttribute('href')
  await retry.click()
  await expect(links.getByRole('link', { name: /百科介绍/ })).toBeVisible()
  await expect(chronology).toHaveAttribute('href', href!)
  await expect(retry).toHaveCount(0)
  expect(attempts).toBe(2)
})

test('polity introductions load on demand and preserve facts and sources on a failed request', async ({
  page,
}) => {
  let requests = 0
  await page.route(/\/assets\/polity-reading-.*\.json$/, (route) =>
    ++requests === 1 ? route.fulfill({ status: 500 }) : route.continue(),
  )
  await page.goto('/polities/roman-empire/')
  await expect(page.locator('.reader-body h1')).toHaveText('罗马帝国')
  expect(requests).toBe(0)
  await page.getByRole('button', { name: '在地图中查看', exact: true }).click()
  const detail = page.locator('.dynasty-detail')
  await expect(detail.getByRole('alert')).toContainText('政权介绍暂时无法加载')
  await expect(detail.locator('.dynasty-facts')).toContainText('罗马')
  await expect(detail.locator('.reference-list a').first()).toBeVisible()
  const address = page.url()
  await detail.getByRole('button', { name: '重试加载政权介绍' }).click()
  await expect(detail.locator('.dynasty-context')).not.toHaveText('')
  await expect(detail.locator('.dynasty-reading-section').first()).toBeVisible()
  await expect(page).toHaveURL(address)
  const search = page.getByRole('combobox', { name: '搜索历史事件、人物或地名' })
  await search.fill('唐朝')
  await search.press('Enter')
  await expect(detail.locator('h2')).toHaveText('唐朝')
  await expect(detail.locator('.dynasty-context')).not.toHaveText('')
  expect(requests).toBe(2)
})

test.describe('topic event view switch', () => {
  test.use({ hasTouch: true })
  test('keeps the selected chapter when opened before the first restoration frame', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 844 })
    const start = new Date('2026-01-01T00:00:00Z')
    await page.clock.install({ time: start })
    await page.clock.pauseAt(new Date(start.getTime() + 1000))
    await page.goto('/topics/silk-road/')
    await page.locator('.topic-events-summary').click()
    const chapter = page.locator('.topic-chapter-list button[data-event-id="zhangqian"]')
    await chapter.click()
    await page.clock.resume()
    await expect(page).toHaveURL('/events/zhangqian/')
    await page.goBack()
    await expect(page).toHaveURL('/topics/silk-road/')
    await expect(chapter).toBeInViewport()
  })

  for (const width of [1440, 390]) {
    test(`opens the requested pillar without fetching a map at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 })
      const maps: string[] = []
      page.on('request', (request) => {
        if (
          /geojson|\/data\/maps\/|maplibre|HistoryMap|RouteMap|TopicInlineMap|HistoryLab-/.test(
            request.url(),
          )
        )
          maps.push(request.url())
      })
      await page.goto('/topics/silk-road/')
      await page.locator('.topic-events-summary').click()
      const chapter = page.locator('.topic-chapter-list li').first().getByRole('button')
      maps.length = 0
      await chapter.click()
      const article = page.locator('.event-detail')
      const title = await article.locator('h2').innerText()
      const link = article.getByRole('button', { name: '在时空柱中对照', exact: true })
      await expect(link).toBeVisible()
      await expect(page.locator('.atlas-app')).toHaveAttribute('data-canvas-enabled', 'false')
      if (width === 390) await link.tap()
      else await link.press('Enter')
      await expect(page.locator('.pillar-stage')).toBeInViewport()
      await expect(article.locator('h2')).toHaveText(title)
      await expect(page.locator('.map-canvas')).toHaveCount(0)
      expect(maps).toEqual([])
      await page.goBack()
      await expect(page.locator('.atlas-app')).toHaveAttribute('data-canvas-enabled', 'false')
      await expect(page.locator('.pillar-stage')).toHaveCount(0)
      await expect(article.locator('h2')).toHaveText(title)
      await page.goBack()
      await expect(page).toHaveURL('/topics/silk-road/')
      await expect(chapter).toHaveAttribute('data-event-id', 'zhangqian')
      await expect(chapter).toBeInViewport()
      expect(maps).toEqual([])
    })
  }
})

for (const [path, group, width] of [
  ['/events/guandu/', '荀攸的出处', 320],
  ['/people/xun-you/', '官渡之战的出处', 1440],
] as const) {
  test(`reads the exact passage from embedded data without another request at ${width}px`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width, height: 800 })
    await page.emulateMedia({ colorScheme: 'dark' })
    const requests: string[] = []
    page.on('request', (request) => {
      const url = new URL(request.url())
      if (
        url.hostname === 'zh.wikisource.org' ||
        /^\/(?:events|people)\/|\/data\/reading[/-]/.test(url.pathname)
      )
        requests.push(url.pathname)
    })
    await page.goto(path)
    await expect(page.locator('html')).toHaveAttribute('data-color-mode', 'dark')
    const source = page
      .getByRole('group', { name: group, exact: true })
      .getByRole('link', { name: /荀攸传/ })
    await expect(source).toHaveAttribute('href', 'https://zh.wikisource.org/wiki/三國志/卷10#荀攸')
    await source.scrollIntoViewIfNeeded()
    await expect(source).toBeInViewport({ ratio: 1 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await page.screenshot({ path: info.outputPath('passage-static.png') })
    await page.getByRole('button', { name: '在地图中查看', exact: true }).click()
    await expect(page.locator('.map-canvas')).toHaveAttribute('data-rendered', 'true')
    if (width === 320) await setSheet(page, 'reading')
    await expect(source).toHaveAttribute(
      'href',
      new URL('https://zh.wikisource.org/zh-hans/三國志/卷10#荀攸').href,
    )
    await source.scrollIntoViewIfNeeded()
    await expect(source).toBeInViewport({ ratio: 1 })
    expect(
      await source.evaluate((node) => node.getBoundingClientRect().height),
    ).toBeGreaterThanOrEqual(44)
    await page.screenshot({ path: info.outputPath('passage-map.png') })
    expect(requests).toEqual([path])
  })
}
