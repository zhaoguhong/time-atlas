import { expect, test, type Locator, type Page } from '@playwright/test'
import { legacyCSS } from '../scripts/check-compat.mjs'
import { storyPath } from '../src/data/topic-stories'

const canal = '/' + storyPath('grand-canal')
const farm = '/' + storyPath('tax-money-markets')
const stage = (page: Page) => page.locator('.story-screen')
const panel = (page: Page) => page.locator('.story-section[data-current="true"]')
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })

async function checkFit(page: Page) {
  const sections = page.locator(
    '.story-screen, .story-scroll, .ledger-log, .ledger-log button, .harvest-measure, .dispatch-output',
  )
  expect(
    await sections.evaluateAll((elements) =>
      elements.filter((el) => el.scrollWidth > el.clientWidth + 1).map((el) => el.className),
    ),
  ).toEqual([])
  await expect(page.locator('.story-page')).toHaveAttribute('data-scene', '5')
}

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
  { width: 844, height: 390 },
  { width: 320, height: 568 },
]) {
  const touch = viewport.width < 900
  const choose = (target: Locator) => (touch ? target.tap() : target.press('Enter'))
  test.describe('linked accounts ' + viewport.width, () => {
    test.use({
      viewport,
      hasTouch: touch,
      reducedMotion: 'reduce',
      colorScheme: viewport.width <= 375 ? 'dark' : 'light',
    })

    test('canal closure and reopening preserve the separate stocks and earlier shortages', async ({
      page,
    }) => {
      await page.goto(canal)
      await choose(button(page, '试算运河断航三个月'))
      const log = panel(page).getByRole('group', { name: '逐月粮账，单位万石' })
      const status = panel(page).getByRole('status')
      const row = (n: number) => log.getByRole('button').nth(n - 1)
      await expect(log.getByRole('button')).toHaveCount(6)
      await expect(row(3)).toHaveAttribute('aria-pressed', 'true')
      await expect(status).toContainText('第 3 个月首次缺粮，半年累计缺 6 万石')
      await expect(stage(page)).toContainText('南方余 27 · 通州余 0 · 京仓余 0 · 缺口 6')
      await choose(row(4))
      await expect(stage(page)).toContainText('恢复通航')
      await expect(stage(page)).toContainText('南方余 27 · 通州余 0 · 京仓余 2 · 缺口 0')
      await expect(status).toContainText('半年累计缺 6 万石')
      await choose(button(page, '调整运力'))
      await expect(
        panel(page).getByRole('heading', { name: '每月有十二万石可调配' }),
      ).toBeInViewport()
      await choose(button(page, '给运河加船'))
      await expect(stage(page)).toContainText('南方余 23 · 通州余 4 · 京仓余 2 · 缺口 0')
      await choose(button(page, '两处都加'))
      await expect(stage(page)).toContainText('进京 16 万石')
      await expect(stage(page)).toContainText('南方余 23 · 通州余 0 · 京仓余 6 · 缺口 0')
      await choose(button(page, '回看逐月粮账'))
      await expect(panel(page).getByRole('heading', { name: '京仓能撑几个月？' })).toBeInViewport()
      await choose(button(page, '按最低需要备粮 21 万石'))
      await expect(status).toContainText('六个月的粮都够了')
      await page.getByRole('slider', { name: '京仓起初存粮' }).press('ArrowLeft')
      await expect(status).toContainText('半年累计缺 1 万石')
      await choose(row(6))
      await expect(stage(page)).toContainText('南方余 15 · 通州余 0 · 京仓余 18 · 缺口 0')
      await checkFit(page)
      await choose(button(page, '分享当前一幕'))
      const share = new URL(await page.getByLabel('分享链接').inputValue())
      expect(Object.fromEntries(new URLSearchParams(share.hash.slice(1)))).toMatchObject({
        scene: '5',
        month: '6',
        months: '3',
        reserve: '20',
        relief: '3',
      })
      await page.reload()
      await expect(row(6)).toHaveAttribute('aria-pressed', 'true')
      await expect(status).toContainText('半年累计缺 1 万石')
      await choose(button(page, '一个月'))
      await expect(row(1)).toHaveAttribute('aria-pressed', 'true')
      await expect(status).toContainText('六个月的粮都够了')
      // The long ledger folds away above this control. Keeping the old scroll
      // offset would leave the reading line in the next chapter.
      const reset = button(page, '恢复初始条件')
      await reset.evaluate((el) => el.scrollIntoView({ block: 'center' }))
      await expect(reset).toBeInViewport({ ratio: 1 })
      await choose(reset)
      await expect(page).toHaveURL(/#scene=5$/)
      await expect(log).toHaveCount(0)
      await expect(stage(page)).toContainText('京城还缺 3')
      const bottom = await page
        .locator('.story-section')
        .nth(4)
        .evaluate(
          (el) =>
            el.getBoundingClientRect().bottom - el.parentElement!.getBoundingClientRect().bottom,
        )
      expect(bottom).toBeGreaterThanOrEqual(-1)
      await expect(page.locator('.story-page')).toHaveAttribute('data-scene', '5')
    })

    test('a change in the second price can reverse the effect of the first extension', async ({
      page,
    }) => {
      await page.goto(farm)
      await choose(button(page, '试算灾年展期 · 连算三年'))
      const log = panel(page).getByRole('group', { name: '三年秋账' })
      const status = panel(page).getByRole('status')
      const row = (n: number) => log.getByRole('button').nth(n - 1)
      await expect(log.getByRole('button')).toHaveCount(3)
      await expect(status).toContainText('少欠 100 文')
      await expect(stage(page)).toContainText('展期 1200 文')
      await expect(row(1)).toHaveAccessibleName(/卖出0斗，余粮15斗/)
      await choose(button(page, '按期还款'))
      await expect(stage(page)).toContainText('还欠 900 文')
      await expect(row(1)).toHaveAccessibleName(/卖出15斗，余粮0斗/)
      await expect(row(3)).toHaveAccessibleName(/欠款100文/)
      await choose(button(page, '展期到次秋'))
      await choose(row(2))
      await expect(stage(page)).toContainText('115 斗')
      await expect(stage(page).getByRole('img')).toHaveAccessibleName('留粮60斗，卖出55斗，余粮0斗')
      await expect(panel(page)).toContainText('旧欠 1200 文，应还 2400 文')
      await choose(button(page, '如果次年每斗只卖 10 文？'))
      await expect(status).toContainText('多欠 150 文')
      await expect(row(3)).toHaveAccessibleName(/欠款1450文/)
      await expect(page.getByRole('slider', { name: '第2年每斗粮价' })).toHaveValue('10')
      await choose(row(3))
      await page.getByRole('slider', { name: '第3年新收' }).press('ArrowRight')
      await expect(stage(page)).toContainText('还欠 1410 文')
      await checkFit(page)
      await page.reload()
      await expect(row(3)).toHaveAttribute('aria-pressed', 'true')
      await expect(row(2)).toHaveAccessibleName(/欠款1850文/)
      await expect(stage(page)).toContainText('还欠 1410 文')
      await choose(button(page, '重算一季'))
      await expect(page).toHaveURL(/#scene=1$/)
      await expect(button(page, '借 1000 文补足')).toBeVisible()
    })
  })
}

test('switching to a single month preserves the interruption plan and selected row in shared links', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(canal + '#scene=5&closure=2&transfer=12&months=1&month=6&relief=3&reserve=15')
  const single = button(page, '单月试算')
  const multi = button(page, '连算半年')
  const log = panel(page).getByRole('group', { name: '逐月粮账，单位万石' })
  const verifyPlan = async () => {
    await expect(multi).toHaveAttribute('aria-pressed', 'true')
    await expect(button(page, '一个月')).toHaveAttribute('aria-pressed', 'true')
    await expect(button(page, '两处都加')).toHaveAttribute('aria-pressed', 'true')
    await expect(log.getByRole('button').nth(5)).toHaveAttribute('aria-pressed', 'true')
    await expect(stage(page)).toContainText('京仓余 27 · 缺口 0')
  }
  await verifyPlan()
  await single.click()
  await expect(log).toHaveCount(0)
  await expect(stage(page)).toContainText('京城还缺 7')
  await button(page, '分享当前一幕').click()
  const share = new URL(await page.getByLabel('分享链接').inputValue())
  expect(Object.fromEntries(new URLSearchParams(share.hash.slice(1)))).toMatchObject({
    span: '1',
    months: '1',
    month: '6',
    relief: '3',
    reserve: '15',
    scene: '5',
  })
  await page.reload()
  await expect(single).toHaveAttribute('aria-pressed', 'true')
  await expect(log).toHaveCount(0)
  await multi.click()
  await verifyPlan()
  await page.reload()
  await verifyPlan()
  await checkFit(page)
  await button(page, '恢复初始条件').click()
  await expect(page).toHaveURL(/#scene=5$/)
  await multi.click()
  await expect(button(page, '三个月')).toHaveAttribute('aria-pressed', 'true')
  await expect(log.getByRole('button').nth(2)).toHaveAttribute('aria-pressed', 'true')
})

test('the harvest comparison identifies the plan, year and amount of a shortfall', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(farm + '#scene=5&debate=2&defer=1&harvest=75&market=20&harvest2=45&farmYear=2')
  const status = panel(page).getByRole('status')
  await expect(status).toContainText('按期还款，第2年自用粮缺 15 斗。')
  await expect(status).toContainText('展期后，三年的春耕钱和自用粮都够。')
  await expect(panel(page)).toContainText('留足 60 斗自用')
  await button(page, '按期还款').click()
  await expect(panel(page)).toContainText('全留下还缺 15 斗')
  await expect(status).toContainText('按期还款，第2年自用粮缺 15 斗。')
  await checkFit(page)
  await page.goto(farm + '#scene=5&debate=2&loan=500&harvest=10&harvest2=60&harvest3=60')
  await expect(status).toContainText(
    '两种还法的缺口相同。第1年春耕钱缺 500 文，自用粮缺 50 斗，第2年春耕钱缺 500 文，第3年春耕钱缺 500 文。',
  )
  await checkFit(page)
})

test('three full harvests stay countable even when nothing is borrowed or sold', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto(
    farm +
      '#scene=5&loan=0&cash=1500&debate=2&farmYear=3&harvest=200&harvest2=200&harvest3=200&food=0',
  )
  await expect(stage(page).getByRole('img')).toHaveAccessibleName('留粮0斗，卖出0斗，余粮600斗')
  await expect(stage(page).locator('ellipse[data-tone="2"]')).toHaveCount(600)
  await expect(panel(page)).toContainText('春耕还差 1000 文')
  await checkFit(page)
})

test('cash and grain balances fit the stage without container queries', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.route(/\.css(?:\?.*)?$/, async (route) => {
    const response = await route.fetch()
    await route.fulfill({ response, body: legacyCSS(await response.text()) })
  })
  await page.goto(farm)
  const outcome = stage(page).locator('.harvest-outcome')
  await expect(outcome).toBeInViewport({ ratio: 1 })
  await button(page, '试算灾年展期 · 连算三年').click()
  await expect(outcome).toContainText('展期 1200 文')
  for (const viewport of [
    { width: 320, height: 568 },
    { width: 844, height: 390 },
  ]) {
    await page.setViewportSize(viewport)
    await expect(outcome).toBeInViewport({ ratio: 1 })
    await expect(stage(page).getByRole('img')).toBeInViewport({ ratio: 1 })
    await checkFit(page)
  }
})

for (const [name, path, outcomes] of [
  [
    'monthly stocks',
    canal + '#scene=5&closure=2&months=3&month=6&transfer=12',
    [
      '京仓余 8 · 缺口 0',
      '京仓余 1 · 缺口 0',
      '京仓余 0 · 缺口 6',
      '京仓余 2 · 缺口 0',
      '京仓余 4 · 缺口 0',
      '京仓余 6 · 缺口 0',
    ],
  ],
  [
    'annual debts',
    farm + '#scene=5&debate=2&harvest=75&market=20&defer=1&farmYear=3',
    ['展期 1200 文', '还欠 200 文', '还清后余 0 文'],
  ],
] as const) {
  test(
    'playback follows the selected plan and stops on a manual period change · ' + name,
    async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.clock.install()
      await page.goto(path)
      const rows = panel(page).locator('.ledger-log button')
      await expect(rows.last()).toHaveAttribute('aria-pressed', 'true')
      await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now() + 1000)))
      await button(page, '自动播放').click()
      const duration = await page.locator('.story-track [aria-current] em').evaluate((el) => {
        const value = el.style.animationDuration
        return parseFloat(value) * (value.endsWith('ms') ? 1 : 1000)
      })
      let elapsed = 0
      for (const [i, outcome] of outcomes.entries()) {
        if (i > 0) {
          const time = Math.ceil((duration * i) / outcomes.length) + 1
          await page.clock.fastForward(time - elapsed)
          elapsed = time
        }
        await expect(rows.nth(i)).toHaveAttribute('aria-pressed', 'true')
        await expect(stage(page)).toContainText(outcome)
      }
      await rows.first().click()
      await expect(button(page, '自动播放')).toBeVisible()
      await page.clock.fastForward(duration)
      await expect(rows.first()).toHaveAttribute('aria-pressed', 'true')
      await expect(stage(page)).toContainText(outcomes[0])
    },
  )
}
