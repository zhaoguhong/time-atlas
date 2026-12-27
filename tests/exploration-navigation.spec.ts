import { expect, test, type Locator, type Page } from '@playwright/test'
import { setSheet } from './mobile-sheet-helpers'

test.use({ hasTouch: true })

async function expectTouchControl(control: Locator) {
  await expect(control).toBeInViewport({ ratio: 1 })
  const bounds = (await control.boundingBox())!
  expect(bounds.width).toBeGreaterThanOrEqual(44)
  expect(bounds.height).toBeGreaterThanOrEqual(44)
}

async function mapReady(page: Page, hash: string) {
  await page.goto(`/#${hash}`)
  await expect(page.locator('.map-canvas')).toHaveAttribute('data-rendered', 'true')
}

async function expectLayerPopoverFit(page: Page) {
  await expect(page.locator('.layers-popover')).toBeInViewport({ ratio: 1 })
  await expect
    .poll(() =>
      page.evaluate(() => {
        const popup = document.querySelector('.layers-popover')!.getBoundingClientRect()
        const header = document.querySelector('.topbar')!.getBoundingClientRect()
        const tools = document.querySelector('.map-tools-row')!.getBoundingClientRect()
        const problems: string[] = []
        if (popup.top < header.bottom) problems.push('covers header')
        if (popup.height < 100) problems.push('not enough room to use layers')
        if (popup.left < 0 || popup.right > innerWidth || popup.bottom > innerHeight)
          problems.push('outside viewport')
        if (
          popup.left < tools.right &&
          popup.right > tools.left &&
          popup.top < tools.bottom &&
          popup.bottom > tools.top
        )
          problems.push('covers map tools')
        return problems
      }),
    )
    .toEqual([])
}

async function expectHeaderFit(page: Page) {
  await page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
  )
  const problems = await page.locator('.topbar').evaluate((header) => {
    const problems: string[] = []
    const frame = header.getBoundingClientRect()
    const items = [
      ...header.querySelectorAll(
        '.brand, .header-view-switch, .header-tracks, [data-main-topics], .top-search, .header-more, .header-actions, .color-mode-toggle',
      ),
    ]
      .filter((element) => {
        const rect = element.getBoundingClientRect()
        return (
          rect.width > 0 && rect.height > 0 && getComputedStyle(element).visibility !== 'hidden'
        )
      })
      .map((element) => ({ name: element.className, rect: element.getBoundingClientRect() }))
    for (const { name, rect } of items) {
      if (rect.left < frame.left - 0.5 || rect.right > frame.right + 0.5)
        problems.push(`${name} outside header width`)
      if (rect.top < frame.top - 0.5 || rect.bottom > frame.bottom + 0.5)
        problems.push(`${name} outside header height`)
    }
    for (let i = 0; i < items.length; i++)
      for (let j = i + 1; j < items.length; j++) {
        const a = items[i].rect,
          b = items[j].rect
        if (a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top)
          problems.push(`${items[i].name} overlaps ${items[j].name}`)
      }
    if (document.documentElement.scrollWidth > innerWidth) problems.push('horizontal overflow')
    return problems
  })
  expect(problems).toEqual([])
}

function headerMode(page: Page, name: '地图' | '时空柱') {
  return page.getByRole('group', { name: '探索模式', exact: true }).getByRole('button', {
    name,
    exact: true,
  })
}

for (const [width, height] of [
  [320, 640],
  [360, 640],
  [390, 844],
  [568, 320],
  [844, 390],
  [1024, 768],
  [1440, 900],
]) {
  test(`text view navigation shares one header and retains reading at ${width}x${height}`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width, height })
    await mapReady(page, 'year=1687&span=200')
    const mobile = width <= 700 || (width <= 1000 && height <= 540)
    for (const name of ['地图', '时空柱'] as const) {
      await expectTouchControl(headerMode(page, name))
      await expect(headerMode(page, name)).toHaveText(name)
    }
    const topics = page.locator('.main-nav').getByRole('button', { name: '历史专题', exact: true })
    const directory = page.getByRole('banner').getByRole('link', { name: '全站目录' })
    const more = page.getByRole('button', { name: '更多操作', exact: true })
    const trackLink = page.getByRole('link', { name: '历史轨迹', exact: true })
    await expectTouchControl(trackLink)
    await expectTouchControl(topics)
    await expectTouchControl(more)
    await expect(topics).toHaveText('专题', { useInnerText: true })
    await expect(directory).toBeHidden()
    const theme = page.getByRole('button', { name: '切换到夜间模式', exact: true })
    if (mobile) await expect(theme).toBeHidden()
    else await expectTouchControl(theme)
    await more.click()
    await expectTouchControl(directory)
    await expectTouchControl(theme)
    await page.keyboard.press('Escape')
    await expect(directory).toBeHidden()
    await expect(more).toBeFocused()
    await expect(page.locator('.visualization-action')).toHaveCount(0)
    await expect(headerMode(page, '地图')).toHaveAttribute('aria-pressed', 'true')
    await expectHeaderFit(page)
    if (mobile) {
      const header = (await page.locator('.topbar').boundingBox())!
      for (const control of [
        headerMode(page, '地图'),
        headerMode(page, '时空柱'),
        page.locator('[data-main-topics]'),
        page.locator('.header-more'),
      ]) {
        const rect = (await control.boundingBox())!
        expect(rect.y + rect.height / 2).toBeCloseTo(header.y + header.height / 2, 0)
      }
      expect(header.height).toBe(60)
    }
    await expect(page.locator('.map-mode-shortcut')).toHaveCount(0)
    if (mobile) {
      await setSheet(page, 'reading')
      await expect(page.locator('.map-shell')).toBeHidden()
    }
    const event = page.locator('.event-card[href="/events/world-newton/"]')
    const title = await event.locator('h3').innerText()
    await event.click()
    await expect(page.locator('.event-detail h2')).toHaveText(title)
    if (mobile) {
      await expectTouchControl(headerMode(page, '地图'))
      await headerMode(page, '地图').click()
      await expect(page.locator('.atlas-app')).toHaveAttribute('data-mobile-view', 'split')
    }
    await headerMode(page, '时空柱').click()
    await expect(page.locator('.pillar-stage')).toHaveAttribute('data-year', '1687')
    await expect(page.locator('.pillar-card.selected')).toHaveAttribute(
      'data-event-id',
      'world-newton',
    )
    await expect(page.locator('.event-detail h2')).toHaveText(title)
    await expect(headerMode(page, '时空柱')).toHaveAttribute('aria-pressed', 'true')
    await expectHeaderFit(page)
    const topbar = (await page.locator('.topbar').boundingBox())!
    const canvas = (await page.locator('.pillar-stage').boundingBox())!
    expect(canvas.y).toBeCloseTo(topbar.y + topbar.height, 0)
    for (const control of await page.locator('.pillar-controls button:visible').all())
      await expectTouchControl(control)
    await page.screenshot({ path: info.outputPath(`header-pillar-${width}x${height}.png`) })
    await headerMode(page, '地图').click()
    await expect(page.locator('.map-canvas')).toHaveAttribute('data-rendered', 'true')
    await expect(page.locator('.event-detail h2')).toHaveText(title)
    await expect(page).toHaveURL(/\/events\/world-newton\/$/)
  })
}

for (const [width, height] of [
  [390, 844],
  [568, 320],
]) {
  test(`header view switch stays usable with map overlays and layers at ${width}x${height}`, async ({
    page,
  }, info) => {
    test.setTimeout(90000)
    await page.setViewportSize({ width, height })
    for (const [name, hash, overlay] of [
      ['plain', 'year=1687', ''],
      ['comparison', 'year=755&compare=763', '.comparison-controls'],
      ['early', 'year=-8000', '.early-map-note'],
      ['topic', 'year=1839&tour=opium-wars&step=0', '.tour-banner'],
      ['journey', 'year=1057&person=sushi&journey=sushi&point=sushi-exam', '.journey-toolbar'],
    ]) {
      await mapReady(page, hash)
      if (width > height) await setSheet(page, 'split')
      if (overlay) await expect(page.locator(overlay)).toBeVisible()
      await expect(page.locator('.map-mode-shortcut')).toHaveCount(0)
      const shortcut = headerMode(page, '时空柱')
      await expectTouchControl(shortcut)
      await shortcut.click({ trial: true, timeout: 5000 })
      if (name === 'plain') {
        await page.getByRole('button', { name: '地图图层', exact: true }).click()
        await expectLayerPopoverFit(page)
        await page
          .locator('.layers-popover')
          .getByRole('switch', { name: '历史事件', exact: true })
          .click()
        await expect(
          page.locator('.layers-popover').getByRole('switch', { name: '历史事件', exact: true }),
        ).toHaveAttribute('aria-checked', 'false')
        if (width === 390) {
          await setSheet(page, 'split')
          await expectLayerPopoverFit(page)
          await page.setViewportSize({ width: 568, height: 320 })
          await expectLayerPopoverFit(page)
          await page
            .locator('.layers-popover')
            .getByRole('switch', { name: '历史事件', exact: true })
            .click()
          await expect(
            page.locator('.layers-popover').getByRole('switch', { name: '历史事件', exact: true }),
          ).toHaveAttribute('aria-checked', 'true')
          await page.screenshot({ path: info.outputPath('layers-rotated-split.png') })
          await page.setViewportSize({ width, height })
          await expectLayerPopoverFit(page)
          await setSheet(page, 'map')
          await expectLayerPopoverFit(page)
        }
        await expectTouchControl(shortcut)
        await shortcut.click({ trial: true, timeout: 5000 })
      }
      await page.screenshot({ path: info.outputPath(`map-${name}-${width}.png`) })
      await shortcut.click()
      await expect(page.locator('.pillar-stage')).toBeVisible()
      await expect(page.locator('.layers-popover')).toBeHidden()
      await expect(headerMode(page, '时空柱')).toHaveAttribute('aria-pressed', 'true')
    }
  })
}

for (const [width, height] of [
  [360, 640],
  [568, 320],
]) {
  test(`focus navigation preserves the selected event and restores header focus at ${width}x${height}`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width, height })
    await page.goto('/#visual=pillar&year=1687&span=200')
    await page.locator('.pillar-card[data-event-id="world-newton"]').click()
    await expect(page.locator('.pillar-card.selected')).toHaveAttribute(
      'data-event-id',
      'world-newton',
    )
    await setSheet(page, 'split')
    const title = await page.locator('.event-detail h2').innerText()
    await page.getByRole('button', { name: '更多操作', exact: true }).click()
    await page.getByRole('button', { name: '进入专注模式', exact: true }).click()
    const exit = page.getByRole('button', { name: '退出专注模式', exact: true })
    await expect(exit).toBeFocused()
    await expect(page.locator('.topbar')).toBeHidden()
    const toMap = page
      .locator('.pillar-focus-navigation')
      .getByRole('button', { name: '地图', exact: true })
    await expectTouchControl(toMap)
    const a = (await exit.boundingBox())!,
      b = (await toMap.boundingBox())!
    expect(b.x).toBeGreaterThanOrEqual(a.x + a.width)
    await toMap.focus()
    await page.keyboard.press('Enter')
    await expect(page.locator('.map-canvas')).toHaveAttribute('data-rendered', 'true')
    await expect(page.locator('.event-detail h2')).toHaveText(title)
    const toPillar = page
      .locator('.map-mode-shortcut')
      .getByRole('button', { name: '时空柱', exact: true })
    await expectTouchControl(toPillar)
    await toPillar.focus()
    await page.keyboard.press('Enter')
    await expect(page.locator('.pillar-card.selected')).toHaveAttribute(
      'data-event-id',
      'world-newton',
    )
    await expect(page.locator('.pillar-stage')).toHaveAttribute('data-year', '1687')
    await expect(page.locator('.event-detail h2')).toHaveText(title)
    await page.screenshot({ path: info.outputPath(`focus-navigation-${width}.png`) })
    await exit.focus()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('button', { name: '更多操作', exact: true })).toBeFocused()
    await expectTouchControl(headerMode(page, '地图'))
    await expectTouchControl(headerMode(page, '时空柱'))
    await expectHeaderFit(page)
    await expect(page).toHaveURL(/\/events\/world-newton\/$/)
  })
}

test('mobile topics stay in the header and free exploration stays in More', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 })
  await mapReady(page, 'year=750')
  const topics = page.locator('.main-nav').getByRole('button', { name: '历史专题', exact: true })
  await expectTouchControl(topics)
  await topics.click()
  await expect(topics).toHaveAttribute('aria-current', 'true')
  await expect(headerMode(page, '地图')).toHaveAttribute('aria-pressed', 'false')
  await expect(headerMode(page, '时空柱')).toHaveAttribute('aria-pressed', 'false')
  await headerMode(page, '时空柱').click()
  await expect(headerMode(page, '时空柱')).toHaveAttribute('aria-pressed', 'true')
  await expect(topics).not.toHaveAttribute('aria-current')
  await expect(page.locator('.pillar-stage')).toBeVisible()
  await expect(page.locator('.tours-panel')).toHaveCount(0)
  await headerMode(page, '地图').click()
  await expect(page.getByRole('button', { name: '更多操作', exact: true })).toHaveAttribute(
    'aria-expanded',
    'false',
  )
  await topics.click()
  await page
    .getByRole('link', { name: '阅读专题：从五口通商到甲午海战：晚清如何学着建海军' })
    .click()
  await expect(page.locator('.topic-introduction h1')).toHaveText(
    '从五口通商到甲午海战：晚清如何学着建海军',
  )
  await page.getByRole('button', { name: '更多操作', exact: true }).click()
  const free = page.getByRole('button', { name: '返回自由探索', exact: true })
  await expectTouchControl(free)
  await free.click()
  await expect(page.locator('.atlas-app')).toHaveAttribute('data-canvas-enabled', 'true')
  await expect(topics).not.toHaveAttribute('aria-current')
  await expect(page.locator('.tour-banner')).toBeHidden()
  await expect(page.locator('.topic-introduction')).toBeHidden()
  await expect(page).not.toHaveURL(/tour=/)
  await expect(page.locator('.event-card').first()).toBeVisible()
})

test('narrow comparison remains actionable with errors and focus mode', async ({ page }, info) => {
  await page.setViewportSize({ width: 568, height: 320 })
  await mapReady(page, 'year=755&compare=763')
  await setSheet(page, 'split')
  for (const focused of [false, true]) {
    if (focused) {
      await page.getByRole('button', { name: '更多操作', exact: true }).click()
      await page.getByRole('button', { name: '进入专注模式', exact: true }).click()
    }
    const input = page.getByRole('spinbutton', { name: '输入参考年份' })
    await input.fill('0')
    await page.locator('.comparison-controls button[type="submit"]').click()
    await expect(page.locator('.compare-error')).toBeVisible()
    await expect(page.locator('.compare-error')).toBeInViewport({ ratio: 1 })
    await expect(input).toHaveAttribute('aria-invalid', 'true')
    const shortcut = focused
      ? page.locator('.map-mode-shortcut button')
      : headerMode(page, '时空柱')
    await shortcut.click({ trial: true, timeout: 5000 })
    await expectTouchControl(shortcut)
    const comparison = (await page.locator('.comparison-controls').boundingBox())!
    const tools = (await page.locator('.map-tools-row').boundingBox())!
    expect(comparison.y + comparison.height).toBeLessThanOrEqual(tools.y)
    await input.fill('763')
    await page.locator('.comparison-controls button[type="submit"]').click()
    await expect(page.locator('.compare-error')).toBeHidden()
    await expect(input).toHaveAttribute('aria-invalid', 'false')
    await page.locator('.maplibregl-ctrl-attrib-button').click({ trial: true, timeout: 5000 })
    await page.screenshot({ path: info.outputPath(`narrow-comparison-focus-${focused}.png`) })
  }
})

for (const [width, height] of [
  [320, 640],
  [390, 844],
  [844, 390],
]) {
  test(`mobile topic reading reclaims the playback area at ${width}x${height}`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width, height })
    await page.goto('/#tour=zheng-he-voyages&step=-1')
    await setSheet(page, 'reading')
    await expect(page.locator('.topic-introduction h1')).toContainText('丝绸之路')
    await expect(page.locator('.timeline')).toBeHidden()
    await expectHeaderFit(page)
    const panel = (await page.locator('.story-panel').boundingBox())!
    expect(panel.y + panel.height).toBeCloseTo(height, 0)
    await page.screenshot({ path: info.outputPath(`topic-reading-header-${width}.png`) })
    await page.getByRole('button', { name: '更多操作', exact: true }).click()
    await page.getByRole('button', { name: '切换到夜间模式', exact: true }).click()
    await expect(page.locator('html')).toHaveAttribute('data-color-mode', 'dark')
    await expect(page.locator('.topic-introduction h1')).toContainText('丝绸之路')
    await expect(page.locator('.timeline')).toBeHidden()
    await page.getByRole('button', { name: '查看专题地点', exact: true }).click()
    await page
      .locator('.tour-banner')
      .getByRole('button', { name: '开始学习', exact: true })
      .click()
    await expect(page.locator('.timeline')).toBeVisible()
    await expect(page.locator('.atlas-app')).toHaveAttribute('data-topic-overview', 'false')
    await setSheet(page, 'reading')
    await page.getByRole('button', { name: '专题导读与目录', exact: true }).click()
    await expect(page.locator('.timeline')).toBeHidden()
    await page.locator('.main-nav').getByRole('button', { name: '历史专题', exact: true }).click()
    await expect(page.locator('.tours-panel')).toBeVisible()
    await expect(page.locator('.timeline')).toBeHidden()
    await page.screenshot({ path: info.outputPath(`topic-directory-dark-${width}.png`) })
    await page.getByRole('button', { name: '更多操作', exact: true }).click()
    await page.getByRole('button', { name: '返回自由探索', exact: true }).click()
    await expect(page.locator('.timeline')).toBeVisible()
  })
}

for (const [width, height] of [
  [320, 640],
  [390, 844],
  [568, 320],
  [844, 390],
]) {
  test(`mobile search expands inside the header and can be dismissed at ${width}x${height}`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width, height })
    await page.goto('/#visual=pillar&year=1687')
    const input = page.getByRole('combobox', { name: '搜索历史事件、人物或地名' })
    const search = page.locator('.top-search')
    for (const colorScheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme })
      await input.click()
      const header = (await page.locator('.topbar').boundingBox())!
      const expanded = (await search.boundingBox())!
      expect(expanded.y).toBeGreaterThanOrEqual(header.y)
      expect(expanded.y + expanded.height).toBeLessThanOrEqual(header.y + header.height)
      expect(expanded.width).toBeGreaterThan(width - 32)
      await input.fill('苏轼')
      await expect(page.getByRole('option').first()).toBeVisible()
      const results = (await page.locator('.search-results').boundingBox())!
      expect(results.width).toBeGreaterThan(width - 36)
      expect(results.y).toBeGreaterThanOrEqual(header.y + header.height)
      expect(results.y + results.height).toBeLessThanOrEqual(height)
      await page.screenshot({ path: info.outputPath(`search-${colorScheme}-${width}.png`) })
      await page.getByRole('button', { name: '清空搜索', exact: true }).click()
      await expect(input).toBeFocused()
      await expect(input).toHaveValue('')
      await expect(page.locator('.search-results')).toBeHidden()
      await page.getByRole('button', { name: '取消搜索', exact: true }).click()
      await expect(search).toHaveJSProperty('offsetWidth', 44)
      await expectHeaderFit(page)
    }
    await input.click()
    await input.fill('苏轼')
    await page.getByRole('option').filter({ hasText: '人物' }).first().click()
    await expect(page.locator('.person-biography')).toContainText('苏轼')
    await expect(page.locator('.search-results')).toBeHidden()
    await expect(search).toHaveJSProperty('offsetWidth', 44)
  })
}

for (const width of [390, 1440]) {
  test(`view navigation clears the topic outline including the current view at ${width}`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/#visual=pillar&year=1687')
    const topics = page.locator('[data-main-topics]')
    for (const name of ['时空柱', '地图', '地图', '时空柱'] as const) {
      await topics.click()
      await expect(topics).toHaveAttribute('aria-current', 'true')
      await headerMode(page, name).click()
      await expect(topics).not.toHaveAttribute('aria-current')
      await expect(headerMode(page, name)).toHaveAttribute('aria-pressed', 'true')
      await expect(page.locator('.tours-panel')).toHaveCount(0)
      await expect(page.locator(name === '地图' ? '.map-canvas' : '.pillar-stage')).toBeVisible()
    }
    await page.mouse.move(0, 0)
    await page.screenshot({ path: info.outputPath(`topics-after-view-${width}.png`) })
  })
}

for (const width of [320, 390, 430]) {
  test(`专题直达、目录选读和刷新使用同一行手机导航 ${width}`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 844 })
    await page.goto('/topics/tang-turning-point/')
    const masthead = page.getByRole('navigation', { name: '主导航' })
    const buttons = masthead.getByRole('button')
    async function checkReadingHeader() {
      await expect(page.locator('.topic-introduction h1')).toBeInViewport()
      await expect(page.locator('.topic-reader-introduction p').first()).toBeInViewport()
      await expect(buttons).toHaveCount(3)
      for (const button of await buttons.all()) await expectTouchControl(button)
      const centers = await buttons.evaluateAll((items) =>
        items.map((item) => {
          const box = item.getBoundingClientRect()
          return box.top + box.height / 2
        }),
      )
      expect(Math.max(...centers) - Math.min(...centers)).toBeLessThan(1)
      await expectHeaderFit(page)
    }
    await checkReadingHeader()
    const more = page.getByRole('button', { name: '更多操作', exact: true })
    const directory = page.getByRole('banner').getByRole('link', { name: '全站目录' })
    await expect(directory).toBeHidden()
    await more.click()
    await expectTouchControl(directory)
    await expect(directory).toHaveAttribute('href', '/directory/')
    await more.click()
    await expect(directory).toBeHidden()
    await page.screenshot({ path: info.outputPath(`direct-article-${width}.png`) })
    await page.getByRole('button', { name: '全部专题', exact: true }).click()
    const selection = page.getByRole('region', { name: '精选专题' })
    await expect(selection.getByRole('link')).toHaveCount(3)
    await expect(selection.getByRole('link', { name: /十万大军/ })).toHaveAttribute(
      'href',
      '/topics/marching-army/explore/',
    )
    const search = page.getByRole('searchbox', { name: '搜索历史专题' })
    await expect(search).toBeInViewport()
    await page.screenshot({ path: info.outputPath(`topic-library-${width}.png`) })
    await search.fill('侨批')
    await page.getByRole('link', { name: /^阅读专题：.*侨批/ }).click()
    await expect(page).toHaveURL(/\/topics\/qiaopi-remittances\/$/)
    await checkReadingHeader()
    await page.reload()
    await checkReadingHeader()
    const nav = page.getByRole('navigation', { name: '文章目录' })
    await nav.getByRole('button', { name: '文章目录', exact: true }).click()
    const target = nav.locator('.topic-contents-links button').nth(2)
    const title = await target.innerText()
    await target.click()
    await expect(page.getByRole('heading', { name: title, exact: true })).toBeInViewport()
    await expect(nav.locator('.topic-contents-toggle')).toHaveAttribute('aria-expanded', 'false')
  })
}
