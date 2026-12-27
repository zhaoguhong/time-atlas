import { articleSlugs } from '../src/data/article-slugs'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { articleGroups } from '../src/data/article-groups'
import { portraitCovers } from '../src/data/topic-highlights'

async function waitForArticleLayout(page: Page) {
  await expect(page.locator('.topic-introduction h1')).toBeVisible()
  // Replacing a short activity placeholder can move the next illustration
  // completely out of the panel between scrolling and checking visibility.
  const activities = page.locator('.topic-experiment')
  await expect(activities.getByText('正在载入互动…', { exact: true })).toHaveCount(0)
  await expect(activities.getByRole('alert')).toHaveCount(0)
}

async function checkArticleImage(figure: Locator) {
  // The caption can be on screen while the lazy image is still outside the panel.
  const image = figure.locator('.topic-image-preview img')
  await image.scrollIntoViewIfNeeded()
  await expect(image).toBeInViewport()
  await expect
    .poll(() => image.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0))
    .toBe(true)
}

async function openChapterMap(map: Locator, defaultOpen = false) {
  const optional = map.locator('xpath=ancestor::details[contains(@class,"topic-supplement")]')
  if (
    (await optional.count()) &&
    !(await optional.evaluate((el) => (el as HTMLDetailsElement).open))
  ) {
    await optional.locator('summary').click()
    await expect(optional).toHaveAttribute('open', '')
  }
  await map.scrollIntoViewIfNeeded()
  if (!defaultOpen) {
    const open = map.getByRole('button', { name: /公元.*年 · 展开地图$/ })
    await open.scrollIntoViewIfNeeded()
    await expect(open).toBeVisible()
    await expect(open).toHaveAttribute('aria-expanded', 'false')
    await expect(open).toHaveText(/公元.*年.*展开地图/)
    await expect(map.locator('canvas')).toHaveCount(0)
    await open.click()
  }
  await expect(map.getByRole('button', { name: /^收起地图：/ })).toHaveAttribute(
    'aria-expanded',
    'true',
  )
  await expect(map.locator('.topic-inline-map')).toHaveAttribute('data-ready', 'true')
  await expect(map.locator('canvas')).toBeVisible()
}

const pilots = ['silk-road', 'age-of-exploration', 'buddhist-texts-and-networks', 'porcelain-world']
for (const width of [1440, 390]) {
  for (const id of pilots)
    test(`专题配图与按需展开的章节地图 ${id} ${width}`, async ({ page }, info) => {
      await page.setViewportSize({ width, height: 900 })
      await page.emulateMedia({ reducedMotion: 'reduce' })
      const errors: string[] = []
      page.on('pageerror', (error) => errors.push(error.message))
      await page.goto(`/topics/${articleSlugs[id]}/#year=741&scope=nearby&category=战争`)
      await waitForArticleLayout(page)
      const address = page.url()
      const figures = page.locator('.topic-article-figure')
      expect(await figures.count()).toBeGreaterThan(0)
      for (const figure of await figures.all()) {
        await checkArticleImage(figure)
        await expect(figure.locator('figcaption')).not.toBeEmpty()
      }
      const maps = page.locator('.topic-map-figure')
      expect(await maps.count()).toBeGreaterThan(0)
      for (const map of await maps.all()) {
        await openChapterMap(map, id === 'silk-road')
        expect(
          (await map.locator('.topic-inline-map-canvas').boundingBox())!.height,
        ).toBeGreaterThanOrEqual(300)
        await expect(map.locator('.maplibregl-ctrl-attrib')).toBeVisible()
      }
      await expect(page).toHaveURL(address)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        width,
      )
      expect(errors).toEqual([])
      await maps.first().scrollIntoViewIfNeeded()
      await expect(maps.first().locator('.topic-inline-map')).toHaveAttribute('data-ready', 'true')
      await page.screenshot({ path: info.outputPath(`${id}-${width}-map.png`) })
      await figures.first().scrollIntoViewIfNeeded()
      await page.screenshot({ path: info.outputPath(`${id}-${width}-image.png`) })
    })
}

const canonicalTopics = articleGroups.map(([id]) => id)
for (const width of [1440, 320]) {
  test(`全部专题目录封面 ${width}`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 900 })
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    await page.goto('/#view=tours')
    await expect(page.locator('.topic-cover-image')).toHaveCount(articleGroups.length)
    for (const cover of await page.locator('.topic-cover-image').all()) {
      await cover.scrollIntoViewIfNeeded()
      await expect
        .poll(() => cover.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0))
        .toBe(true)
    }
    for (const [id, source] of Object.entries(portraitCovers)) {
      const art = page.locator(`.topic-directory-cover[data-topic="${id}"] img`)
      const selected = await art.evaluate((img: HTMLImageElement) => img.currentSrc)
      expect(selected.endsWith('/' + source)).toBe(width === 320)
    }
    await page.locator('.tour-card').first().scrollIntoViewIfNeeded()
    await page.screenshot({ path: info.outputPath(`directory-${width}.png`) })
    expect(errors).toEqual([])
  })
  for (const id of canonicalTopics) {
    test(`专题正文配图与地图放大返回 ${id} ${width}`, async ({ page }, info) => {
      await page.setViewportSize({ width, height: 900 })
      const errors: string[] = []
      page.on('pageerror', (error) => errors.push(error.message))
      await page.goto(`/topics/${articleSlugs[id]}/`)
      await waitForArticleLayout(page)
      const figures = page.locator('.topic-article-figure')
      expect(await figures.count(), id).toBeGreaterThan(0)
      for (const figure of await figures.all()) await checkArticleImage(figure)
      for (const map of await page.locator('.topic-map-figure').all()) {
        await openChapterMap(map, id === 'silk-road')
        expect(
          (await map.locator('.topic-inline-map-canvas').boundingBox())!.height,
        ).toBeGreaterThanOrEqual(260)
        const enlarge = map.locator('.topic-map-enlarge')
        await enlarge.click()
        const dialog = page.getByRole('dialog')
        await expect(dialog).toBeVisible()
        await expect(dialog.locator('.topic-inline-map')).toHaveAttribute('data-ready', 'true')
        await expect(dialog.locator('canvas')).toBeVisible()
        await dialog.getByRole('button', { name: '关闭地图，返回文章', exact: true }).click()
        await expect(dialog).toHaveCount(0)
        await expect(enlarge).toBeFocused()
        await expect(map.locator('.topic-inline-map')).toHaveAttribute('data-ready', 'true')
        await map.getByRole('button', { name: /^收起地图：/ }).click()
        await expect(map.locator('canvas')).toHaveCount(0)
      }
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        id,
      ).toBeLessThanOrEqual(width)
      await figures.first().scrollIntoViewIfNeeded()
      await page.screenshot({ path: info.outputPath(`${id}-${width}-all.png`) })
      expect(errors).toEqual([])
    })
  }
}

test('窄屏单独构图的地图缺失时回退到横图', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  let failed = false
  await page.route('**/plains-portrait.webp', (route) => {
    failed = true
    return route.abort()
  })
  await page.goto('/topics/')
  const art = page.locator('.topic-directory-cover[data-topic="southward"] img')
  await art.scrollIntoViewIfNeeded()
  await expect.poll(() => failed).toBe(true)
  await expect
    .poll(() =>
      art.evaluate(
        (img: HTMLImageElement) =>
          img.complete && img.naturalWidth > 0 && img.currentSrc === img.src,
      ),
    )
    .toBe(true)
})

test('夜间图文、地图与断图后的重试', async ({ page }, info) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.route('**/images/articles/met-202581.jpg', (route) => route.abort())
  await page.goto('/topics/porcelain-world/')
  const figure = page.locator('[data-article-block="media-met-202581"]')
  await figure.scrollIntoViewIfNeeded()
  await expect(figure.getByRole('status')).toBeVisible()
  await expect(page.getByRole('region', { name: '专题讲解' })).toContainText('葡萄牙王室纹章')
  await page.unroute('**/images/articles/met-202581.jpg')
  await figure.getByRole('button', { name: '重新加载图片' }).click()
  await expect
    .poll(() => figure.locator('img').evaluate((img: HTMLImageElement) => img.naturalWidth))
    .toBeGreaterThan(0)
  await page.evaluate(() => {
    document.documentElement.dataset.colorMode = 'dark'
  })
  const map = page.locator('.topic-map-figure')
  await openChapterMap(map)
  await page.screenshot({ path: info.outputPath('dark-mobile-map.png') })
  await figure.scrollIntoViewIfNeeded()
  await page.screenshot({ path: info.outputPath('dark-mobile-image.png') })
})
