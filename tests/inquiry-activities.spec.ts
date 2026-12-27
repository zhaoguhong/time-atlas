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
    await expect(result).toContainText('赤道约差 111 公里')
    const latitudes = activity.getByRole('group', { name: '选择船所在的纬线' })
    for (const [lat, km] of [
      [30, 96],
      [50, 71],
      [60, 56],
    ]) {
      const choice = latitudes.getByRole('button', { name: '北纬' + lat + '°' })
      await choice.press('Enter')
      await expect(choice).toHaveAttribute('aria-pressed', 'true')
      await expect(result).toContainText('北纬' + lat + '°约差 ' + km + ' 公里')
      await expect(activity.getByRole('img', { name: /港口经线/ })).toHaveAccessibleName(
        new RegExp('北纬' + lat + '°.*以西 31°'),
      )
    }
    await activity.getByRole('button', { name: '试试 11:56' }).click()
    await expect(result).toContainText('据钟推算，船与港口在同一条子午线上')
    await expect(result).toContainText('港口实际是 11:56，船在港口以东 1°')
    await activity.getByRole('slider').press('ArrowRight')
    await expect(result).toContainText('据钟推算，船在港口以西 1°')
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
        const clock = topicId === 'observing-sky-measuring-position'
        const cliff = topicId === 'chinese-literature-and-performance'
        await page.goto(
          clock
            ? '/topics/time-and-science/'
            : cliff
              ? '/events/sushi-red-cliff/'
              : `/topics/${articleSlug(topicId)}/`,
        )
        const figure = page.locator(cliff ? '#reading-activity' : '#topic-activity')
        if (!clock)
          await expect(figure.locator('.topic-experiment-actions button')).toHaveAttribute(
            'aria-expanded',
            'true',
          )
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
        const anchor =
          labKind === 'scroll'
            ? '#diamond-scroll'
            : labKind === 'relay'
              ? '#reading-activity'
              : '#topic-activity'
        await page.goto(
          labKind === 'relay'
            ? '/topics/medicine-and-public-health/'
            : labKind === 'scroll'
              ? '/topics/books-and-society/'
              : `/topics/${articleSlug(topicId)}/`,
        )
        const figures = page.locator(
          labKind === 'relay' ? '.reader-body figure' : '.topic-article-figure',
        )
        await expect(figures.getByRole('img', { name: new RegExp(illustration) })).toBeAttached()
        await expect(page.locator(anchor + '-toggle')).toHaveAttribute('aria-expanded', 'true')
        await expect(page.locator(`${anchor} .hlab[data-lab-kind="${labKind}"]`)).toBeVisible()
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
          width,
        )
      })
    }
  })
}
