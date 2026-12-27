import { test, expect, type Locator } from '@playwright/test'
import { storyPath } from '../src/data/topic-stories'
import { topicExperiments } from '../src/data/topic-experiments'

for (const width of [1366, 320]) {
  const touch = width === 320
  const pick = (control: Locator) => (touch ? control.tap() : control.press('Enter'))
  test.describe('Two capitals and the last leg ' + width, () => {
    test.use({
      viewport: { width, height: touch ? 568 : 820 },
      hasTouch: touch,
      reducedMotion: 'reduce',
      colorScheme: touch ? 'dark' : 'light',
    })
    test('track the same cargo across the Luoyang depot, and price the cart journey', async ({
      page,
    }) => {
      await page.goto('/topics/guanzhong/#topic-activity')
      const activity = page.locator('.guanzhong-activity')
      const station = (name: string) => activity.getByRole('button', { name: '跟到' + name })
      const control = (name: string) => activity.getByRole('button', { name, exact: true })
      await expect(station('洛阳')).toBeDisabled()
      await pick(control('沿途通行'))
      await expect(station('洛阳')).toHaveAttribute('aria-pressed', 'true')
      await expect(activity.getByRole('img')).toHaveAccessibleName(/跟到洛阳/)
      await pick(control('长安'))
      await pick(station('洛阳'))
      await expect(activity.locator('.grain-trace p')).toContainText('三百里')
      await pick(station('陕州'))
      await expect(activity.getByRole('img')).toHaveAccessibleName(/跟到陕州/)
      await expect(activity.locator('.grain-trace p')).toContainText('重新上船')
      await pick(control('洛阳缺车'))
      await expect(station('陕州')).toBeDisabled()
      await expect(control('洛阳')).toContainText('米到洛阳')
      await expect(control('长安')).toContainText('米在含嘉仓等车')
      await pick(activity.locator('.cart-price summary'))
      const amount = activity.getByRole('slider', { name: '运米斛数' })
      await amount.press('ArrowRight')
      await expect(activity.locator('.cart-price p')).toContainText('6,000 钱')
      await pick(control('分仓接运'))
      await expect(station('洛阳')).toHaveCount(0)
      await pick(station('三门'))
      await expect(activity.locator('.grain-trace p')).toContainText('十八里')
      await expect(amount).toHaveValue('12')
      await expect(activity.locator('.cart-price p')).toContainText('不能照里数折算')
      expect(await activity.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true)
    })
    test('inspect a port backlog, change only this month and return to the original ledger', async ({
      page,
    }) => {
      const path = '/' + storyPath('grand-canal')
      await page.goto(
        path + '#scene=5&closure=2&transfer=12&months=3&month=4&relief=1&reserve=17&sea=3',
      )
      const rows = page.getByRole('group', { name: '逐月粮账，单位万石' }).getByRole('button')
      await pick(rows.nth(4))
      const leg = page.locator('.canal-last-leg')
      await expect(leg).toContainText('第5个月 · 通州积粮 8 万石')
      await pick(leg)
      const card = page.getByRole('region', { name: '通州当月粮账' })
      await expect(card).toContainText('通州月初存粮 4，运河送来 13，海运送来 3')
      await page.reload()
      await expect(card).toContainText('进京 12 · 留在通州 8')
      await card.getByRole('slider').press('End')
      await expect(card).toContainText('进京 16 · 留在通州 4')
      const cart = page.getByRole('radio', { name: '陆路车运' })
      if (touch) await cart.tap()
      else await cart.press('Space')
      await expect(page.getByRole('table')).toContainText('卸粮装上车')
      expect(await card.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true)
      await pick(card.getByRole('link', { name: /返回第5个月粮账/ }))
      await expect(rows.nth(4)).toHaveAttribute('aria-pressed', 'true')
      await expect(leg).toContainText('通州积粮 8 万石')
      await expect(page.getByRole('slider', { name: '通州进京上限' })).toHaveValue('12')
      await expect(page.getByRole('slider', { name: '京仓起初存粮' })).toHaveValue('17')
      await expect(page.getByRole('button', { name: '给运河加船' })).toHaveAttribute(
        'aria-pressed',
        'true',
      )
      await pick(page.getByRole('button', { name: '单月试算' }))
      await pick(leg)
      await expect(card).toContainText('原方案运进京城 3，通州留下 0')
      await pick(card.getByRole('link', { name: /返回单月粮账/ }))
      await expect(page.getByRole('button', { name: '单月试算' })).toHaveAttribute(
        'aria-pressed',
        'true',
      )
      await page.goto('/' + topicExperiments.grain.path + '?via=scene%3D3')
      await expect(page.getByRole('radio', { name: '陆路车运' })).toBeVisible()
      await expect(card).toHaveCount(0)
    })
  })
}
