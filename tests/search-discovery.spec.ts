import { expect, test } from '@playwright/test'

for (const [width, height] of [
  [1440, 900],
  [390, 844],
]) {
  test(`discovers related events and summary terms with keyboard search at ${width}x${height}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/#visual=pillar&year=208&span=80')
    const search = page.getByRole('combobox', { name: '搜索历史事件、人物或地名' })
    const options = page.getByRole('listbox', { name: '历史搜索结果' }).getByRole('option')

    await search.fill('周瑜')
    await expect(options.first().locator('strong')).toHaveText('周瑜')
    const chibi = options.filter({ hasText: '赤壁之战' })
    await expect(chibi).toContainText('相关人物：周瑜')
    await expect(chibi).toBeInViewport()
    await search.press('ArrowDown')
    await expect(options.first()).toHaveAttribute('aria-selected', 'true')
    await search.press('Enter')
    await expect(page).toHaveURL('/people/zhou-yu/')
    await expect(page.locator('.person-hero h2')).toHaveText('周瑜字 公瑾')
    await expect(page.locator('.search-results')).toBeHidden()

    await search.fill('公瑾')
    await expect(options.first().locator('strong')).toHaveText('周瑜')
    await expect(chibi).toContainText('相关人物：周瑜')
    await chibi.click()
    await expect(page.locator('.event-detail h2')).toHaveText('赤壁之战')

    await search.fill('赋税')
    const tax = options.filter({ hasText: '鲁国初税亩' })
    await expect(tax).toContainText('介绍提及“赋税”')
    await tax.click()
    await expect(page.locator('.event-detail h2')).toHaveText('鲁国初税亩')
  })
}

test('a reloaded person article returns to its original pillar observation', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/#visual=pillar&year=1082&span=80')
  const input = page.getByRole('combobox', { name: '搜索历史事件、人物或地名' })
  await input.fill('苏东坡')
  await input.press('ArrowDown')
  await input.press('Enter')
  await expect(page.locator('.person-detail h2')).toContainText('苏轼')
  await page.reload()
  await expect(page.locator('.reader-body h1')).toHaveText('苏轼')
  await page.goBack()
  await expect(page.locator('.pillar-stage')).toHaveAttribute('data-year', '1082')
  await expect(page.locator('.pillar-stage')).toHaveAttribute('data-span', '80')
  await expect(page.locator('.reader-body')).toHaveCount(0)
  await page.goForward()
  await expect(page).toHaveURL('/people/su-shi/')
  await expect(page).toHaveTitle(/苏轼/)
  await expect(page.locator('.reader-body h1, .person-detail h2')).toContainText('苏轼')
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', /\/people\/su-shi\/$/)
})

for (const width of [390, 1440]) {
  test(`explores Qing rulers and verified journeys from search at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 860 })
    await page.goto('/#year=741')
    const input = page.getByRole('combobox', { name: '搜索历史事件、人物或地名' })
    const options = page.getByRole('listbox', { name: '历史搜索结果' }).getByRole('option')
    await input.click()
    await expect(options.first()).toContainText('清朝有哪些皇帝')
    await input.fill('清朝')
    await expect(options.first().locator('strong')).toHaveText('清朝')
    await expect(options.filter({ hasText: '查看清朝历代皇帝' })).toBeInViewport()
    await input.fill('清朝哪个皇帝最勤政')
    await expect(options.first()).toContainText('相关政权档案')
    await input.fill('大清历代皇帝？')
    await expect(options.first()).toContainText('查看清朝历代皇帝')
    await input.press('Enter')
    const roster = page.getByRole('region', { name: '清朝历代皇帝' })
    await expect(roster).toBeInViewport()
    await expect(roster.getByRole('listitem')).toHaveCount(12)
    await roster.getByRole('link', { name: /康熙/ }).click()
    await expect(page.locator('.person-hero')).toContainText('康熙帝')
    await page.getByRole('link', { name: /看康熙在位时的世界/ }).click()
    await expect(page.locator('.pillar-stage')).toHaveAttribute('data-year', '1692')
    expect(new URLSearchParams(new URL(page.url()).hash.slice(1)).get('range')).toBe('1661,1722')
    await input.fill('康熙第一次南巡去了哪里？')
    await options.first().click()
    await expect(page.locator('.atlas-app')).toHaveAttribute('data-mobile-view', 'split')
    await expect(page.locator('.journey-node-list [aria-current="step"]')).toContainText(
      '首次南巡至江宁',
    )
    await input.fill('苏东坡去过哪些地方？')
    await expect(options.first()).toContainText('在地图上看苏轼的行迹')
    await options.first().click()
    await expect(page.locator('.person-detail.journey-open')).toContainText('苏轼')
    await expect(page.locator('.atlas-app')).toHaveAttribute('data-visualization', 'map')
  })
}

for (const width of [390, 1440]) {
  test('catalog retry, variants and ambiguous years at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 860 })
    const catalog = /\/assets\/reading-catalog-[\w-]+\.json/
    const urls: string[] = []
    page.on('request', (req) => urls.push(req.url()))
    await page.goto('/people/su-shi/')
    await expect(page.locator('.reader-body h1')).toHaveText('苏轼')
    await page.getByRole('button', { name: '收藏', exact: true }).click()
    expect(urls.filter((url) => catalog.test(url))).toHaveLength(0)
    await page.route(catalog, (route) => route.abort())
    await page.getByRole('button', { name: '在地图中查看', exact: true }).click()
    await expect(page.locator('.reader-body h1')).toHaveText('苏轼')
    await expect(page.locator('[data-reader-status]')).toContainText('重试')
    await page.unroute(catalog)
    await page.getByRole('button', { name: '重新打开地图' }).click()
    const search = page.getByRole('combobox', { name: '搜索历史事件、人物或地名' })
    await expect(search).toBeVisible()
    await page.keyboard.press('/')
    await expect(search).toBeFocused()
    const options = page.getByRole('listbox').getByRole('option')
    for (const [query, name] of [
      ['蘇軾', '苏轼'],
      ['司馬遷', '司马迁'],
      ['simaqian', '司马迁'],
      ['smq', '司马迁'],
    ]) {
      await search.fill(query)
      await expect(
        options.filter({ has: page.locator('strong', { hasText: name }) }).first(),
      ).toBeVisible()
    }
    await search.fill('北宋 貨幣')
    await expect(options.first()).toBeVisible()
    await search.fill('貞觀元年')
    await expect(options.nth(0)).toContainText('627')
    await expect(options.nth(1)).toContainText('1102')
    await search.press('Escape')
    await page.keyboard.press('Control+k')
    await expect(search).toBeFocused()
  })
}
