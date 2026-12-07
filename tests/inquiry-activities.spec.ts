import { expect, test, type Locator } from '@playwright/test'
import { inquiryActivities } from '../src/data/inquiry-activities'
import { articleSlug } from '../src/data/article-slugs'

type ActivityId = (typeof inquiryActivities)[number]['topicId']
const tryActivity: Record<ActivityId, (activity: Locator) => Promise<void>> = {
  async 'tax-money-markets'(activity) {
    const result = activity.getByRole('status')
    await expect(result).toContainText('卖出 30 斗')
    await activity.getByRole('slider', { name: '每斗粮价' }).press('Home')
    await expect(result).toContainText('仍缺 400 文')
    await activity.getByRole('slider', { name: '可卖余粮' }).press('End')
    await expect(result).toContainText('卖出 60 斗，还款后剩 20 斗余粮')
  },
  async 'chinese-literature-and-performance'(activity) {
    const excerpts = activity.locator('blockquote')
    await expect(excerpts).toHaveText([/清风徐来/, /水落石出/])
    await activity.getByRole('button', { name: '赋与书信的访客' }).click()
    await expect(excerpts).toHaveText([/客有吹洞箫者/, /李善吹笛/])
    await activity.getByRole('button', { name: '史传与书信的战地' }).click()
    await expect(excerpts).toHaveText([/遇于赤壁/, /竟不知孰是/])
    await activity.getByRole('button', { name: '前后两赋的江面' }).press('Enter')
    await expect(excerpts).toHaveText([/清风徐来/, /水落石出/])
  },
  async 'observing-sky-measuring-position'(activity) {
    const result = activity.getByRole('status')
    await expect(result).toContainText('在港口以西 30°')
    await activity.getByRole('checkbox').check()
    await expect(result).toContainText('据钟推算，船在港口以西 31°')
    await activity.getByRole('slider').press('Home')
    await expect(result).toContainText('据钟推算，船在港口以东 59°')
    await activity.getByRole('checkbox').uncheck()
    await expect(result).toContainText('据钟推算，船在港口以东 60°')
  },
}

for (const width of [1280, 375]) {
  test.describe(`专题动手阅读 ${width}`, () => {
    test.use({
      viewport: { width, height: 850 },
      hasTouch: width < 600,
      colorScheme: width < 600 ? 'dark' : 'light',
    })
    for (const { topicId, title } of inquiryActivities) {
      test(title, async ({ page }) => {
        await page.goto(`/topics/${articleSlug(topicId)}/`)
        const figure = page.locator('#topic-activity')
        const toggle = figure.locator('#topic-activity-toggle')
        await expect(toggle).toHaveAttribute('aria-expanded', 'true')
        await tryActivity[topicId](figure.locator('.inquiry-activity'))
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
          width,
        )
      })
    }
    for (const [topicId, illustration, labKind] of [
      ['buddhist-texts-and-networks', '北魏造像碑', 'dossier'],
      ['writing-and-knowledge', '佛陀说法扉画', 'scroll'],
      ['disease-medicine-public-health', '逐户询问天花', 'relay'],
    ]) {
      test(`${topicId} 保留馆藏配图并内嵌默认展开互动`, async ({ page }) => {
        await page.goto(`/topics/${articleSlug(topicId)}/`)
        await expect(
          page.locator('.topic-article').getByRole('img', { name: new RegExp(illustration) }),
        ).toBeAttached()
        await expect(page.locator('#topic-activity-toggle')).toHaveAttribute(
          'aria-expanded',
          'true',
        )
        await expect(
          page.locator(`#topic-activity .hlab[data-lab-kind="${labKind}"]`),
        ).toBeVisible()
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
          width,
        )
      })
    }
  })
}
