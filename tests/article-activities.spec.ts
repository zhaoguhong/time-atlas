import { expect, test } from '@playwright/test'
import { activityByTopic, formerActivityHeading } from '../src/data/article-activities'
import { articleSlugs } from '../src/data/article-slugs'

test('every article has the right reading material and static deep link without scripts', async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false })
  const page = await context.newPage()
  try {
    for (const [id, slug] of Object.entries(articleSlugs)) {
      const activity = activityByTopic.get(id)
      const path = '/topics/' + slug + '/'
      await page.goto(path)
      const target = page.locator('#topic-activity')
      const jump = page.getByRole('link', { name: /^本文互动 ·/ })
      if (activity) {
        await expect(jump).toHaveAttribute('href', '#topic-activity')
        await expect(target.locator('xpath=preceding-sibling::*[1]')).toHaveText(activity.heading)
        await target.locator('summary').click()
        await expect(target.getByText(activity.fallback, { exact: true })).toBeVisible()
        if (id === 'silk-road')
          await expect(target.getByRole('link', { name: '馆藏原件' })).toBeVisible()
      } else {
        await expect(jump).toHaveCount(0)
        await expect(page.locator('section#topic-activity')).toHaveCount(0)
        if (formerActivityHeading[id]) await expect(target).toHaveText(formerActivityHeading[id])
      }
      await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
        'href',
        'https://history.zhaoguhong.com' + path,
      )
    }
  } finally {
    await context.close()
  }
})

for (const viewport of [
  { width: 1366, height: 768 },
  { width: 390, height: 844 },
  { width: 844, height: 390 },
]) {
  test.describe('inline entry ' + viewport.width, () => {
    test.use({ viewport, hasTouch: viewport.width < 900 })
    test('an article fragment focuses its inline controls and leaves the reading URL intact', async ({
      page,
    }) => {
      const path = '/topics/rivers-and-cities/#topic-activity'
      await page.goto(path)
      const toggle = page.locator('#topic-activity-toggle')
      const activity = page.locator('#topic-activity')
      await expect(activity).toBeFocused()
      await expect(toggle).toBeInViewport()
      const cart = activity.getByRole('radio', { name: '陆路车运' })
      await cart.check()
      await expect(activity.getByRole('table')).toContainText('粮车运往大都')
      await toggle.press('Enter')
      await expect(cart).toBeHidden()
      await toggle.press('Enter')
      await expect(cart).toBeChecked()
      await expect(page).toHaveURL(path)
      await expect(page.locator('canvas')).toHaveCount(0)
    })
  })
}

test('open an activity from the atlas topic directory with no document navigation', async ({
  page,
}) => {
  await page.goto('/#view=tours')
  const search = page.getByRole('searchbox', { name: '搜索历史专题' })
  await search.fill('丝绸之路')
  const card = page.locator('.tour-card').first()
  const requests: string[] = []
  page.on('request', (request) => {
    if (request.isNavigationRequest() && request.frame() === page.mainFrame())
      requests.push(request.url())
  })
  await card.click()
  await page.getByRole('button', { name: /本文互动/ }).click()
  await expect(page.locator('#topic-activity-toggle')).toBeFocused()
  await expect(
    page
      .locator('#topic-activity-body')
      .getByRole('button')
      .or(page.locator('#topic-activity-body input'))
      .first(),
  ).toBeVisible()
  await expect(page).toHaveURL('/topics/silk-road/')
  expect(requests).toEqual([])
})

test('a missing activity module keeps the article readable and offers a fresh load', async ({
  page,
}) => {
  const activity = activityByTopic.get('silk-road')!
  await page.route(/\/SogdianLetter-[^/]+\.js$/, (route) => route.abort('failed'))
  await page.goto('/topics/silk-road/')
  await page.getByRole('button', { name: /本文互动/ }).click()
  const region = page.locator('#topic-activity')
  await expect(region.getByRole('alert')).toContainText(activity.fallback)
  await expect(page.getByText(activity.heading, { exact: true }).last()).toBeAttached()
  await page.unroute(/\/SogdianLetter-[^/]+\.js$/)
  await region.getByRole('link', { name: '重新载入专题' }).click()
  await page.getByRole('button', { name: /本文互动/ }).click()
  await expect(region.getByRole('status')).toContainText('收信人的回执')
})

for (const width of [1366, 320]) {
  test.describe('silk documents ' + width, () => {
    test.use({
      viewport: { width, height: 800 },
      hasTouch: width < 500,
      colorScheme: width < 500 ? 'dark' : 'light',
    })
    test('the envelope and the news locate different things on the same terrain', async ({
      page,
    }) => {
      await page.goto('/topics/silk-road/#topic-activity')
      const article = page.locator('#topic-activity')
      const map = article.getByRole('group', { name: '粟特古信札地名图' })
      const pick = async (name: string) => {
        const button = map.getByRole('button', { name, exact: true })
        if (width < 500) await button.tap()
        else await button.press('Enter')
        await expect(button).toHaveAttribute('aria-pressed', 'true')
        await expect(article.getByRole('status').getByRole('heading')).toHaveText(name)
      }
      await expect(map.getByRole('button')).toHaveCount(2)
      // The hidden legend must stay inside the scrolling reader, even in WebKit.
      expect(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight)).toBe(
        true,
      )
      await pick('敦煌以西')
      await expect(article.getByRole('status')).toContainText('烽燧')
      await article.getByRole('radio', { name: '正文里的消息' }).check()
      await expect(map.getByRole('button')).toHaveCount(3)
      await expect(map.getByRole('button', { name: '撒马尔罕' })).toHaveCount(0)
      for (const name of ['酒泉', '姑臧', '洛阳']) await pick(name)
      await expect(article.getByRole('status')).toContainText('听来的消息')
      await expect(article.getByRole('link', { name: '馆藏原件' })).toHaveAttribute(
        'href',
        /A141F984/,
      )
      await article.getByRole('radio', { name: '信封与出土地' }).check()
      await pick('撒马尔罕')
      await expect(article.getByRole('status')).toContainText('托伙伴照看存款')
      expect(await map.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true)
    })
    test('published links to removed exercises land on the relevant chapter', async ({ page }) => {
      for (const [id, heading] of Object.entries(formerActivityHeading)) {
        await page.goto('/topics/' + articleSlugs[id] + '/#topic-activity')
        await expect(page.locator('.topic-reader-layout #topic-activity')).toHaveText(heading)
        await expect(page.locator('#topic-activity')).toBeInViewport()
        await expect(page.locator('#topic-activity-toggle,.topic-activity-shortcut')).toHaveCount(0)
      }
    })
  })
}
