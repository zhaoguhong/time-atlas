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
