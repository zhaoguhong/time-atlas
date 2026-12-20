import { setSheet } from './mobile-sheet-helpers'
import { expectExploration } from './reading-url-helpers'
import { expect, test } from '@playwright/test'

for (const [name, width, height] of [
  ['desktop', 1440, 900],
  ['mobile', 390, 844],
] as const) {
  test(`production map and shared reading on ${name}`, async ({ page }, testInfo) => {
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text())
    })
    page.on('requestfailed', (request) => errors.push(`Request failed: ${request.url()}`))
    page.on('response', (response) => {
      if (response.status() >= 400) errors.push(`HTTP ${response.status()}: ${response.url()}`)
    })
    await page.setViewportSize({ width, height })
    await page.goto('/#year=230')
    await expect(page).toHaveTitle('山河纪 · Time Atlas')
    await expect(page.locator('.map-canvas')).toHaveAttribute('data-rendered', 'true')
    await expect(page.locator('.timeline')).toBeVisible()
    await expect(page.locator('.year-title')).toContainText('230')
    await page.screenshot({ path: testInfo.outputPath(`${name}.png`) })
    const readingMap = page.waitForResponse(/\/data\/maps\/song\/6\.json$/)
    await page.goto('/people/su-shi/#year=1082')
    await page.getByRole('button', { name: '在地图中查看', exact: true }).click()
    if (name === 'mobile') await setSheet(page, 'reading')
    await expect(page.locator('.person-biography')).toContainText('苏轼')
    // The territory response can finish before MapLibre requests the base layers.
    // Wait for the map's idle render before deliberately unloading this document.
    expect(await (await readingMap).finished()).toBeNull()
    await expect(page.locator('.map-canvas')).toHaveAttribute('data-rendered', 'true')
    const reloadedMap = page.waitForResponse(/\/data\/maps\/song\/6\.json$/)
    await page.reload()
    await expect(page.locator('.reader-body h1')).toHaveText('苏轼')
    await page.getByRole('button', { name: '在地图中查看', exact: true }).click()
    await expect(page.locator('.map-canvas')).toHaveAttribute('data-rendered', 'true')
    if (name === 'mobile') await setSheet(page, 'reading')
    await expect(page.locator('.person-biography')).toContainText('苏轼')
    expect(await (await reloadedMap).finished()).toBeNull()
    expect(errors).toEqual([])
  })
}

test('an interval crossing the map limit retains its exact year and range in both event actions', async ({
  page,
  request,
}) => {
  const coverage = await (await request.get('/data/coverage.json')).json()
  const limit = coverage.mapRange.to
  expect([1912, 1950]).toContain(limit)
  const [event, year, range] =
    limit === 1912
      ? ['modern-principia-mathematica', '1913', '1910,1913']
      : ['modern-korean-war', '1952', '1950,1953']
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto(`/#year=${year}&visual=pillar&event=${event}&range=${range}`)
  const switcher = page.locator('.event-map-link')
  await expect(page.locator('.pillar-stage')).toHaveAttribute('data-year', year)
  for (const exit of ['header', 'footer']) {
    await switcher.click()
    const map = page.locator('.map-canvas')
    await expect(map).toHaveAttribute('data-map-year', String(limit))
    await expect(map).toHaveAttribute('data-rendered', 'true')
    await expectExploration(page, { range: null })
    await expect(page.locator('.modern-map-note')).toContainText(year + '年')
    await expect(page.locator('.map-context-note')).toContainText(year + ' 年')
    if (exit === 'header') await switcher.click()
    else await page.getByRole('button', { name: '回到这一年的时空柱', exact: true }).click()
    await expect(page.locator('.pillar-stage')).toHaveAttribute('data-year', year)
    await expectExploration(page, { range })
    await expect(switcher).toHaveCount(exit === 'header' ? 1 : 0)
  }
})
