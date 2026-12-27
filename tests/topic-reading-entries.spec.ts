import { articleSlugs } from '../src/data/article-slugs'
import { readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { TOPIC_CHAPTER_DURATION_MS } from '../src/lib/playback'
import { articleGroups } from '../src/data/article-groups'
import { explorationParams } from './reading-url-helpers'

const eventSlugs: Record<string, string> = JSON.parse(
  readFileSync('src/data/generated/reading-routes.json', 'utf8'),
).events

const ids = process.env.READING_PILOT
  ? ['opium-wars', 'silk-road']
  : articleGroups.map(([id]) => id)
const routeArticles = [
  {
    id: 'silk-road',
    routes: [
      'silk-north',
      'silk-south',
      'xuanzang-west',
      'zheng-seventh',
      'gama-outbound',
      'zheng-first',
      'zheng-mecca',
    ],
  },
  {
    id: 'age-of-exploration',
    routes: [
      'columbus-first',
      'gama-outbound',
      'first-circumnavigation',
      'dias-cape',
      'cabral-india',
      'cabot-atlantic',
      'cartier-lawrence',
    ],
  },
  { id: 'buddhist-texts-and-networks', routes: ['xuanzang-west', 'ganjin-fifth', 'ganjin-sixth'] },
]

function mapViewState(page: Page) {
  const params = new URLSearchParams(new URL(page.url()).hash.slice(1))
  return Object.fromEntries(
    ['year', 'scope', 'category', 'lng', 'lat', 'zoom'].map((key) => [key, params.get(key)]),
  )
}
for (const viewport of [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
  { width: 844, height: 390 },
]) {
  test(`专题入口布局与完整索引 ${viewport.width}`, async ({ page }, info) => {
    test.setTimeout(120000) // Traverses the complete directory in a single browser context.
    await page.setViewportSize(viewport)
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    for (const id of ids) {
      await page.goto(`/topics/${articleSlugs[id]}/`)
      await expect(page.locator('.topic-reader-layout')).toHaveAttribute(
        'data-link-layout',
        'compact',
      )
      await expect(page.locator('.topic-map-stop')).toHaveCount(0)
      const links = page.locator('.topic-event-link')
      for (const link of await links.all()) {
        const box = await link.boundingBox()
        expect(box!.height).toBeGreaterThanOrEqual(44)
        expect(box!.width).toBeGreaterThanOrEqual(44)
        await expect(link.locator('svg')).toHaveCount(0)
      }
      const index = page.locator('.topic-related-events details')
      if (await index.count()) {
        await expect(index).not.toHaveAttribute('open', '')
        await index.locator('summary').click()
        await expect(index).toHaveAttribute('open', '')
        const allIds = await index
          .locator('[data-event-id]')
          .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('data-event-id')))
        expect(new Set(allIds).size).toBe(allIds.length)
        for (const link of await links.all())
          expect(allIds).toContain(await link.getAttribute('data-event-id'))
        await expect(index.locator('.topic-chapter-list p')).toHaveCount(0)
        await index.locator('summary').click()
      }
      if (
        ['opium-wars', 'silk-road', 'buddhist-texts-and-networks', 'porcelain-world'].includes(id)
      ) {
        if (await links.count()) await links.first().scrollIntoViewIfNeeded()
        else await page.locator('.topic-article h2').first().scrollIntoViewIfNeeded()
        await page.screenshot({ path: info.outputPath(`${id}-${viewport.width}.png`) })
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        viewport.width,
      )
    }
    expect(errors).toEqual([])
  })

  test(`索引展开、刷新与事件往返 ${viewport.width}`, async ({ page }) => {
    await page.setViewportSize(viewport)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/topics/late-qing-reforms/')
    const details = page.locator('.topic-related-events details')
    await details.locator('summary').click()
    const target = details.locator('[data-event-id="fuzhou-shipyard"]')
    await target.scrollIntoViewIfNeeded()
    await expect(target).toBeInViewport()
    await page.reload()
    await expect(details).toHaveAttribute('open', '')
    await expect(target).toBeInViewport()
    await target.click()
    await expect(page.locator('.event-detail h2')).toBeVisible()
    await page.getByRole('button', { name: '专题导读与目录', exact: true }).click()
    await expect(details).toHaveAttribute('open', '')
    await expect(target).toBeInViewport()
    await details.locator('summary').click()
    await expect(details).not.toHaveAttribute('open', '')
    const toc = page.getByRole('navigation', { name: '文章目录', exact: true })
    if (viewport.width <= 900)
      await toc.getByRole('button', { name: '文章目录', exact: true }).click()
    await toc.getByRole('button', { name: '相关史事', exact: true }).click()
    await expect(details).toHaveAttribute('open', '')
    await expect(details.locator('summary')).toBeInViewport()
  })

  test(`路线专题展开总览并展示所有路线 ${viewport.width}`, async ({ page }, info) => {
    test.setTimeout(90000) // Visit all three route articles.
    await page.setViewportSize(viewport)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    for (const article of routeArticles) {
      await page.goto(`/topics/${articleSlugs[article.id]}/`)
      const overview = page.locator('.topic-route-overview')
      await overview.scrollIntoViewIfNeeded()
      if (article.id !== 'silk-road') {
        await expect(overview.locator('.topic-route-visibility')).toHaveAttribute(
          'aria-expanded',
          'false',
        )
        await expect(overview.locator('canvas')).toHaveCount(0)
        await overview.getByRole('button', { name: '展开路线总览' }).click()
      }
      await expect(overview.locator('.topic-route-map')).toHaveAttribute('data-ready', 'true')
      await expect(overview.locator('.topic-route-visibility')).toHaveAttribute(
        'aria-expanded',
        'true',
      )
      if (article.id === 'silk-road') {
        const map = overview.locator('.topic-route-map')
        const landStop = map.locator('.route-marker[data-route-id="silk-north"]').first()
        await expect(landStop).toBeVisible()
        await expect(overview.locator('.topic-route-legend button')).toHaveCount(2)
        await overview.getByRole('button', { name: '印度洋', exact: true }).click()
        await expect(landStop).toBeHidden()
        await expect(
          map.locator('.route-marker[data-route-id="zheng-seventh"]').first(),
        ).toBeVisible()
        await expect(overview.locator('.topic-route-legend button')).toHaveCount(2)
        await overview.getByRole('button', { name: '全部路线', exact: true }).click()
        await expect(landStop).toBeVisible()
      }
      await expect(overview.locator('.topic-route-legend button')).toHaveCount(
        article.routes.length,
      )
      await expect(page.getByRole('dialog')).toHaveCount(0)
      await expect(page.locator('.map-canvas, .pillar-stage')).toHaveCount(0)
      const representedRoutes = await overview
        .locator('.route-marker')
        .evaluateAll((markers) => [
          ...new Set(markers.map((marker) => marker.getAttribute('data-route-id'))),
        ])
      expect(representedRoutes.sort()).toEqual([...article.routes].sort())
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        viewport.width,
      )
    }
    await page.screenshot({ path: info.outputPath(`route-overview-${viewport.width}.png`) })
  })

  test(`总览图例和地名进入对应路线并保留全站状态 ${viewport.width}`, async ({ page }) => {
    await page.setViewportSize(viewport)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(
      '/topics/silk-road/#year=741&scope=nearby&category=战争&lng=105&lat=36&zoom=3.2',
    )
    const overview = page.locator('.topic-route-overview')
    await overview.scrollIntoViewIfNeeded()
    await expect(overview.locator('.topic-route-map')).toHaveAttribute('data-ready', 'true')
    const address = page.url()
    const state = mapViewState(page)
    const route = overview.locator('.topic-route-legend button[data-route-id="silk-south"]')
    await route.scrollIntoViewIfNeeded()
    const before = (await route.boundingBox())!
    await route.click()
    const dialog = page.getByRole('dialog')
    await expect(dialog.getByLabel('选择路线')).toHaveValue('silk-south')
    await expect(dialog.locator('.topic-route-map')).toHaveAttribute('data-ready', 'true')
    await expect(overview.locator('.topic-route-map')).toHaveCount(0)
    await dialog.getByRole('button', { name: '从第一站开始', exact: true }).click()
    await expect(dialog.locator('.route-current-stop h3')).toHaveText('敦煌')
    await expect(page).toHaveURL(address)
    expect(mapViewState(page)).toEqual(state)
    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
    await expect(route).toBeFocused()
    await expect(overview.locator('.topic-route-map')).toHaveAttribute('data-ready', 'true')
    const after = (await route.boundingBox())!
    expect(after.y).toBeCloseTo(before.y, 0)

    const point = overview.locator('.map-point-label:not([hidden])').first()
    await expect(point).toBeVisible()
    const routeId = await point.getAttribute('data-route-id')
    const name = (await point.getAttribute('aria-label'))!.replace(/^地图地名：/, '')
    await point.click()
    await expect(dialog.getByLabel('选择路线')).toHaveValue(routeId!)
    await expect(dialog.locator('.route-current-stop h3')).toHaveText(name)
    await expect(page).toHaveURL(address)
    await dialog.getByRole('button', { name: '关闭路线地图，返回文章', exact: true }).click()
    await expect(dialog).toHaveCount(0)
    await expect(overview.locator('.topic-route-open')).toBeFocused()
    await expect(overview.locator('.topic-route-map')).toHaveAttribute('data-ready', 'true')
    expect(mapViewState(page)).toEqual(state)
    await page.locator('.main-nav').getByRole('button', { name: '地图', exact: true }).click()
    await expect(page.locator('.map-canvas')).toHaveAttribute('data-rendered', 'true')
    await expect.poll(() => mapViewState(page)).toEqual(state)
  })
}

for (const [width, height] of [
  [1440, 900],
  [320, 568],
]) {
  test(`专题内读史事可直接翻章，按需打开本章地图 ${width}`, async ({ page }, info) => {
    await page.setViewportSize({ width, height })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/topics/marching-army/')
    const first = page.locator('.topic-event-link[data-event-id="northern-expedition"]')
    await first.click()
    const context = page.locator('.topic-chapter-context')
    const prev = context.getByRole('button', { name: '专题上一章', exact: true })
    const next = context.getByRole('button', { name: '专题下一章', exact: true })
    await expect(context.locator('.topic-map-reading')).toContainText('祁山')
    await expect(prev).toBeDisabled()
    await expect(page.locator('.map-canvas, .pillar-stage')).toHaveCount(0)
    await next.press('Enter')
    await expect(page).toHaveURL(`/events/${eventSlugs.wuzhang}/`)
    await expect(context).toContainText('第 2 / 2 章')
    await expect(context.locator('.topic-map-reading')).toContainText('秦岭')
    await expect(context.getByRole('button', { name: '完成旅程', exact: true })).toBeVisible()
    await expect(page.locator('.map-canvas, .pillar-stage')).toHaveCount(0)
    const read = context.locator('.chapter-read')
    await read.click()
    await prev.click()
    await expect(page).toHaveURL(`/events/${eventSlugs['northern-expedition']}/`)
    await expect(read).toHaveAttribute('aria-pressed', 'false')
    await next.click()
    await expect(read).toHaveAttribute('aria-pressed', 'true')
    await expect(context.locator('.topic-map-reading')).toContainText('秦岭')
    await context.locator('.topic-chapter-links').scrollIntoViewIfNeeded()
    expect(await context.evaluate((node) => node.scrollWidth <= node.clientWidth)).toBe(true)
    await page.screenshot({ path: info.outputPath(`read-chapter-${width}.png`) })
    await context.getByRole('button', { name: '在地图中查看', exact: true }).click()
    await expect(page.locator('.map-canvas')).toHaveAttribute('data-rendered', 'true')
    await expect(page.locator('.topic-marker.selected[data-visible="true"]')).toBeVisible()
    await expect(context).toContainText('第 2 / 2 章')
    await expect(page).toHaveURL(`/events/${eventSlugs.wuzhang}/`)
    await context.getByRole('button', { name: '专题导读与目录', exact: true }).click()
    await expect(first).toBeInViewport()
    await expect(page.locator('.map-canvas, .pillar-stage')).toHaveCount(0)
  })
}

for (const [width, height] of [
  [1280, 720],
  [980, 650],
  [390, 844],
  [320, 568],
  [568, 320],
]) {
  test(`从专题地点退出导览后，目录占满阅读区 ${width}`, async ({ page }, info) => {
    await page.setViewportSize({ width, height })
    await page.goto('/topics/late-qing-reforms/')
    await page.getByRole('button', { name: '查看专题地点', exact: true }).click()
    const banner = page.locator('.tour-banner')
    await banner.getByRole('button', { name: '开始学习', exact: true }).click()
    await expect(page.locator('.topic-chapter-context')).toContainText('第 1 / 31 章')
    await banner.getByRole('button', { name: '退出导览' }).click()
    await expect(page).toHaveURL('/topics/')
    await expect(page.locator('[data-main-topics]')).toHaveAttribute('aria-current', 'true')
    await expect(page.locator('.map-canvas')).toHaveCount(0)
    await expect(page.locator('.timeline')).toBeHidden()
    await expect(page.locator('.topic-feature strong').first()).toBeInViewport({ ratio: 1 })
    const panel = page.locator('#history-reading-content')
    expect(await panel.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true)
    await page.screenshot({ path: info.outputPath(`exit-to-topics-${width}.png`) })
    await page.goBack()
    await expect(page).toHaveURL(`/events/${eventSlugs.humen}/`)
    await expect(page.locator('.topic-marker.selected[data-visible="true"]')).toBeVisible()
    const zoom = async () => Number((await explorationParams(page)).zoom)
    await expect(page.locator('.map-canvas')).toHaveAttribute('data-rendered', 'true')
    await expect.poll(zoom).toBeGreaterThan(0)
    const before = await zoom()
    await page.getByRole('button', { name: '放大地图', exact: true }).click()
    await expect.poll(zoom).toBeGreaterThan(before + 0.9)
    await expect(page.locator('.map-canvas')).toHaveAttribute('data-rendered', 'true')
    const adjusted = await explorationParams(page)
    const marker = page.locator('.topic-marker.selected[data-visible="true"]')
    const markerPosition = () =>
      marker.evaluate((element) => element.getBoundingClientRect().toJSON())
    const position = width < 600 ? await markerPosition() : null
    await banner.getByRole('button', { name: '退出导览', exact: true }).click()
    await expect(page).toHaveURL('/topics/')
    await page.goBack()
    await expect(page).toHaveURL(`/events/${eventSlugs.humen}/`)
    await expect(page.locator('.map-canvas')).toHaveAttribute('data-rendered', 'true')
    await expect
      .poll(() => explorationParams(page))
      .toMatchObject({
        lng: adjusted.lng,
        lat: adjusted.lat,
        zoom: adjusted.zoom,
      })
    if (position) {
      // A camera with the same coordinates but missing map padding shifts
      // the label under the banner or the layer switch on small screens.
      await expect(marker).toBeInViewport({ ratio: 1 })
      const restored = await markerPosition()
      expect(Math.abs(restored.x - position.x)).toBeLessThan(2)
      expect(Math.abs(restored.y - position.y)).toBeLessThan(2)
    }
  })

  test(`海上丝路导览可定位东南亚和东非各章 ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/topics/silk-road/')
    await page.locator('.topic-events-summary').click()
    for (const id of ['hexi', 'world-srivijaya', 'world-kilwa-trade', 'world-malacca']) {
      const entry = page.locator(`.topic-chapter-list button[data-event-id="${id}"]`)
      await entry.click()
      await expect(page).toHaveURL(`/events/${eventSlugs[id]}/`)
      await page.getByRole('button', { name: '在地图中查看', exact: true }).click()
      await expect(page.locator('.map-canvas')).toHaveAttribute('data-rendered', 'true')
      const marker = page.locator(`.topic-marker.selected[data-event-ids~="${id}"]`)
      await expect(marker).toHaveAttribute('data-visible', 'true')
      await expect(marker).toBeInViewport({ ratio: 1 })
      const key = page.locator('.route-note')
      if (id === 'hexi') {
        await expect(page.locator('.map-canvas')).toHaveAttribute('data-route-rendered', 'true')
        await expect(key).toBeInViewport({ ratio: 1 })
        const legend = (await key.boundingBox())!
        const layers = (await page.locator('.layers-button').boundingBox())!
        expect(legend.y + legend.height < layers.y || legend.x > layers.x + layers.width).toBe(true)
      } else if (id === 'world-kilwa-trade' && width < 600) {
        await expect(page.locator('.map-canvas')).toHaveAttribute('data-route-rendered', 'false')
        await expect(key).toBeHidden()
      }
      await page.getByRole('button', { name: '专题导读与目录', exact: true }).click()
      await expect(entry).toBeInViewport()
    }
  })
}

test('横屏转回小屏竖版后仍能看见北伐地点，手动缩放不变', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 844, height: 390 })
  await page.goto('/topics/marching-army/')
  await page.locator('.topic-events-summary').click()
  await page.locator('.topic-chapter-list button').first().click()
  await page.getByRole('button', { name: '在地图中查看', exact: true }).click()
  const map = page.locator('.map-canvas')
  const point = page.locator('.topic-marker.selected[data-active-event="northern-expedition"]')
  await expect(map).toHaveAttribute('data-rendered', 'true')
  await expect(point).toBeInViewport({ ratio: 1 })
  const zoom = async () => Number((await explorationParams(page)).zoom)
  await expect.poll(zoom).toBeGreaterThan(0)
  const initial = await zoom()
  await page.getByRole('button', { name: '放大地图', exact: true }).click()
  await expect.poll(zoom).toBeGreaterThan(initial + 0.9)
  const adjusted = await zoom()
  await page.setViewportSize({ width: 320, height: 568 })
  await expect.poll(() => map.evaluate((element) => element.clientWidth)).toBe(320)
  await expect(map).toHaveAttribute('data-rendered', 'true')
  await expect(point).toHaveAttribute('data-visible', 'true')
  await expect(point).toBeInViewport({ ratio: 1 })
  await expect.poll(zoom).toBe(adjusted)
})

test('首次生成续读入口后，原先在下沿的史事仍在视野内', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 960 })
  await page.goto('/topics/rights-and-citizenship/')
  await page.locator('.topic-events-summary').click()
  const first = page.locator('.topic-chapter-list button').first()
  await first.evaluate((element) => element.scrollIntoView({ block: 'end' }))
  await expect(first).toBeInViewport({ ratio: 0.95 })
  await expect(page.locator('.topic-event-actions')).toHaveCount(0)
  await first.click()
  await page.getByRole('button', { name: '专题下一章', exact: true }).click()
  await page.getByRole('button', { name: '专题导读与目录', exact: true }).click()
  await expect(page.locator('.topic-event-actions')).toHaveCount(1)
  await expect(first).toBeInViewport({ ratio: 1 })
})

test('另开标签读同一专题，收起的史事索引停在标题', async ({ page, context }) => {
  await page.goto('/topics/rights-and-citizenship/')
  await page.locator('.topic-events-summary').click()
  const target = page.locator('.topic-chapter-list button').nth(20)
  await target.click()
  await expect(page.locator('.topic-chapter-context')).toContainText('第 21 / 29 章')
  const next = await context.newPage()
  await next.goto('/topics/rights-and-citizenship/')
  await expect(next.locator('.topic-related-events details')).not.toHaveAttribute('open', '')
  await expect(next.locator('.topic-events-summary')).toBeInViewport()
  await next.close()
})

test('现代史事可从章节直接打开对应年份的时空柱', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/topics/rights-and-citizenship/')
  await page.locator('.topic-events-summary').click()
  await page.locator('.topic-chapter-list [data-event-id="modern-cedaw"]').click()
  await expect(page.locator('.topic-chapter-context')).toContainText('第 29 / 29 章')
  await expect(page.locator('.map-canvas, .pillar-stage')).toHaveCount(0)
  await page.getByRole('button', { name: '在时空柱中对照', exact: true }).click()
  await expect(page.locator('.pillar-stage')).toHaveAttribute('data-year', '1979')
  await expect(page.locator('.map-canvas')).toHaveCount(0)
  await page.getByRole('button', { name: '专题上一章', exact: true }).click()
  await expect(page).toHaveURL(`/events/${eventSlugs['modern-brown-education']}/`)
  await expect(page.locator('.pillar-stage')).toHaveAttribute('data-year', '1954')
  await page.getByRole('button', { name: '专题导读与目录', exact: true }).click()
  await expect(page.locator('.topic-chapter-list button').last()).toBeInViewport()
})

test('没有另写导读的史事只显示一次摘要，仍可翻章和退出', async ({ page }) => {
  await page.goto('/topics/xinhai-revolution/')
  await page.locator('.topic-events-summary').click()
  await page.locator('.topic-chapter-list button').first().click()
  const context = page.locator('.topic-chapter-context')
  await expect(context).toContainText('第 1 / 8 章')
  await expect(context.locator('[data-reading-pending], [role=alert]')).toHaveCount(0)
  await expect(context.locator('h3, .topic-map-reading, p')).toHaveCount(0)
  await expect(page.locator('.event-detail > .detail-lead')).not.toBeEmpty()
  await context.getByRole('button', { name: '专题下一章' }).click()
  await expect(context).toContainText('第 2 / 8 章')
  await context.getByRole('button', { name: '退出导览' }).click()
  await expect(page).toHaveURL('/topics/')
  await expect(page.locator('.tour-card').first()).toBeVisible()
})

test('夜间与存储不可用时仍可用键盘打开史事索引', async ({ page }, info) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'sessionStorage', {
      get() {
        throw new Error('Storage unavailable')
      },
    })
  })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/topics/silk-road/')
  const night = page.getByRole('button', { name: '切换到夜间模式', exact: true })
  if (await night.isVisible()) await night.click()
  else {
    await page.getByRole('button', { name: '更多操作', exact: true }).click()
    await night.click()
  }
  const index = page.locator('.topic-related-events details')
  const summary = index.locator('summary')
  await summary.focus()
  await page.keyboard.press('Enter')
  await expect(index).toHaveAttribute('open', '')
  await page.keyboard.press('Space')
  await expect(index).not.toHaveAttribute('open', '')
  const link = page.locator('.topic-event-link').first()
  await link.scrollIntoViewIfNeeded()
  await link.focus()
  await expect(link).toBeFocused()
  await page.screenshot({ path: info.outputPath('night-mobile.png') })
  await page.reload()
  await expect(page.locator('.topic-related-events details')).not.toHaveAttribute('open', '')
})

test('从完整索引进入史事后可暂停、继续并在末章停止播放', async ({ page }) => {
  const now = new Date('2026-01-01T00:00:00Z')
  await page.clock.install({ time: now })
  await page.clock.pauseAt(now)
  await page.goto('/topics/late-qing-reforms/')
  await page.locator('.topic-events-summary').click()
  const rows = page.locator('.topic-chapter-list button')
  const count = await rows.count()
  const penultimate = await rows.nth(count - 2).getAttribute('data-event-id')
  const last = await rows.last().getAttribute('data-event-id')
  const lastTitle = await rows.last().locator('strong').innerText()
  await rows.nth(count - 2).click()
  await expect(page.locator('.event-detail h2')).toBeVisible()
  await page.locator('.main-nav').getByRole('button', { name: '地图', exact: true }).click()
  await page.getByRole('combobox', { name: '播放速度', exact: true }).selectOption('20')
  const duration = TOPIC_CHAPTER_DURATION_MS / 20
  const play = page.getByRole('button', { name: '播放专题', exact: true })
  await play.click()
  await page.clock.runFor(duration / 2)
  await page.getByRole('button', { name: '暂停专题播放', exact: true }).click()
  await page.clock.runFor(duration * 2)
  await expect(page).toHaveURL(`/events/${eventSlugs[penultimate!]}/`)
  await play.click()
  await page.clock.runFor(duration + 50)
  // Playback coalesces URL writes; first observe the actual reading transition.
  await expect(page.locator('.event-detail h2')).toHaveText(lastTitle)
  await page.clock.runFor(duration + 50)
  await expect(play).toBeVisible()
  await page.clock.runFor(duration * 2)
  await expect(page).toHaveURL(`/events/${eventSlugs[last!]}/`)
  await page.getByRole('button', { name: '专题导读与目录', exact: true }).click()
  await expect(page.locator('.topic-related-events details')).toHaveAttribute('open', '')
})

test('refreshed event returns to its source article with matching content and bookmarks', async ({
  page,
  context,
  baseURL,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: async (url: string) => sessionStorage.setItem('copied-link', url) },
    }),
  )
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/topics/silk-road/')
  const chapter = page.locator('.topic-event-link[data-event-id="zhangqian"]')
  await chapter.click()
  await expect(page.locator('.event-detail h2')).toHaveText('张骞第一次出使西域')
  await page.reload()
  const resume = page.getByRole('link', { name: '返回原专题', exact: true })
  await expect(resume).toHaveAttribute('href', '/topics/silk-road/')
  await expect(page.locator('canvas')).toHaveCount(0)
  await page.goBack()
  await expect(page).toHaveURL('/topics/silk-road/')
  await expect(page.locator('.topic-introduction h1')).toContainText('丝绸之路')
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
    'href',
    /\/topics\/silk-road\/$/,
  )
  await expect(chapter).toBeInViewport()
  const panel = page.locator('#history-reading-content')
  const position = () => panel.evaluate((element) => element.scrollTop)
  const top = await position()
  await page.getByRole('button', { name: '收藏专题', exact: true }).click()
  const stored = () =>
    page.evaluate(() => JSON.parse(localStorage.getItem('time-atlas:v1')!).bookmarks)
  await expect.poll(stored).toContain('topic:silk-road')
  expect(await stored()).not.toContain('event:zhangqian')
  expect(await position()).toBeCloseTo(top, 0)
  await expect(chapter).toBeInViewport()
  await page.getByRole('button', { name: '分享专题', exact: true }).click()
  await expect
    .poll(() => page.evaluate(() => sessionStorage.getItem('copied-link')))
    .toBe(new URL('/topics/silk-road/', baseURL).href)
  expect(await position()).toBeCloseTo(top, 0)
  await expect(chapter).toBeInViewport()
  await page.goForward()
  await expect(page.locator('.reader-body h1')).toHaveText('张骞第一次出使西域')
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
    'href',
    /\/events\/zhangqian\/$/,
  )
  await page.getByRole('button', { name: '分享', exact: true }).click()
  await expect
    .poll(() => page.evaluate(() => sessionStorage.getItem('copied-link')))
    .toBe(new URL('/events/zhangqian/', baseURL).href)
  await resume.click()
  await expect(chapter).toBeInViewport()

  const fresh = await context.newPage()
  await fresh.goto('/events/zhangqian/')
  await expect(fresh.locator('.reader-body h1')).toHaveText('张骞第一次出使西域')
  await expect(fresh.getByRole('link', { name: '返回原专题', exact: true })).toHaveCount(0)
  await fresh.close()
})
