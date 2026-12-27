import { expect, test } from '@playwright/test'
import { articleSlug } from '../src/data/article-slugs'

const path = '/topics/' + articleSlug('guanzhong') + '/#topic-activity'

for (const viewport of [
  { width: 1366, height: 820 },
  { width: 320, height: 568 },
  { width: 844, height: 390 },
]) {
  test.describe('Tang grain routes ' + viewport.width, () => {
    const touch = viewport.width < 900
    test.use({
      viewport,
      hasTouch: touch,
      reducedMotion: 'reduce',
      colorScheme: viewport.width === 320 ? 'dark' : 'light',
    })
    test('start in Changan, share a blocked route and reopen the complete choice', async ({
      page,
    }) => {
      await page.addInitScript(() =>
        Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true }),
      )
      await page.goto('/places/changan/')
      const enter = page.getByRole('link', { name: '把江南米改送长安' })
      await enter.click()
      const activity = page.locator('#topic-activity')
      const pick = (name: string) => activity.getByRole('button', { name, exact: true })
      await expect(activity).toBeFocused()
      await expect(pick('长安')).toHaveAttribute('aria-pressed', 'true')
      await expect(pick('沿途通行')).toHaveAttribute('aria-pressed', 'true')
      await expect(activity.getByRole('status')).toContainText('米到长安')
      const start = page.url()
      for (const name of ['分仓接运', '三门缺车', '分享这条粮路']) {
        if (touch) await pick(name).tap()
        else await pick(name).press('Enter')
      }
      const field = activity.getByRole('textbox', { name: '复制粮路链接' })
      await expect(field).toBeFocused()
      const share = await field.inputValue()
      expect(share).toBe(
        new URL('/topics/guanzhong/?grain=changan.relay.no-cart-sanmen#topic-activity', start).href,
      )
      await expect(page).toHaveURL(start)
      expect(await activity.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true)
      await pick('黄河涨水').click()
      await expect(field).toHaveCount(0)
      await page.goto(share)
      for (const name of ['长安', '分仓接运', '三门缺车'])
        await expect(pick(name)).toHaveAttribute('aria-pressed', 'true')
      await expect(activity.getByRole('status')).toContainText('米在集津仓等车')
      await page.reload()
      await expect(activity.getByRole('status')).toContainText('米在集津仓等车')
      await expect(activity.getByRole('img')).toHaveClass('guanzhong-map-ready')
    })
    test('change the destination and the transshipment point independently', async ({ page }) => {
      const errors: string[] = []
      page.on('pageerror', (error) => errors.push(error.message))
      await page.goto(path)
      const activity = page.locator('#topic-activity')
      const map = activity.getByRole('img')
      const result = activity.getByRole('status')
      const button = (name: string) => activity.getByRole('button', { name, exact: true })
      const choose = async (name: string) => {
        const control = button(name)
        if (touch) await control.tap()
        else await control.press('Space')
        await expect(control).toHaveAttribute('aria-pressed', 'true')
      }

      await expect(activity).toBeFocused()
      await expect(map).toHaveClass('guanzhong-map-ready')
      await expect(result).toContainText('江南船还载着米')
      await expect(map).toHaveAccessibleName(/送洛阳.*江南船载着米在汴口等水落/)
      await expect(map.getByText('原船载米候水')).toBeVisible()
      await choose('分仓接运')
      await expect(result).toContainText('米在河阴仓等船')
      await expect(result).toContainText('能先回去')
      await expect(map).toHaveAccessibleName(/送洛阳.*河阴仓等船.*原船可以返回江南/)
      await expect(map.getByText('河阴仓')).toBeVisible()
      await expect(map.getByText('米入仓，原船返回')).toBeVisible()
      await choose('长安')
      await expect(map).toHaveAccessibleName(/送长安.*河阴仓等船.*原船可以返回江南/)
      const pending = await map.getByText('未走').boundingBox()
      const returning = await map.getByText('米入仓，原船返回').boundingBox()
      expect(pending!.x + pending!.width).toBeLessThan(returning!.x)
      await choose('照旧运送')
      await expect(map).toHaveAccessibleName(/送长安.*江南船载着米在汴口等水落/)
      await expect(map.getByText('河阴仓')).toHaveCount(0)
      await choose('洛阳')
      await choose('分仓接运')
      await choose('三门缺车')
      await expect(result).toContainText('米到洛阳')
      await choose('长安')
      await expect(result).toContainText('米在集津仓等车')
      await expect(map).toHaveAccessibleName(/十八里.*三门等车/)
      await choose('照旧运送')
      await expect(result).toContainText('米到长安')
      await expect(map).toHaveAccessibleName(/三百里.*全程通行/)
      await choose('洛阳缺车')
      await expect(result).toContainText('米在含嘉仓等车')
      const toggle = page.locator('#topic-activity-toggle')
      await toggle.press('Enter')
      await expect(map).toBeHidden()
      await toggle.press('Enter')
      await expect(button('洛阳缺车')).toHaveAttribute('aria-pressed', 'true')
      await choose('分仓接运')
      await expect(result).toContainText('米到长安')
      await choose('沿途通行')
      await expect(result).toContainText('十八里山路')
      await expect(page).toHaveURL(path)
      expect(
        await map.evaluate((el) => {
          const bounds = el.getBoundingClientRect()
          return [...el.querySelectorAll('text')].every((label) => {
            const box = label.getBoundingClientRect()
            return (
              box.left >= bounds.left &&
              box.right <= bounds.right &&
              box.top >= bounds.top &&
              box.bottom <= bounds.bottom
            )
          })
        }),
      ).toBe(true)
      expect(await activity.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true)
      expect(errors).toEqual([])
    })
  })
}
