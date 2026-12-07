import { expect, test } from '@playwright/test'
import { articleSlug } from '../src/data/article-slugs'
import { civicActivities } from '../src/data/civic-activities'

const [reformation] = civicActivities

for (const viewport of [
  { width: 1280, height: 800 },
  { width: 390, height: 844 },
]) {
  test.describe(`1555 Augsburg comparison at ${viewport.width}px`, () => {
    test.use({
      viewport,
      hasTouch: viewport.width < 500,
      colorScheme: viewport.width < 500 ? 'dark' : 'light',
    })
    test('changing the prince alters only the territory, while changing confession affects both places', async ({
      page,
    }) => {
      await page.goto(`/topics/${articleSlug(reformation.topicId)}/`)
      const entry = page.getByRole('button', { name: reformation.title, exact: true })
      await expect(entry).toHaveAttribute('aria-expanded', 'true')
      const activity = page.locator('#topic-activity .civic-activity')
      const family = activity.getByRole('group', { name: '这家人的信仰' })
      const territory = activity.getByRole('region', { name: '世俗诸侯领地', exact: true })
      const city = activity.getByRole('region', { name: '两派礼拜并存的帝国自由城市' })
      await expect(territory.getByRole('status')).toContainText('迁往别处')
      await expect(city.getByRole('status')).toContainText('参加路德宗礼拜')
      const cityBefore = await city.innerText()
      await territory.getByRole('radio', { name: '路德宗' }).check()
      await expect(territory.getByRole('status')).toContainText('本地就可以')
      await expect(city).toHaveText(cityBefore, { useInnerText: true })
      await family.getByRole('radio', { name: '路德宗' }).focus()
      await family.getByRole('radio', { name: '路德宗' }).press('ArrowRight')
      await expect(family.getByRole('radio', { name: '改革宗' })).toBeChecked()
      await expect(territory.getByRole('status')).toContainText('第 17 条')
      await expect(city.getByRole('status')).toContainText('没有把这项保障扩展给改革宗')
      await expect(activity.locator('a.civic-source')).toHaveAttribute('href', reformation.href)
      expect(await activity.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true)
    })
  })
}
