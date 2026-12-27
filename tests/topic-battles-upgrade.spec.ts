import { expect, test, type Page } from '@playwright/test'
import { storyPath } from '../src/data/topic-stories'

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const status = (page: Page) =>
  page.locator('.story-section[data-current="true"]').getByRole('status')
const map = (page: Page) => page.locator('.story-map[data-region]')

for (const viewport of [
  { width: 1366, height: 850 },
  { width: 320, height: 568 },
]) {
  const touch = viewport.width === 320
  const choose = (page: Page, name: string) =>
    touch ? button(page, name).tap() : button(page, name).press('Enter')
  test.describe('三篇战局对照 ' + viewport.width, () => {
    test.use({ viewport, hasTouch: touch, reducedMotion: 'reduce' })
    test('三次南征共用比例和投影，能回到单场并追到北伐', async ({ page }) => {
      await page.goto('/' + storyPath('southward') + '#scene=5')
      await expect(map(page)).toHaveAttribute('data-render', 'relief')
      await choose(page, '三战同图')
      await expect(map(page)).toContainText('三峡')
      await expect(map(page)).toContainText('赤壁一带')
      await expect(map(page)).toContainText('采石')
      const locations = () =>
        map(page)
          .locator('.story-pin')
          .evaluateAll((nodes) =>
            nodes.map((node) => {
              const { left, top } = (node as HTMLElement).style
              return [left, top]
            }),
          )
      const points = await locations()
      await choose(page, '280年 · 灭吴')
      await expect(map(page).locator('.story-line-draw')).toHaveCount(3)
      await expect(status(page)).toContainText('楼船')
      expect(await locations()).toEqual(points)
      await choose(page, '589年 · 灭陈')
      await expect(map(page)).toContainText('建康')
      expect(await locations()).toEqual(points)
      await page.reload()
      await expect(button(page, '三战同图')).toHaveAttribute('aria-pressed', 'true')
      await choose(page, '换到北伐，徐达为什么先往西？')
      await expect(status(page)).toContainText('潼关')
      await choose(page, '再看王濬的船往哪边走')
      await expect(button(page, '看一处战场')).toHaveAttribute('aria-pressed', 'true')
    })
    test('剑门三次战局分别选点，提示和复盘都能恢复', async ({ page }) => {
      await page.goto('/' + storyPath('sichuan') + '#scene=6')
      await expect(map(page)).toContainText('邓艾从哪里进山')
      await choose(page, '成都')
      await expect(status(page)).toContainText('西北')
      await expect(status(page)).not.toContainText('成都请降')
      await button(page, '查看阴平一带').press('Enter')
      await expect(status(page)).toContainText('成都请降')
      await expect(map(page)).toContainText('剑阁未破')
      await choose(page, '930年')
      await expect(status(page)).not.toContainText('后唐撤兵')
      await choose(page, '遂州')
      await expect(status(page)).toContainText('后唐撤兵')
      await choose(page, '965年')
      await choose(page, '利州')
      await expect(status(page)).toContainText('王全斌')
      await page.reload()
      await expect(button(page, '利州')).toHaveAttribute('aria-pressed', 'true')
      await expect(status(page)).toContainText('王全斌')
      await choose(page, '回到关前再试')
      await expect(status(page)).not.toContainText('王全斌')
      await choose(page, '直接看战局')
      await expect(status(page)).toContainText('王全斌')
    })
    test('双城和汉水共享粮船与浮桥的四种状态', async ({ page }) => {
      await page.goto('/' + storyPath('xiangyang') + '#scene=2')
      await choose(page, '拉远看汉水')
      await expect(map(page)).toContainText('长江')
      for (const [i, name] of ['两路都通', '只断运道', '只断浮桥', '两路都断'].entries()) {
        await choose(page, name)
        await expect(map(page).locator('g[opacity="0.57"]')).toHaveCount(i % 2)
        await expect(status(page)).toContainText(i >= 2 ? '桥断' : '桥通')
        await expect(map(page)).toContainText(i % 2 ? '粮船受阻' : '粮船到襄阳')
        await choose(page, '看两城浮桥')
        await expect(page.locator('.twin-cities')).toHaveAccessibleName(new RegExp(name))
        await choose(page, '拉远看汉水')
      }
      await page.reload()
      await expect(button(page, '两路都断')).toHaveAttribute('aria-pressed', 'true')
      await expect(map(page)).toContainText('粮船受阻')
      expect(await page.evaluate(() => document.body.scrollWidth)).toBeLessThanOrEqual(
        viewport.width,
      )
    })
  })
}
