import { expect, test } from '@playwright/test'
import { topicExperiments } from '../src/data/topic-experiments'
import { shipwreckDatingFinding } from '../src/data/shipwreck-dating'

const { grain, shipwreck } = topicExperiments

for (const viewport of [
  { width: 1366, height: 768 },
  { width: 390, height: 844 },
  { width: 844, height: 390 },
]) {
  test.describe(`${viewport.width}×${viewport.height}`, () => {
    test.use({ viewport, hasTouch: viewport.width < 900, reducedMotion: 'reduce' })

    test('the reported land and dam transfers can each be compared to passage through the locks', async ({
      page,
    }, info) => {
      const errors: string[] = []
      page.on('pageerror', (error) => errors.push(error.message))
      await page.goto('/' + grain.topicPath)
      const entry = page.getByRole('button', { name: grain.entryLabel, exact: true })
      await expect(entry).toHaveAttribute('aria-expanded', 'true')
      const inline = page.getByRole('region', { name: grain.title, exact: true })
      const road = inline.getByRole('radio', { name: '陆路车运' })
      await road.check()
      await expect(inline.getByRole('table')).toContainText('卸粮装上车')
      await entry.click()
      await expect(inline.getByRole('table')).toBeHidden()
      await entry.click()
      await expect(road).toBeChecked()
      await inline.getByRole('link', { name: '单独打开：' + grain.title }).click()
      await expect(page).toHaveURL('/' + grain.path)
      await expect(page.getByRole('heading', { name: grain.title, level: 1 })).toBeVisible()
      const table = page.getByRole('table', { name: '通州至大都，转运办法对照' })
      const steps = table
        .getByRole('row')
        .filter({ has: page.getByRole('rowheader', { name: '运粮经过' }) })
      const handling = table
        .getByRole('row')
        .filter({ has: page.getByRole('rowheader', { name: '谁来接手' }) })
      const condition = table
        .getByRole('row')
        .filter({ has: page.getByRole('rowheader', { name: '通行条件' }) })
      await expect(steps.getByRole('cell').first()).toContainText('坝夫搬粮过坝')
      await expect(handling.getByRole('cell').first()).toContainText('下一程的船')
      await expect(steps.getByRole('cell').last()).toContainText('粮留船上过闸')
      await expect(condition.getByRole('cell').last()).toContainText('河道变浅')
      const canalProcess = await steps.getByRole('cell').last().innerText()
      await page.getByRole('radio', { name: '坝河转船' }).focus()
      await page.getByRole('radio', { name: '坝河转船' }).press('ArrowRight')
      await expect(page.getByRole('radio', { name: '陆路车运' })).toBeChecked()
      await expect(steps.getByRole('cell').first()).toContainText('粮车运往大都')
      await expect(handling.getByRole('cell').first()).toContainText('通州码头')
      await expect(steps.getByRole('cell').last()).toHaveText(canalProcess, { useInnerText: true })
      await page.screenshot({
        path: info.outputPath('grain-transfer-comparison.png'),
        fullPage: true,
      })
      const [labelWidth, textWidth] = await steps
        .locator('th, td')
        .evaluateAll((cells) => cells.map((cell) => cell.getBoundingClientRect().width))
      expect(labelWidth).toBeLessThan(textWidth)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        viewport.width,
      )
      await page.getByRole('link', { name: '返回专题' }).click()
      await expect(page).toHaveURL('/' + grain.topicPath)
      expect(errors).toEqual([])
    })

    test('shipwreck evidence can be removed and changes support for the same proposed date', async ({
      page,
    }, info) => {
      await page.goto('/' + shipwreck.topicPath)
      const inline = page.getByRole('region', { name: shipwreck.title, exact: true })
      await expect(inline.getByRole('button', { name: shipwreck.entryLabel })).toHaveAttribute(
        'aria-expanded',
        'true',
      )
      await expect(inline.getByRole('checkbox', { name: '淳熙元宝' })).toBeVisible()
      await inline.getByRole('link', { name: '单独打开：' + shipwreck.title }).click()
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(shipwreck.title)
      const experiment = page.getByRole('region', { name: '南海Ⅰ号断代实验' })
      const coin = experiment.getByRole('checkbox', { name: '淳熙元宝' })
      const jar = experiment.getByRole('checkbox', { name: '德化瓷罐' })
      const ceramics = experiment.getByRole('checkbox', { name: '同船瓷器' })
      const date = experiment.getByRole('slider', { name: '出航年份下限' })
      const result = experiment.getByRole('status')
      await coin.check()
      if (viewport.width < 900) await date.tap()
      else await date.click()
      // Native thumbs round a tap to a track pixel. Use the reader's
      // single-year controls to place the historical boundary precisely.
      const pointedYear = Number(await date.inputValue())
      expect(Math.abs(1183 - pointedYear)).toBeLessThanOrEqual(1)
      if (pointedYear !== 1183)
        await experiment
          .getByRole('button', { name: pointedYear < 1183 ? '推后一年' : '提前一年' })
          .click()
      await expect(date).toHaveValue('1183')
      const coinOnly = await result.innerText()
      await jar.check()
      await ceramics.check()
      await expect(result).not.toHaveText(coinOnly, { useInnerText: true })
      await expect(result).toContainText(shipwreckDatingFinding)
      const supported = await result.innerText()
      await page.screenshot({ path: info.outputPath('shipwreck-evidence.png'), fullPage: true })
      await jar.uncheck()
      await expect(date).toHaveValue('1183')
      await expect(result).not.toContainText(shipwreckDatingFinding)
      await jar.focus()
      await jar.press('Space')
      await expect(result).toHaveText(supported, { useInnerText: true })
      await date.press('ArrowLeft')
      await expect(date).toHaveValue('1182')
      await expect(result).toContainText('只看钱的年号，1182 年已经可以出航')
      await expect(result).toContainText('钱的年号本身定不了旧罐的题写年代')
      await expect(result).not.toHaveText(supported, { useInnerText: true })
      await date.press('ArrowRight')
      await expect(result).toHaveText(supported, { useInnerText: true })
      await date.press('End')
      await expect(date).toHaveValue('1243')
      await expect(result).not.toHaveText(supported, { useInnerText: true })
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        viewport.width,
      )
      await page.reload()
      await expect(jar).not.toBeChecked()
      await expect(date).toHaveValue('1123')
      await expect(result).not.toContainText('你的判断')
    })
  })
}

test('the expanded experiment loads only the module for its article', async ({ page }) => {
  const assets: string[] = []
  page.on('request', (request) => assets.push(new URL(request.url()).pathname))
  await page.goto('/' + shipwreck.topicPath)
  const trigger = page.getByRole('button', { name: shipwreck.entryLabel })
  await expect(trigger).toHaveAttribute('aria-expanded', 'true')
  await expect(page.getByRole('checkbox', { name: '德化瓷罐' })).toBeVisible()
  expect(assets.some((url) => /\/ShipwreckDating-/.test(url))).toBe(true)
  expect(assets.some((url) => /\/GrainTransfer-/.test(url))).toBe(false)
})

test('the optional sea journey ends at Zhigu', async ({ page }) => {
  await page.goto('/' + grain.path)
  await page.getByText('这批江南粮从哪里来？', { exact: true }).click()
  const sea = page.getByRole('img', { name: /江南至直沽海运方向/ })
  await expect(sea).toBeVisible()
  const endAtZhigu = await sea.evaluate((svg) => {
    const points = svg.querySelector('polyline')!.points
    const last = points.getItem(points.numberOfItems - 1)
    const label = [...svg.querySelectorAll('.grain-map-place')].find(
      (item) => item.textContent === '直沽',
    )!
    const point = (label.parentNode as SVGGElement).transform.baseVal.getItem(0).matrix
    return Math.hypot(last.x - point.e, last.y - point.f)
  })
  expect(endAtZhigu).toBeLessThan(0.1)
})

test('share a clean experiment URL and enter or exit fullscreen', async ({
  page,
  browserName,
  context,
  baseURL,
}) => {
  if (browserName === 'chromium')
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  else
    await page.addInitScript(() =>
      Object.defineProperty(navigator, 'clipboard', { value: undefined }),
    )
  await page.goto('/' + grain.path + '?from=article')
  await page.getByRole('radio', { name: '陆路车运' }).check()
  if (await page.evaluate(() => document.fullscreenEnabled)) {
    await page.getByRole('button', { name: '全屏', exact: true }).click()
    await page.getByRole('button', { name: '退出全屏' }).click()
  }
  await page.getByRole('button', { name: '复制链接' }).click()
  const url = new URL(grain.path, baseURL).href
  if (browserName === 'chromium') {
    await expect(page.getByRole('button', { name: '链接已复制' })).toBeVisible()
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(url)
  } else {
    const input = page.getByRole('textbox', { name: '复制互动地址' })
    await expect(input).toBeFocused()
    await expect(input).toHaveValue(url)
  }
  await page.getByRole('link', { name: '另一个专题 · ' + shipwreck.title }).click()
  await expect(page).toHaveURL('/' + shipwreck.path)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(shipwreck.title)
})

test('both independent pages and their article entry points work without JavaScript', async ({
  browser,
  baseURL,
  request,
}) => {
  const sitemap = await (await request.get('/sitemap.xml')).text()
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false })
  try {
    const page = await context.newPage()
    for (const experiment of [grain, shipwreck]) {
      const canonical = 'https://history.zhaoguhong.com/' + experiment.path
      expect(sitemap).toContain(`<loc>${canonical}</loc>`)
      await page.goto('/' + experiment.topicPath)
      await page.getByRole('link', { name: experiment.entryLabel, exact: true }).click()
      await expect(page).toHaveURL('/' + experiment.path)
      await expect(page.getByRole('heading', { level: 1, name: experiment.title })).toBeVisible()
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', canonical)
      await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', canonical)
      const notes = page.locator('article details')
      await notes.locator('summary').click()
      await expect(notes.getByRole('link').first()).toBeVisible()
    }
    await page.goto('/topics/silk-road/')
    await expect(page.getByRole('link', { name: grain.entryLabel })).toHaveCount(0)
    await expect(page.getByRole('link', { name: shipwreck.entryLabel })).toHaveCount(0)
  } finally {
    await context.close()
  }
})
