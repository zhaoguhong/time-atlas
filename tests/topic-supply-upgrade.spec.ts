import { test, expect } from '@playwright/test'

for (const viewport of [
  { width: 320, height: 568 },
  { width: 1280, height: 820 },
]) {
  test.describe('Supply decisions ' + viewport.width, () => {
    test.use({ viewport, hasTouch: viewport.width === 320, reducedMotion: 'reduce' })
    test('predict a return, then compare both forces on the first day only one can return', async ({
      page,
    }) => {
      await page.goto('/topics/marching-army/explore/')
      const prediction = page.locator('.march-prediction')
      await prediction.locator('summary').click()
      await prediction.getByRole('slider').press('End')
      await prediction.getByRole('button', { name: '核对回程粮' }).click()
      await expect(prediction.getByRole('status')).toContainText('最晚可以在第 7 天')
      await prediction.getByRole('button', { name: '在地图上看最晚折返日' }).click()
      const timeline = page.getByRole('slider', { name: '行军日次' })
      await expect(timeline).toHaveValue('7')
      const scene = page.locator('.story-section[data-current=true]')
      await scene.getByRole('button', { name: '留作对照' }).click()
      await scene.getByRole('button', { name: '驮畜', exact: true }).click()
      await scene.getByRole('button', { name: '最晚折返', exact: true }).click()
      const report = scene.locator('.march-departures')
      await expect(report.getByRole('slider')).toHaveValue('8')
      await expect(timeline).toHaveValue('8')
      await expect(report.locator('.march-position').first()).toContainText('还差')
      await expect(report.locator('.march-position').last()).toContainText('能回到汉中')
      await report.getByRole('slider').press('ArrowLeft')
      await expect(report.locator('.march-position').first()).toContainText('能回到汉中')
      await expect(timeline).toHaveValue('7')
      await report.getByRole('button', { name: '回到这一天' }).click()
      await expect(timeline).toHaveValue('8')
      await scene.getByRole('button', { name: '交换方案' }).click()
      await scene.getByRole('button', { name: '设仓并接运', exact: true }).click()
      await page.getByRole('button', { name: /看对照/ }).click()
      const dialog = page.getByRole('dialog')
      await dialog.getByRole('button', { name: '最晚折返', exact: true }).click()
      await dialog.getByRole('button', { name: '当前方案最晚折返' }).click()
      await expect(dialog.getByRole('slider')).toHaveValue('106')
      await expect(dialog).toContainText('斜峪关')
      expect(await dialog.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1)
      await dialog.getByRole('button', { name: '在地图看当前方案' }).click()
      await expect(dialog).toBeHidden()
      await expect(page.getByRole('slider', { name: '驻营日次' })).toHaveValue('90')
    })
    test('distinguish address, message, findspot, simulated loads and unknown route', async ({
      page,
    }) => {
      await page.goto('/topics/silk-road/explore/#scene=5&cargo=36&origin=2')
      await page.getByRole('button', { name: '拿一封商信，核对这段路' }).click()
      const box = page.locator('.caravan-inquiry')
      const places = ['撒马尔罕', '洛阳', '敦煌以西']
      const answers = ['信封上的地址', '信的正文', '发现信件的记录', '商队推演', '还不能确定']
      for (const [i, answer] of answers.entries()) {
        if (i === 3) await expect(box).toContainText('酒泉带上 36 捆')
        await box.getByRole('button', { name: answer, exact: true }).click()
        await expect(box.getByRole('status')).toContainText('判断正确')
        if (i < 3)
          await expect(page.locator('.story-screen .stage-caption')).toContainText(places[i])
        if (i < 4) {
          const next = box.getByRole('button', { name: '下一条' })
          expect(
            await next.evaluate(
              (el) => getComputedStyle(el).color !== getComputedStyle(el).backgroundColor,
            ),
          ).toBe(true)
          await next.click()
          await expect(box.locator('.story-note')).toBeFocused()
        }
      }
      await expect(box.getByRole('status')).toContainText('答对了 5 条')
      expect(await box.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1)
      await box.getByRole('button', { name: '回看商队的粮水账' }).click()
      await expect(page.locator('.story-screen')).toContainText('送达 36 捆')
    })
  })
}
