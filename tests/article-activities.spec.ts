import { expect, test } from '@playwright/test'
import { activityByTopic, formerActivityHeading } from '../src/data/article-activities'
import { articleSlugs } from '../src/data/article-slugs'
import { topicSubjects } from '../src/data/topic-highlights'
import { isStory, storyPath } from '../src/data/topic-stories'

test('every article has the right reading material and static deep link without scripts', async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false })
  const page = await context.newPage()
  try {
    await page.goto('/topics/')
    await expect(page.locator('section > h2')).toHaveText(topicSubjects)
    const links = new Set(
      await page
        .locator('section a')
        .evaluateAll((items) => items.map((item) => item.getAttribute('href'))),
    )
    for (const [id, slug] of Object.entries(articleSlugs)) {
      const activity = activityByTopic.get(id)
      const path = '/topics/' + slug + '/'
      await page.goto(path)
      const anchor = id === 'porcelain-world' ? '#topic-porcelain-lab' : '#topic-activity'
      expect(links).toContain(path)
      expect(links).toContain(isStory(id) ? '/' + storyPath(id) : path + anchor)
      const target = page.locator(anchor)
      const jump = page.getByRole('link', { name: /^本文互动 ·/ })
      if (activity) {
        await expect(jump).toHaveAttribute('href', anchor)
        if (id === 'porcelain-world')
          await expect(page.locator('#topic-film #topic-activity')).toHaveCount(1)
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

test('a delayed inline exercise keeps the event index under the pointer', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  let release!: () => void
  const blocked = new Promise<void>((resolve) => {
    release = resolve
  })
  await page.route(/\/HistoryLab-[^/]+\.js$/, async (route) => {
    await blocked
    await route.continue()
  })
  try {
    await page.goto('/topics/chinese-statecraft/', { waitUntil: 'domcontentloaded' })
    await expect(page.getByText('正在载入互动…')).toBeAttached()
    // Exercise a reader without native scroll anchoring.
    await page.addStyleTag({
      content: '.panel-scroll, .panel-scroll * { overflow-anchor: none !important }',
    })
    const index = page.locator('.topic-related-events details')
    const summary = index.locator('summary')
    await summary.scrollIntoViewIfNeeded()
    const box = (await summary.boundingBox())!
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.mouse.down()
    release()
    await expect(page.locator('#topic-activity .hlab')).toBeAttached()
    const after = (await summary.boundingBox())!
    await page.mouse.up()
    expect(Math.abs(box.y - after.y)).toBeLessThanOrEqual(1)
    await expect(index).toHaveAttribute('open', '')
  } finally {
    release()
  }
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
  const reload = region.getByRole('alert').getByRole('link', { name: '重新载入', exact: true })
  await expect(reload).toHaveAttribute('href', '/topics/silk-road/')
  await reload.click()
  await page.getByRole('button', { name: /本文互动/ }).click()
  await expect(region.getByRole('status')).toContainText('收信人的回执')
})

for (const width of [1366, 320]) {
  test.describe('Qin dispatches ' + width, () => {
    test.use({
      viewport: { width, height: 800 },
      hasTouch: width < 500,
      colorScheme: width < 500 ? 'dark' : 'light',
    })
    test('separate dispatch, receipt and forwarding before tracing the reply', async ({ page }) => {
      await page.goto('/topics/chinese-statecraft/#topic-activity')
      const activity = page.locator('#topic-activity')
      const back = page.getByRole('button', { name: '全部专题', exact: true })
      await expect(back).toBeVisible()
      const textLines = await back.evaluate((el) => {
        const text = document.createRange()
        text.selectNodeContents(el.lastChild!)
        return text.getClientRects().length
      })
      expect(textLines).toBe(1)
      const rows = activity.getByRole('group', { name: '核对三封公文的收发日期' })
      await expect(rows.getByRole('button')).toHaveCount(3)
      await expect(rows.locator('[aria-pressed=true]')).toHaveCount(0)
      for (const [days, text] of [
        [25, '还在县廷'],
        [22, '只有两天'],
        [18, '等了八天'],
      ] as const) {
        const button = rows.getByRole('button', { name: new RegExp('用时' + days + '天') })
        if (width < 500) await button.tap()
        else await button.press('Enter')
        await expect(rows.locator('[aria-pressed=true]')).toHaveCount(1)
        await expect(button).toHaveAttribute('aria-pressed', 'true')
        await expect(rows.getByRole('status')).toContainText(text)
      }
      const missing = activity.getByRole('button', { name: '假如酉阳没等到回信' })
      await missing.click()
      await activity.getByRole('button', { name: /酉阳 → 迁陵/ }).click()
      await expect(activity.locator('.hlab-card')).toContainText('十二日已经送到')
      await activity.getByRole('button', { name: /迁陵县廷/ }).click()
      await expect(activity.locator('.hlab-card')).toContainText('又过了四天')
      await page.locator('#topic-activity-toggle').press('Enter')
      await expect(rows).toBeHidden()
      await page.locator('#topic-activity-toggle').press('Enter')
      await expect(rows.getByRole('status')).toContainText('等了八天')
      expect(await activity.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true)
    })
  })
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

for (const width of [1366, 320]) {
  test.describe('Retired Shihao page ' + width, () => {
    test.use({ viewport: { width, height: 820 }, hasTouch: width === 320 })
    test('old URLs lead to the Heyang chapter with and without scripts', async ({
      page,
      browser,
      baseURL,
    }) => {
      const chapter = '从邺城退下来的兵，为什么要抢河阳'
      await page.goto('/topics/shihao/#topic-activity')
      await expect(page).toHaveURL(/\/topics\/tang-turning-point\/#topic-paragraph-\d+$/)
      const heading = page.getByRole('heading', { name: chapter })
      await expect(heading).toBeInViewport()
      await expect(page.locator('.topic-article')).toContainText('门前的人还在等这一个')
      const gallery = page.locator('#topic-film.topic-gallery')
      await expect(gallery).toContainText('《石壕吏》')
      await expect(gallery.locator('.gallery-caption')).toContainText('AI 辅助绘制')
      await gallery.getByRole('button', { name: '下一张' }).click()
      await expect(gallery.locator('.gallery-caption')).toContainText('诗人把谁的话留下')
      await expect(gallery.locator('.gallery-caption')).not.toContainText('AI 辅助绘制')
      const plain = await browser.newPage({ javaScriptEnabled: false, baseURL })
      try {
        await plain.goto('/topics/shihao/')
        await expect(plain.getByRole('heading', { name: chapter })).toBeInViewport()
      } finally {
        await plain.close()
      }
    })
    test('old title search offers only the war article and its chapter', async ({ page }) => {
      await page.goto('/topics/')
      const dir = page.locator('.topic-directory')
      await dir.getByRole('searchbox').fill('石壕村的那个夜晚')
      await expect(dir.locator('.tour-card')).toHaveCount(1)
      await expect(dir.locator('.tour-card')).toHaveAttribute('href', '/topics/tang-turning-point/')
      await dir.locator('.topic-directory-section-link').click()
      await expect(
        page.getByRole('heading', { name: '从邺城退下来的兵，为什么要抢河阳' }),
      ).toBeInViewport()
      await expect(page.locator('a[href*="/topics/shihao/"]')).toHaveCount(0)
    })
  })
}
