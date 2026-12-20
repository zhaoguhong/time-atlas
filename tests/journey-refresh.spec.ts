import { expect, test } from '@playwright/test'
import { journeys, journeyByPerson } from '../src/data/journeys'
import { readingSourceUrl } from '../src/lib/source-links'
import { setSheet } from './mobile-sheet-helpers'
import { expectExploration } from './reading-url-helpers'

for (const [width, height] of [
  [1440, 900],
  [390, 844],
  [844, 390],
]) {
  for (const journey of journeys) {
    test(`verified journey ${journey.personId} navigates at ${width}x${height}`, async ({
      page,
    }, info) => {
      const errors: string[] = []
      page.on('pageerror', (error) => errors.push(error.message))
      await page.setViewportSize({ width, height })
      const first = journey.nodes[0]
      const second = journey.nodes[1]
      const last = journey.nodes.at(-1)!
      await page.goto(
        `/#visual=map&year=${first.year}&person=${journey.personId}&journey=${journey.personId}&point=${first.id}`,
      )
      if (width <= 700 || height <= 540) await setSheet(page, 'reading')
      await expect(page.locator('.journey-active-card h4')).toHaveText(first.title)
      await expect(page.locator('.journey-node-list button')).toHaveCount(journey.nodes.length)
      await expect(page.locator('.person-journey > .journey-reading-note')).toContainText(
        '虚线按记录先后',
      )
      await expect(page.locator('.journey-active-card .journey-citation').first()).toHaveAttribute(
        'href',
        readingSourceUrl(first.sources[0].url),
      )
      await page.locator('.journey-step-controls button').filter({ hasText: '下一站' }).click()
      await expect(page.locator('.journey-active-card h4')).toHaveText(second.title)
      await expect(page).toHaveURL(/\/#/)
      await expectExploration(page, {
        journey: journey.personId,
        point: second.id,
        year: String(second.year),
      })
      const map = page.locator('.map-canvas')
      await expect(map).toHaveAttribute('data-territory-coverage', 'geography')
      await expect(page.getByLabel('选择行迹年份')).toHaveValue(String(second.year))
      await page.locator('.journey-node-list button').last().click()
      await expect(page.locator('.journey-active-card h4')).toHaveText(last.title)
      await expect(page.getByLabel('选择行迹年份')).toHaveValue(String(last.year))
      if (width <= 700 || height <= 540) await setSheet(page, 'split')
      await page.getByRole('checkbox', { name: '显示后续记录' }).check()
      await expect(map.locator('.journey-marker.selected[data-visible="true"]')).toBeVisible()
      await expect(map).toHaveAttribute('data-trail-rendered', 'true')
      await expect(map).toHaveAttribute('data-trail-arrows-rendered', 'true')
      await page.getByRole('button', { name: '查看人物行迹全貌' }).click()
      await expect(map).toHaveAttribute('data-journey-overview', 'true')
      await expect(map).toHaveAttribute('data-territory-coverage', 'geography')
      await expect(map).toHaveAttribute('data-trail-rendered', 'true')
      await expect(map).toHaveAttribute('data-trail-arrows-rendered', 'true')
      await expectExploration(page, { journey: journey.personId, overview: '1', point: null })
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      )
      if (
        [
          'xuanzang',
          'zhenghe',
          'confucius',
          'category-person-darwin',
          'region-person-battuta',
        ].includes(journey.personId)
      )
        await page.screenshot({ path: info.outputPath(`${journey.personId}-${width}.png`) })
      expect(errors).toEqual([])
    })
  }
  test(`removed Liu Zongyuan journey keeps the person readable at ${width}x${height}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/#visual=map&year=815&person=q337773&journey=q337773')
    if (width <= 700 || height <= 540) await setSheet(page, 'reading')
    await expect(page.locator('.person-hero h2')).toContainText('柳宗元')
    await expect(page.locator('.person-record-status')).toContainText('本版尚未整理逐年行迹图')
    await expect(page.locator('.person-trail-action')).toHaveCount(0)
    await expect(page.locator('.journey-toolbar')).toHaveCount(0)
  })
}

test('person permalink exposes sourced activity records before opening the journey map', async ({
  page,
}) => {
  await page.goto('/people/su-shi/')
  const n = journeyByPerson.get('sushi')!.nodes.length
  const entries = page.locator('.reader-body details').filter({ hasText: `${n} 条已核对行迹` })
  await entries.locator('summary').click()
  await expect(entries.locator('ol > li')).toHaveCount(n)
  const huzhou = entries
    .locator('ol > li')
    .filter({ has: page.getByText('1079年 · 到任湖州知州', { exact: true }) })
  await expect(huzhou.getByRole('link', { name: /平顶山学院/ })).toHaveAttribute(
    'href',
    /fns\.pdsu\.edu\.cn/,
  )
  await expect(page.locator('canvas')).toHaveCount(0)
  await page.getByRole('button', { name: '在地图上看人物经历', exact: true }).click()
  await expect(page.locator('.map-canvas')).toHaveAttribute('data-journey-overview', 'true')
  await expectExploration(page, { journey: 'sushi', overview: '1', point: null })
  await page.locator('.journey-node-list button').first().click()
  await expect(page.locator('.journey-active-card h4')).toHaveText('出生于眉山')
  await expect(page.getByRole('button', { name: '公元 1037 年，出生，出生于眉山' })).toBeVisible()
  await page.getByRole('checkbox', { name: '显示后续记录' }).check()
  await expect(page.locator('.map-canvas')).toHaveAttribute('data-trail-rendered', 'true')
  await page.getByRole('button', { name: '查看人物行迹全貌' }).click()
  await expect(page.locator('.map-canvas')).toHaveAttribute('data-journey-overview', 'true')
  await expect(page.locator('.map-canvas')).toHaveAttribute('data-trail-rendered', 'true')
  await expect(page).toHaveURL(/\/#/)
  await expectExploration(page, { journey: 'sushi', year: '1037', overview: '1', point: null })
})

for (const [width, height] of [
  [1440, 900],
  [390, 844],
  [844, 390],
]) {
  test.describe(`Huangzhou with world history at ${width}x${height}`, () => {
    const touch = width < 1000
    test.use({ viewport: { width, height }, hasTouch: touch })
    test('returns to the filtered station and scroll position via the pillar', async ({
      page,
    }, info) => {
      const input = page.getByRole('combobox', { name: '搜索历史事件、人物或地名' })
      const stops = page
        .getByRole('listbox', { name: '历史搜索结果' })
        .getByRole('option')
        .filter({ hasText: '人物行迹' })
      const section = page.getByRole('region', { name: '同时代史事' })
      const panel = page.locator('.panel-scroll')
      const pillar = page.locator('.pillar-stage')
      for (const [q, year, point, title] of [
        ['苏轼 黄州 1082', '1082', 'sushi-red-cliff', '英王威廉拘禁巴约主教奥多'],
        ['元丰三年苏轼在哪里', '1080', 'sushi-huangzhou', '达勒姆主教沃尔彻遇害'],
      ]) {
        await page.goto('/#year=1079&range=1070,1090&category=文学艺术')
        await input.fill(q)
        await expect(stops).toHaveCount(1)
        if (touch) await stops.tap()
        else {
          await input.press('ArrowDown')
          if (year === '1082') await input.press('ArrowDown')
          await expect(stops).toHaveAttribute('aria-selected', 'true')
          await input.press('Enter')
        }
        const expected = { year, point, journey: 'sushi', category: '文学艺术', range: '1070,1090' }
        await expectExploration(page, expected)
        if (touch) await setSheet(page, 'reading')
        await expect(page.locator('.journey-active-card')).toContainText('黄州')
        await expect(section).toContainText('世界史')
        const exact = '巴塞罗那伯爵拉蒙·贝伦格尔二世遇害'
        if (year === '1082') {
          await expect(section.getByRole('heading', { name: /1082.*世界史/ })).toBeVisible()
          await expect(section).toContainText('大越钦圣公主')
        }
        for (const item of [...(year === '1082' ? [exact] : []), title, '室利佛逝与海峡贸易']) {
          const target = section.getByRole('button', { name: new RegExp(item) })
          await target.scrollIntoViewIfNeeded()
          await expect(target).toBeInViewport()
          await expect(page.locator('[data-reading-pending]')).toHaveCount(0)
          const offset = await panel.evaluate((el) => el.scrollTop)
          expect(offset).toBeGreaterThan(0)
          if (item === title)
            await page.screenshot({ path: info.outputPath(year + '-context.png') })
          if (touch) await target.tap()
          else await target.press('Enter')
          await expect(page.locator('.event-detail h2')).toHaveText(item)
          const mode = page
            .getByRole('group', { name: '探索模式', exact: true })
            .getByRole('button', { name: '时空柱', exact: true })
          if (touch) await mode.tap()
          else await mode.click()
          await expect(pillar).toHaveAttribute('data-year', year)
          await page.goBack()
          await expect(pillar).toBeHidden()
          await expect(page.locator('.event-detail h2')).toHaveText(item)
          await page.goBack()
          await expectExploration(page, expected)
          await expect(target).toBeInViewport()
          await expect.poll(() => panel.evaluate((el) => el.scrollTop)).toBeCloseTo(offset, 0)
        }
        await page.goBack()
        await expectExploration(page, { ...expected, year: '1079', journey: null, point: null })
      }
    })
  })
}
