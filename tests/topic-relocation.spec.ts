import { expect, test } from '@playwright/test'
for (const width of [320, 1366]) {
  test.describe('专题归并 ' + width, () => {
    test.use({ viewport: { width, height: 800 }, hasTouch: width === 320 })
    test('苏轼旧地址落在黄州赤壁，可以对读两赋并切换战地记载', async ({ page }) => {
      await page.goto('/topics/chinese-literature/')
      const cliff = page.locator('.journey-cliff')
      await expect(cliff).toBeVisible()
      await cliff.locator('summary').click()
      await expect(cliff.locator('blockquote')).toHaveText([/清风徐来/, /水落石出/])
      await cliff.getByRole('button', { name: '史传与书信的战地' }).click()
      await expect(cliff.locator('blockquote')).toHaveText([/遇于赤壁/, /竟不知孰是/])
      expect(await cliff.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBeTruthy()
    })
    test('大航海可进入独立实验，旧系列和旧专题都保留入口', async ({ page }) => {
      await page.goto('/topics/series/navigation/')
      await expect(page.locator('#sea-clock')).toBeInViewport()
      await page.locator('#sea-clock a').click()
      await expect(page).toHaveURL(/age-of-exploration\/longitude\/$/)
      await page.locator('.inquiry-activity input[type=checkbox]').check()
      await expect(page.locator('.inquiry-activity')).toContainText('31°')
      await page.getByRole('link', { name: '返回专题' }).click()
      await expect(page).toHaveURL(/age-of-exploration\/$/)
    })
    test('两种译名与刻本可以分别展开和收起', async ({ page }) => {
      await page.goto('/topics/books-and-society/#topic-activity')
      await expect(page.locator('#diamond-scroll')).toBeInViewport()
      await page
        .locator('#diamond-scroll')
        .getByText(/经文里的译名/)
        .first()
        .click()
      await expect(page.locator('#diamond-scroll')).toContainText('须菩提')
      await page.locator('#diamond-scroll-toggle').click()
      await expect(page.locator('#topic-activity-toggle')).toHaveAttribute('aria-expanded', 'true')
      await expect(page.locator('#diamond-scroll-body')).toBeHidden()
    })
  })
}
test('旧专题地址关闭脚本仍能到达正文、史事和实验说明', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false })
  try {
    for (const [path, anchor] of [
      ['books-and-society', '#diamond-scroll'],
      ['chinese-literature', '[data-reading-supplement="chinese-literature-and-performance"]'],
      ['religion-and-society', '[data-reading-supplement="reformation"]'],
      ['medicine-and-public-health', '[data-reading-supplement="disease-medicine-public-health"]'],
      ['time-and-science', 'a[href$="/topics/age-of-exploration/"]'],
    ]) {
      await page.goto('/topics/' + path + '/')
      await expect(page.locator(anchor).first()).toBeAttached()
    }
  } finally {
    await page.close()
  }
})

test('从旧收藏到史事可以取消收藏，刷新后不会恢复旧条目', async ({ page }) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem('time-atlas:v1'))
      localStorage.setItem(
        'time-atlas:v1',
        JSON.stringify({ bookmarks: ['topic:reformation', 'topic:writing-and-knowledge'] }),
      )
  })
  await page.goto('/#article=reformation')
  await expect(page).toHaveURL(/events\/depth-augsburg-peace\/$/)
  const bookmark = page.locator('[data-reader-bookmark]')
  await expect(bookmark).toHaveAttribute('aria-pressed', 'true')
  await bookmark.click()
  await page.reload()
  await expect(bookmark).toHaveAttribute('aria-pressed', 'false')
})

test('经度专题旧地址和导览别名都打开航海钟，返回当前大航海专题', async ({ page }) => {
  for (const entry of [
    '/#article=observing-sky-measuring-position',
    '/#tour=longitude-and-clock&step=-1',
    '/topics/time-and-science/',
  ]) {
    await page.goto(entry)
    await expect(page).toHaveURL('/topics/age-of-exploration/longitude/')
    await expect(page.getByRole('slider', { name: '同一瞬间的港口时间' })).toBeVisible()
    await expect(page.getByRole('link', { name: '返回专题' })).toHaveAttribute(
      'href',
      '/topics/age-of-exploration/',
    )
  }
})
