import { choosePeriod, expandTimeline } from './timeline-helpers'
import { openHeaderMenu } from './refinement-helpers'
import { setSheet } from './mobile-sheet-helpers'
import { expect, test } from '@playwright/test'
import {
  articleGuides,
  expectExploration,
  readingArticles,
  openTopics,
  recordPath,
  reloadExploration,
} from './reading-url-helpers'
import { eventById } from '../src/data/content'
import { MAX_YEAR, formatEventDate, formatYear } from '../src/lib/history'
import { readFileSync } from 'node:fs'
const peopleCount = JSON.parse(readFileSync('public/data/coverage.json', 'utf8')).people.total

const chapters: Record<string, { eventId: string; mapReading: string }[]> = JSON.parse(
  readFileSync('src/data/generated/topic-chapters.json', 'utf8'),
)

for (const topic of articleGuides) {
  test(`reads every chapter of ${topic.name} within its map or modern reading range`, async ({
    page,
  }) => {
    test.setTimeout(90000)
    await openTopics(page, topic.id)
    await expect(page.locator('.topic-introduction h1')).toHaveText(topic.name)
    await expect(page.locator('.topic-introduction h1')).toBeInViewport()
    const article = readingArticles.find((item) => item.id === topic.id)!
    const departure = article.mapOverview
      ? page.getByRole('button', { name: '查看专题地点', exact: true })
      : page.locator('.topic-chapter-list button').first()
    if (article.relatedEventIds) {
      await page.locator('.topic-events-summary').click()
      const entries = page.locator('.topic-chapter-list')
      await expect(entries.locator('li')).toHaveCount(topic.steps.length)
      const records = topic.steps.map((id) => eventById.get(id)!)
      await expect(entries.locator('strong')).toHaveText(records.map((event) => event.title))
      await expect(entries.locator('button > div > small')).toHaveText(
        records.map((event) => `${formatEventDate(event)} · ${event.location}`),
      )
      await departure.click()
      if (article.mapOverview) {
        await expect(page.locator('.topic-map-summary h2')).toHaveText(topic.name)
        await expect(page.locator('.tour-number')).toHaveText('导读')
        await page.getByRole('button', { name: '开始地图学习', exact: true }).click()
      } else {
        await expect(page.locator('.map-canvas')).toHaveCount(0)
        await page.getByRole('button', { name: '在地图中查看', exact: true }).click()
      }
    } else {
      // Four explanatory essays intentionally omit the index, but bookmarks
      // from their earlier map guides still need to traverse every event.
      await expect(page.locator('.topic-related-events, .map-canvas')).toHaveCount(0)
      await page.goto(`/#tour=${topic.id}&step=0&event=${topic.steps[0]}`)
    }
    for (let index = 0; index < topic.steps.length; index++) {
      const event = eventById.get(topic.steps[index])!
      await expect(page.locator('.event-detail h2')).toHaveText(event.title)
      await expect(page.locator('.event-detail h2')).toBeInViewport()
      if (event.year > MAX_YEAR) {
        await expect(page.locator('.pillar-stage')).toHaveAttribute('data-year', String(event.year))
        await expect(page.locator('.map-canvas')).toHaveCount(0)
      } else
        await expect(page.locator('.year-title')).toHaveText(
          formatYear(event.year).replace(/^公元 /, ''),
        )
      await expect(page).toHaveURL(recordPath('events', event.id))
      await expect(page.locator('.topic-chapter-context')).toContainText(
        `第 ${index + 1} / ${topic.steps.length} 章`,
      )
      const note = chapters[topic.id][index]
      expect(note.eventId).toBe(event.id)
      if (note.mapReading)
        await expect(page.locator('.topic-map-reading p')).toHaveText(note.mapReading)
      else {
        await expect(page.locator('.topic-chapter-context [data-reading-pending]')).toHaveCount(0)
        await expect(page.locator('.topic-map-reading')).toHaveCount(0)
      }
      if (event.year <= MAX_YEAR) {
        await expect(page.locator('.map-canvas')).toHaveAttribute('data-rendered', 'true')
        await expect(page.locator('.topic-marker.selected[data-visible="true"]')).toBeVisible()
        expect(await page.locator('.topic-marker').count()).toBeGreaterThan(0)
      }
      if (index < topic.steps.length - 1) await page.locator('.tour-next:visible').click()
    }
    await page.getByRole('button', { name: '完成旅程', exact: false }).click()
    await expect(page.locator('.topic-introduction h1')).toHaveText(topic.name)
    await expect(
      article.relatedEventIds ? departure : page.locator('.topic-introduction h1'),
    ).toBeInViewport()
    await page.getByRole('button', { name: '全部专题', exact: true }).click()
    await expect(page.locator('.tour-card')).toHaveCount(readingArticles.length)
  })
}

test('opens detailed dynasty reading, filters its chronology and returns from an event', async ({
  page,
}) => {
  await page.locator('.dynasty-strip button').filter({ hasText: '清' }).click()
  await expect(page.locator('.dynasty-detail h2')).toHaveText('清朝')
  await expect(page.locator('.dynasty-reading-section')).toHaveCount(2)
  expect(await page.locator('.dynasty-chronology li').count()).toBeGreaterThan(80)
  await page.getByRole('textbox', { name: '筛选朝代大事' }).fill('鸦片')
  const titles = page.locator('.dynasty-chronology li strong')
  await expect(titles).toHaveText([
    '虎门销烟',
    '第一次鸦片战争开始',
    '《南京条约》签订',
    '林则徐被遣戍新疆',
    '第二次鸦片战争开始',
    '第二次鸦片战争中签订天津条约',
    '英法联军进入北京、焚毁圆明园',
    '中英、中法、中俄北京条约签订',
  ])
  const chapter = page.locator('.dynasty-chronology a').filter({ hasText: '第二次鸦片战争开始' })
  await chapter.scrollIntoViewIfNeeded()
  const previousScroll = await page
    .locator('.panel-scroll')
    .evaluate((element) => element.scrollTop)
  await chapter.click()
  await expect(page.locator('.event-article-section p')).toHaveText(
    eventById.get('second-opium')!.narrative!.sections.flatMap((section) => section.paragraphs),
  )
  await expect(page.locator('.event-detail')).toContainText('1858年')
  await page.getByRole('button', { name: '返回朝代', exact: true }).click()
  await expect(page.getByRole('textbox', { name: '筛选朝代大事' })).toHaveValue('鸦片')
  await expect
    .poll(() => page.locator('.panel-scroll').evaluate((element) => element.scrollTop))
    .toBeCloseTo(previousScroll, 0)
  await page.getByRole('textbox', { name: '筛选朝代大事' }).fill('洋务')
  await expect(titles).toHaveText(['洋务运动逐步展开', '总理各国事务衙门设立'])
  await page.locator('.dynasty-chronology a').filter({ hasText: '洋务运动逐步展开' }).click()
  await expect(page.locator('.event-article-section p')).toHaveText(
    eventById
      .get('self-strengthening')!
      .narrative!.sections.flatMap((section) => section.paragraphs),
  )
  await page.locator('.related-people [data-participant="lihongzhang"]').click()
  await expect(page.locator('.person-biography p')).toHaveCount(2)
})

test('keeps topic context when selecting a map or timeline node', async ({ page }) => {
  await openTopics(page, 'tang-turning-point')
  await page.getByRole('button', { name: '查看专题地点', exact: true }).click()
  const marker = page.locator('.topic-marker[data-visible="true"]').first()
  await marker.click()
  if (await page.locator('.map-event-popup').isVisible())
    await page.locator('.map-event-choice').last().click()
  await expect(page.locator('.topic-chapter-context')).toContainText('安史之乱如何改变了唐朝？')
  await expect(page.locator('.tour-banner')).toBeVisible()
  await page.getByRole('button', { name: '专题导读与目录', exact: true }).click()
  await page.locator('.topic-events-summary').click()
  await page.locator('.topic-chapter-list li').last().getByRole('button').click()
  await expect(page.locator('.event-detail h2')).toHaveText('唐昭宗被迫迁洛阳')
  await page.getByRole('button', { name: '专题上一章', exact: true }).click()
  await expect(page.locator('.topic-chapter-context')).toContainText('第 8 / 9 章')
})

test('mobile reading, topic navigation and journey activity labels stay usable', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.reload()
  await expandTimeline(page)
  await page.getByRole('combobox', { name: '切换历史时期' }).selectOption('qing')
  await setSheet(page, 'reading')
  await expect(page.locator('.dynasty-detail h2')).toHaveText('清朝')
  await page.getByRole('textbox', { name: '筛选朝代大事' }).fill('甲午')
  expect(await page.locator('.dynasty-chronology li').count()).toBeGreaterThanOrEqual(3)
  await openTopics(page, 'opium-wars')
  await expect(page.locator('.topic-introduction h1')).toBeInViewport()
  await page.getByRole('button', { name: '查看专题地点' }).click()
  await setSheet(page, 'reading')
  await page.getByRole('button', { name: '开始地图学习', exact: false }).click()
  await page.getByRole('button', { name: '专题下一章', exact: true }).click()
  await expect(page.locator('.topic-chapter-context')).toContainText('第 2 / 31 章')
  await expect(page.locator('.event-detail h2')).toBeInViewport()
  await expect(page.locator('.event-detail > .detail-lead')).toBeInViewport({ ratio: 0.5 })
  await expect(page.locator('.topic-marker.selected[data-visible="true"]')).toBeVisible()
  await page.getByRole('combobox', { name: '搜索历史事件、人物或地名' }).fill('苏轼')
  await page
    .locator('.search-results button')
    .filter({ has: page.getByText('苏轼', { exact: true }) })
    .click()
  await expect(page.locator('.person-biography p')).toHaveCount(3)
  await expect(page.locator('.tour-banner')).toHaveCount(0)
  await page.getByRole('button', { name: '在地图上看人物经历', exact: false }).click()
  await page.locator('.journey-node-list button').first().click()
  await expect(page.locator('.journey-marker .journey-node-label').first()).toContainText(
    /出生|任职|居住|出行|到访|逝世/,
  )
  await expect(page.locator('.journey-marker.selected[data-visible="true"]')).toBeVisible()
  await page.getByRole('combobox', { name: '播放速度' }).selectOption('20')
  await page.getByRole('button', { name: '播放时间', exact: true }).click()
  await expect(page.locator('.journey-traveler')).toHaveAttribute('data-playing', 'true')
  expect(
    await page
      .locator('.traveler-body')
      .evaluate((element) => getComputedStyle(element).animationName),
  ).not.toBe('none')
  await expect(page.locator('.journey-active-card h4')).not.toHaveText('出生于眉山')
  await page.getByRole('button', { name: '暂停时间播放' }).click()
  await page.locator('.journey-node-list button').filter({ hasText: '北归途中行至英州' }).click()
  await expect(page.locator('.journey-marker.selected[data-visible="true"]')).toContainText('出行')
  const widths = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    viewport: window.innerWidth,
  }))
  expect(widths.scroll).toBeLessThanOrEqual(widths.viewport)
})

test('keeps the current topic location visible in a short window and returns from a linked person', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 720 })
  await openTopics(page, 'opium-wars')
  await page.getByRole('button', { name: '查看专题地点', exact: true }).click()
  await page.getByRole('button', { name: '开始地图学习', exact: true }).click()
  await expect(page.locator('.topic-marker.selected[data-visible="true"]')).toContainText(
    '虎门销烟',
  )
  await page.getByRole('button', { name: '专题下一章', exact: true }).click()
  await expect(page.locator('.topic-marker.selected[data-visible="true"]')).toContainText(
    '第一次鸦片战争',
  )
  await expect(
    page.locator('.main-nav').getByRole('button', { name: '地图', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.tour-banner strong')).toContainText('晚清如何学着建海军')
  await expect(page.locator('.time-readout .eyebrow')).toContainText('专题时间轴')
  const personLink = page.locator('.related-people a').filter({ hasText: '林则徐' })
  await personLink.scrollIntoViewIfNeeded()
  const previousScroll = await page
    .locator('.panel-scroll')
    .evaluate((element) => element.scrollTop)
  await personLink.click()
  await expect(page.locator('.person-hero h2')).toContainText('林则徐')
  await expect(page.locator('.year-title')).toContainText('1840')
  await page.getByRole('button', { name: '返回事件', exact: true }).click()
  await expect(page.locator('.topic-chapter-context')).toContainText('第 2 / 31 章')
  await expect
    .poll(() => page.locator('.panel-scroll').evaluate((element) => element.scrollTop))
    .toBeCloseTo(previousScroll, 0)
  await expect(page.locator('.related-people a').filter({ hasText: '林则徐' })).toBeInViewport()
})

test.beforeEach(async ({ page }, info) => {
  if (info.tags.includes('@journey-clock')) await page.clock.install()
  await page.goto('/#year=230')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('三国')
  await expect(page.locator('.polity-label').filter({ hasText: '曹魏' })).toBeVisible({
    timeout: 20000,
  })
  await expect(page.locator('.map-canvas')).toHaveAttribute('data-rendered', 'true', {
    timeout: 20000,
  })
})

test('loads real map data and preserves chronology when changing periods', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await expect(page.locator('.map-canvas canvas')).toBeVisible()
  await choosePeriod(page, 'han', '汉')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('两汉')
  await expect(page.locator('.year-title')).toHaveText(/公元前 100 年/)
  await expect(page.locator('.polity-label').filter({ hasText: '汉朝' }).first()).toBeVisible()
  await page.locator('.dynasty-strip button').filter({ hasText: '唐' }).click()
  await expect(page.locator('.year-title')).toHaveText('750 年')
  await expect(page.locator('.polity-label').filter({ hasText: '唐朝' }).first()).toBeVisible()
  expect(errors).toEqual([])
})

test('searches an event, opens a person and returns to the event', async ({ page }) => {
  await page.getByRole('combobox', { name: '搜索历史事件、人物或地名' }).fill('赤壁')
  await page.locator('.search-results button').filter({ hasText: '赤壁之战' }).click()
  await expect(page.locator('.event-detail h2')).toHaveText('赤壁之战')
  await expect(page.locator('.year-title')).toHaveText(/208/)
  await page.locator('.related-people [data-participant="zhouyu"]').click()
  await expect(page.locator('.person-hero h2')).toContainText('周瑜')
  await page.getByRole('button', { name: '返回事件' }).click()
  await expect(page.locator('.event-detail h2')).toHaveText('赤壁之战')
})

test('persists bookmarks and shows a clear empty year', async ({ page }) => {
  await page.getByRole('combobox', { name: '搜索历史事件、人物或地名' }).fill('诸葛亮')
  await page.locator('.search-results button').filter({ hasText: '诸葛亮' }).first().click()
  await expect(page.locator('.person-hero h2')).toContainText('诸葛亮')
  await page.getByRole('button', { name: '收藏', exact: true }).click()
  await reloadExploration(page)
  await expect(page.getByRole('combobox', { name: '搜索历史事件、人物或地名' })).toBeVisible()
  await openHeaderMenu(page)
  await page.getByRole('button', { name: '我的阅读' }).click()
  await expect(page.locator('.saved-panel')).toContainText('诸葛亮')
  await page.getByRole('link', { name: '山河纪 · Time Atlas，返回自由探索', exact: true }).click()
  await page.goto('/#year=232')
  await expect(page.locator('.year-title')).toContainText('232')
  await page.getByRole('button', { name: '仅当年' }).click()
  await page.locator('.category-filters').getByRole('button', { name: '战争', exact: true }).click()
  await expect(page.locator('.empty-state')).toContainText('这个范围暂无战争事件')
  await page.getByRole('button', { name: '查看这一时期', exact: true }).click()
  await expect(page.locator('.event-card').first()).toBeVisible()
})

test('shows Silk Road nodes only while exploring its guided story', async ({ page }) => {
  await openTopics(page, 'silk-road')
  await expect(page.locator('.topic-introduction h1')).toContainText('丝绸之路')
  await page.getByRole('button', { name: '查看专题地点', exact: true }).click()
  await page.getByRole('button', { name: '开始地图学习', exact: false }).click()
  await expect(page.locator('.event-detail h2')).toHaveText('张骞第一次出使西域')
  await expect(page.locator('.route-note')).toContainText('丝路节点连接示意')
  await page.getByRole('button', { name: '下一站', exact: false }).click()
  await expect(page.locator('.event-detail h2')).toHaveText('河西之战')
  await page.getByRole('button', { name: '退出导览' }).click()
  await expect(page.locator('.tour-banner')).toHaveCount(0)
  await expect(page.locator('.tour-card').first()).toBeVisible()
  await expect(page.locator('.map-canvas')).toHaveCount(0)
  await page.locator('.main-nav').getByRole('button', { name: '地图', exact: true }).click()
  await page.getByRole('button', { name: '地图图层', exact: false }).click()
  await expect(page.getByRole('switch', { name: '丝路节点示意' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: '切换丝绸之路图层' })).toHaveCount(0)
  await expect(page.locator('.route-note')).toHaveCount(0)
  await expect(page.locator('.map-canvas')).toHaveAttribute('data-route-rendered', 'false')
})

test('playback advances, pause stops it, and the sources dialog is keyboard accessible', async ({
  page,
}) => {
  await page.getByRole('button', { name: '播放时间', exact: true }).click()
  await expect(page.locator('.year-title')).toContainText('231', { timeout: 5000 })
  await page.getByRole('button', { name: '暂停时间播放' }).click()
  const year = await page.locator('.year-title').textContent()
  await page.waitForTimeout(1100)
  expect(await page.locator('.year-title').textContent()).toBe(year)
  await openHeaderMenu(page)
  await page.getByRole('button', { name: '数据与来源' }).click()
  await expect(page.locator('.info-dialog')).toBeVisible()
  await expect(page.locator('.info-dialog')).toContainText('CC BY 4.0')
  await page.keyboard.press('Escape')
  await expect(page.locator('.info-dialog')).not.toBeVisible()
})

test('restores event and camera from a shared link', async ({ page }) => {
  await page.goto('/#year=-138&event=zhangqian&lng=96&lat=37&zoom=3.6')
  await expect(page.locator('.event-detail h2')).toHaveText('张骞第一次出使西域')
  await expect(page.locator('.year-title')).toContainText('公元前 138 年')
  const camera = { lng: '96', lat: '37', zoom: '3.6' }
  await expectExploration(page, camera)
  await reloadExploration(page)
  await expect(page.locator('.event-detail h2')).toHaveText('张骞第一次出使西域')
  await expect(page).toHaveURL(recordPath('events', 'zhangqian'))
  await expectExploration(page, camera)
})

test('mobile layout stays within the viewport and supports the same detail flow', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.reload()
  await expect(page.locator('.year-title')).toBeVisible()
  const width = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    viewport: window.innerWidth,
  }))
  expect(width.scroll).toBeLessThanOrEqual(width.viewport)
  await setSheet(page, 'split')
  await page.locator('.event-card').first().click()
  await expect(page.locator('.event-detail h2')).toBeVisible()
  await page.locator('.detail-navigation > button').click()
  await expect(page.locator('.event-card').first()).toBeVisible()
})

test('drags the timeline and steps between BCE and CE without a year zero', async ({ page }) => {
  const slider = page.getByRole('slider', { name: '拖动历史时间轴' })
  const box = (await slider.boundingBox())!
  const y = box.y + box.height / 2
  const start = await slider.evaluate((control, row) => {
    const { left, width } = control.getBoundingClientRect()
    // Event markers are clickable above the track. Start where a drag reaches the slider.
    for (let x = Math.ceil(left + width / 6); x < left + width / 3; x++) {
      if (document.elementFromPoint(x, row) === control) return x
    }
    return null
  }, y)
  expect(start).not.toBeNull()
  await page.mouse.move(start!, y)
  await page.mouse.down()
  await page.mouse.move(box.x + 8 + (box.width - 16) * 0.75, y, { steps: 12 })
  await page.mouse.up()
  const dragged = Number(await slider.inputValue()) + 1
  expect(dragged).toBeGreaterThan(255)
  expect(dragged).toBeLessThan(275)
  await page.locator('.year-title').click()
  await page.getByRole('spinbutton', { name: '输入历史年份' }).fill('-1')
  await page.getByRole('spinbutton', { name: '输入历史年份' }).press('Enter')
  await expect(page.locator('.year-title')).toHaveText(/公元前 1 年/)
  await slider.focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('.year-title')).toHaveText('1 年')
  await page.keyboard.press('ArrowLeft')
  await expect(page.locator('.year-title')).toHaveText(/公元前 1 年/)
})

test('uses explicit time scopes and marks future events', async ({ page }) => {
  await expect(page.getByRole('button', { name: '前后5年', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  // The nearby window also includes long processes spanning these years.
  await expect(
    page.locator('.event-card').filter({ hasText: '特奥蒂瓦坎的都市时代' }),
  ).toBeVisible()
  await expect(
    page.locator('.event-card').filter({ hasText: '麦罗埃成为库施的重要中心' }),
  ).toBeVisible()
  await expect(page.locator('.event-card').filter({ hasText: '诸葛亮卒于五丈原' })).toContainText(
    '晚 4 年',
  )
  await page.getByRole('button', { name: '整个时期', exact: true }).click()
  await expect(page.locator('.event-card').filter({ hasText: '曹丕建立魏' })).toBeVisible()
  await expect(page).toHaveURL(/scope=period/)
  await page.reload()
  await expect(page.getByRole('button', { name: '整个时期', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
})

test('explains dynasty entry years and starts the chronological learning route separately', async ({
  page,
}) => {
  await page.locator('.dynasty-strip button').filter({ hasText: '唐' }).click()
  await expect(page.locator('.year-title')).toContainText('750')
  await page.getByRole('button', { name: '查看时代背景', exact: true }).click()
  await expect(page.locator('.period-overview')).toContainText('安史之乱')
  await expect(page.locator('.period-overview')).toContainText('代表年份：公元 750 年')
  await expect(page.locator('.overview-steps a').first()).toContainText('618')
  await page
    .locator('.period-overview')
    .getByRole('button', { name: '从开篇学习', exact: true })
    .click()
  await expect(page.locator('.year-title')).toContainText('618')
  await expect(page.locator('.tour-banner')).toContainText('唐 · 从开篇读起')
  await page.getByRole('button', { name: '下一站', exact: false }).click()
  await expect(page.locator('.year-title')).toContainText('626')
})

test('expands crowded timeline nodes and opens their exact event', async ({ page }) => {
  await page.locator('.rail-event.grouped').first().click()
  await expect(page.getByRole('dialog', { name: '时间轴事件列表' })).toBeVisible()
  await page.locator('.timeline-event-choice').filter({ hasText: '刘备在成都称帝' }).click()
  await expect(page.locator('.event-detail h2')).toContainText('刘备在成都称帝')
  await expect(page.locator('.year-title')).toContainText('221')
})

test('renders a reference year and restores comparison from a shared URL', async ({ page }) => {
  await page.getByRole('button', { name: '年份对比', exact: true }).click()
  await page.getByRole('spinbutton', { name: '输入参考年份' }).fill('208')
  await page.getByRole('button', { name: '对照', exact: true }).click()
  await expect(page.locator('.comparison-controls')).toContainText('公元 208 年')
  await expect(page.locator('.map-canvas')).toHaveAttribute('data-reference-rendered', 'true')
  await expect(page).toHaveURL(/compare=208/)
  await page.reload()
  await expect(page.getByRole('spinbutton', { name: '输入参考年份' })).toHaveValue('208')
  await expect(page.locator('.map-canvas')).toHaveAttribute('data-reference-rendered', 'true')
  await page.getByRole('spinbutton', { name: '输入参考年份' }).fill('0')
  await page.getByRole('button', { name: '对照', exact: true }).click()
  await expect(page.locator('.comparison-controls [role="alert"]')).toContainText('没有0年')
  await page.getByRole('button', { name: '关闭年份对比' }).click()
  await expect(page.locator('.comparison-controls')).toHaveCount(0)
  await expect(page).not.toHaveURL(/compare=/)
})

test('renders sourced person journeys and distinguishes related events from presence', async ({
  page,
}) => {
  await page.getByRole('combobox', { name: '搜索历史事件、人物或地名' }).fill('诸葛亮')
  await page.locator('.search-results button').filter({ hasText: '诸葛亮' }).first().click()
  await page.getByRole('button', { name: '在地图上看人物经历' }).click()
  await expect(page.locator('.map-canvas')).toHaveAttribute('data-journey-overview', 'true')
  await page.locator('.journey-node-list button').filter({ hasText: '驻五丈原' }).click()
  await expect(page.locator('.journey-toolbar')).toContainText('记录先后')
  await expect(page.locator('.map-canvas')).toHaveAttribute('data-trail-rendered', 'true')
  await expect(page.locator('.map-canvas')).toHaveAttribute('data-trail-arrows-rendered', 'true')
  await expect(page.locator('.journey-active-card h4')).toHaveText('驻五丈原、病逝军中')
  await expect(page).toHaveURL(/journey=zhugeliang/)
  await page.locator('.person-events a').filter({ hasText: '诸葛亮第一次北伐' }).click()
  await expect(page.locator('.event-detail h2')).toHaveText('诸葛亮第一次北伐')
  await expect(page.locator('.journey-toolbar')).toHaveCount(0)
})

test('finds Su Shi by alias and preserves yearly journeys, same-year order and shared state', async ({
  page,
}) => {
  await page.getByRole('combobox', { name: '搜索历史事件、人物或地名' }).fill('苏东坡')
  await page.getByRole('option', { name: /^苏轼 人物/ }).click()
  await expect(page.locator('.person-detail')).toContainText('眉山')
  await expect(page.locator('.year-title')).toContainText('1037')
  await page.getByRole('button', { name: '在地图上看人物经历' }).click()
  await page.locator('.journey-node-list button').filter({ hasText: '到任湖州' }).click()
  await expect(page.locator('.journey-active-card h4')).toHaveText('到任湖州知州')
  await page.getByRole('button', { name: '下一条人物行迹' }).click()
  await expect(page.locator('.journey-active-card h4')).toHaveText('在湖州任上被捕')
  await page.getByRole('button', { name: '下一条人物行迹' }).click()
  await expect(page.locator('.journey-active-card h4')).toHaveText('乌台诗案中入狱')
  await expect(page.getByLabel('选择行迹年份')).toHaveValue('1079')
  await page.getByRole('slider', { name: '拖动历史时间轴' }).fill('1079')
  await expect(page.locator('.journey-active-card h4')).toHaveText('抵达黄州贬所')
  await expect(page).toHaveURL(/journey=sushi/)
  await page.getByRole('slider', { name: '拖动历史时间轴' }).fill('1082')
  await expect(page.locator('.journey-active-card .journey-gap')).toContainText(
    /距观察年份\s*1\s*年/,
  )
  await page.locator('.journey-node-list button').filter({ hasText: '抵达惠州' }).click()
  await expect(page.getByLabel('选择行迹年份')).toHaveValue('1094')
  await expect(page.locator('.journey-active-card')).toContainText('未到任英州')
  await page.locator('.journey-node-list button').filter({ hasText: '渡海抵达儋州' }).click()
  await expect(page.locator('.journey-active-card')).toContainText('1097')
  await expect(page.locator('.map-canvas')).toHaveAttribute('data-trail-arrows-rendered', 'true')
  await page.getByRole('button', { name: '查看人物行迹全貌' }).click()
  await expect(page.locator('.map-canvas')).toHaveAttribute('data-journey-overview', 'true')
  await expect(page.locator('.journey-active-card')).toHaveCount(0)
  await page.locator('.journey-node-list button').filter({ hasText: '渡海抵达儋州' }).click()
  await expect.poll(async () => new URL(page.url()).hash).toContain('lat=19.75')
  await page.getByLabel('显示后续记录').check()
  await page.reload()
  await expect(page.getByLabel('显示后续记录')).toBeChecked()
  await expect(page.locator('.journey-active-card h4')).toHaveText('渡海抵达儋州')
  await page.getByRole('button', { name: '结束人物轨迹' }).click()
  await expect(page).not.toHaveURL(/journey=/)
})

test('fixes Kangxi’s map period and excludes others’ battlefield and treaty locations', async ({
  page,
}) => {
  await page.getByRole('combobox', { name: '搜索历史事件、人物或地名' }).fill('玄烨')
  await page.getByRole('option', { name: /^康熙帝 人物/ }).click()
  await expect(page.locator('.year-title')).toContainText('1654')
  await page.getByRole('button', { name: '在地图上看人物经历' }).click()
  await page.locator('.journey-node-list button').filter({ hasText: '亲赴多伦' }).click()
  await expect(page.locator('.journey-active-card h4')).toHaveText('亲赴多伦会盟')
  const places = await page.locator('.journey-node-list button').allTextContents()
  expect(places.join(' ')).not.toMatch(/台湾|尼布楚|昭莫多/)
  await expect(page.locator('.map-canvas')).toHaveAttribute('data-trail-arrows-rendered', 'true')
  await page.locator('.person-events a').filter({ hasText: '尼布楚' }).click()
  await expect(page.locator('.event-detail h2')).toContainText('尼布楚')
  await expect(page.locator('.journey-toolbar')).toHaveCount(0)
})

test('browses all people, finds literary aliases and keeps a retired journey unavailable', async ({
  page,
}) => {
  await page.getByRole('button', { name: '人物', exact: true }).click()
  await page.getByRole('combobox', { name: '人物库范围' }).selectOption('all')
  await expect(page.locator('.catalog-count')).toContainText(`${peopleCount} 人`)
  await page.getByRole('textbox', { name: '筛选人物' }).fill('苏东坡')
  await expect(page.locator('.person-list-card')).toHaveCount(1)
  await page.locator('.person-list-card').click()
  await expect(page.locator('.person-hero h2')).toContainText('苏轼')
  await page.getByRole('combobox', { name: '搜索历史事件、人物或地名' }).fill('柳宗元')
  await page.locator('.search-results button').filter({ hasText: '柳宗元' }).first().click()
  await expect(page.locator('.person-detail .detail-lead')).toContainText('永州')
  await expect(page.locator('.person-record-status')).toContainText('本版尚未整理逐年行迹图')
  await expect(page.getByRole('button', { name: '在地图上看人物经历' })).toHaveCount(0)
  await expect(page.locator('.reference-list a').first()).toHaveAttribute('href', /^https:/)
})

test('keeps mobile dynasty navigation in the timeline and leaves the map unobstructed', async ({
  page,
}) => {
  await page.setViewportSize({ width: 469, height: 777 })
  await page.reload()
  await setSheet(page, 'split')
  await expect(page.locator('.period-sidebar')).not.toBeVisible()
  await expandTimeline(page)
  const select = page.getByRole('combobox', { name: '切换历史时期' })
  await expect(select).toBeVisible()
  await expect(page.locator('.map-canvas')).toHaveAttribute('data-rendered', 'true')
  const bounds = await page.evaluate(() => {
    const canvas = document.querySelector('.map-canvas')!.getBoundingClientRect()
    const selector = document.querySelector('.timeline-period-select')!.getBoundingClientRect()
    const title = document.querySelector('.topbar')!.getBoundingClientRect()
    return {
      height: canvas.height,
      readingHeight: document.querySelector('.panel-scroll')!.getBoundingClientRect().height,
      selectorTop: selector.top,
      canvasBottom: canvas.bottom,
      titleBottom: title.bottom,
      canvasTop: canvas.top,
      scroll: document.documentElement.scrollWidth,
      width: window.innerWidth,
    }
  })
  // Split view reserves useful space for both the map and its reading list.
  expect(bounds.height).toBeGreaterThanOrEqual(160)
  // The sheet handle uses some of the old reader height; verify useful content too.
  expect(bounds.readingHeight).toBeGreaterThan(260)
  await expect(page.locator('.event-card h3').first()).toBeInViewport({ ratio: 1 })
  await expect(page.locator('.event-card p').first()).toBeInViewport({ ratio: 1 })
  expect(bounds.selectorTop).toBeGreaterThan(bounds.canvasBottom)
  expect(bounds.titleBottom).toBeLessThanOrEqual(bounds.canvasTop)
  expect(bounds.scroll).toBeLessThanOrEqual(bounds.width)
  await select.selectOption('tang')
  await expect(page.locator('.year-title')).toContainText('750')
  await expect(page.locator('.map-heading')).toContainText('唐')
})

test('fractional playback retains integer dates and skips year zero', async ({ page }) => {
  await page.goto('/#year=-1')
  await page.locator('.year-title').evaluate((element) => {
    const playback = window as typeof window & { atlasPlaybackTitles: string[] }
    playback.atlasPlaybackTitles = [element.textContent ?? '']
    new MutationObserver(() =>
      playback.atlasPlaybackTitles.push(element.textContent ?? ''),
    ).observe(element, { childList: true, characterData: true, subtree: true })
  })
  await page.getByRole('combobox', { name: '播放速度' }).selectOption('0.25')
  await page.getByRole('button', { name: '播放时间', exact: true }).click()
  await page.waitForTimeout(1100)
  await expect(page.locator('.year-title')).toContainText('公元前 1 年')
  await page.getByRole('combobox', { name: '播放速度' }).selectOption('2')
  // At 2× this year lasts less than an assertion's later polling intervals.
  // Observe every displayed label rather than requiring it to still be current.
  await expect
    .poll(() =>
      page.evaluate(() =>
        (window as typeof window & { atlasPlaybackTitles: string[] }).atlasPlaybackTitles.includes(
          '1 年',
        ),
      ),
    )
    .toBe(true)
  await page.getByRole('button', { name: '暂停时间播放' }).click()
  const labels = await page.evaluate(
    () => (window as typeof window & { atlasPlaybackTitles: string[] }).atlasPlaybackTitles,
  )
  expect(
    labels.every((label) => {
      const value = label.match(/^(?:公元前 )?(\d+) 年$/)?.[1]
      return value !== undefined && Number(value) >= 1
    }),
  ).toBe(true)
})

test(
  'animates every same-year journey record, pauses in place and resumes at another speed',
  { tag: '@journey-clock' },
  async ({ page }) => {
    await page.goto('/#year=1057&person=sushi&journey=sushi&point=sushi-exam')
    await expect(page.locator('.journey-active-card h4')).toContainText('同科及第')
    const traveler = page.locator('.journey-traveler')
    await expect(traveler).toBeVisible()
    await expect(page.locator('.map-canvas')).toHaveAttribute('data-trail-rendered', 'true')
    await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now() + 1000)))
    await page.getByRole('button', { name: '播放时间', exact: true }).click()
    await expect(traveler).toHaveAttribute('data-playing', 'true')
    await page.clock.runFor(800)
    await expect
      .poll(async () => Number(await traveler.getAttribute('data-progress')))
      .toBeGreaterThan(0.1)
    await page.getByRole('button', { name: '暂停时间播放' }).click()
    const progress = Number(await traveler.getAttribute('data-progress'))
    const transform = await traveler.getAttribute('style')
    await page.clock.runFor(650)
    expect(Number(await traveler.getAttribute('data-progress'))).toBeCloseTo(progress, 3)
    expect(await traveler.getAttribute('style')).toBe(transform)
    await page.getByRole('combobox', { name: '播放速度' }).selectOption('3')
    await page.getByRole('button', { name: '播放时间', exact: true }).click()
    await page.clock.runFor(1150)
    await expect(page.locator('.journey-active-card h4')).toHaveText('返乡为母守丧')
    await page.getByRole('button', { name: '暂停时间播放' }).click()
    await expect(page.getByLabel('选择行迹年份')).toHaveValue('1057')
    await expect(page).toHaveURL(/point=sushi-mourning/)
  },
)

test(
  'honors reduced motion while preserving journey progress and same-year record order',
  { tag: '@journey-clock' },
  async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/#year=1057&person=sushi&journey=sushi&point=sushi-exam')
    const traveler = page.locator('.journey-traveler')
    await expect(traveler).toBeVisible()
    await expect(page.locator('.map-canvas')).toHaveAttribute('data-trail-rendered', 'true')
    await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now() + 1000)))
    await page.getByRole('button', { name: '播放时间', exact: true }).click()
    await page.clock.runFor(800)
    await expect
      .poll(async () => Number(await traveler.getAttribute('data-progress')))
      .toBeGreaterThan(0.1)
    const position = await traveler.getAttribute('style')
    await page.clock.runFor(350)
    expect(await traveler.getAttribute('style')).toBe(position)
    await page.getByRole('button', { name: '暂停时间播放' }).click()
    expect(await traveler.getAttribute('style')).toBe(position)
    const progress = await traveler.getAttribute('data-progress')
    await page.clock.runFor(250)
    expect(await traveler.getAttribute('data-progress')).toBe(progress)
    expect(
      await page
        .locator('.traveler-body')
        .evaluate((element) => getComputedStyle(element).animationName),
    ).toBe('none')
    await page.getByRole('combobox', { name: '播放速度' }).selectOption('3')
    await page.getByRole('button', { name: '播放时间', exact: true }).click()
    await page.clock.runFor(1150)
    await expect(page.locator('.journey-active-card h4')).toHaveText('返乡为母守丧')
    await page.getByRole('button', { name: '暂停时间播放' }).click()
    await expect(page.getByLabel('选择行迹年份')).toHaveValue('1057')
  },
)

test('replays from the last journey record and exposes expanded founder events with explanations', async ({
  page,
}) => {
  await page.goto('/#year=1101&person=sushi&journey=sushi&point=sushi-death')
  await expect(page.locator('.journey-active-card h4')).toContainText('病逝常州')
  await page.getByRole('button', { name: '播放时间', exact: true }).click()
  await expect(page.locator('.journey-active-card h4')).toContainText('出生于眉山')
  await page.getByRole('button', { name: '暂停时间播放' }).click()
  await page.goto('/#year=960&person=zhaokuangyin')
  expect(await page.locator('.person-events a').count()).toBeGreaterThanOrEqual(10)
  await expect(page.locator('.person-events')).toContainText('宋刑统')
  await expect(page.locator('.person-events')).toContainText('曹彬等执行')
  await page.locator('.person-events a').filter({ hasText: '宋灭南唐' }).click()
  await expect(page.locator('.event-detail .detail-lead')).toContainText('李煜')
  await expect(page.locator('.related-people')).toContainText('部署伐南唐')
})

test('reads and saves dynasty introductions with actual dates and handles approximate early archives', async ({
  page,
}) => {
  await page.getByRole('button', { name: '朝代', exact: true }).click()
  await page.getByRole('combobox', { name: '朝代档案范围' }).selectOption('all')
  await expect(page.locator('.dynasty-list-card')).toHaveCount(108)
  await expect(
    page.locator('.dynasty-list-card').filter({
      has: page.getByText('罗马帝国', { exact: true }),
    }),
  ).toHaveCount(1)
  await page
    .locator('.dynasty-list-card')
    .filter({ has: page.getByText('清朝', { exact: true }) })
    .click()
  await expect(page.locator('.dynasty-detail h2')).toHaveText('清朝')
  await expect(page.locator('.dynasty-facts')).toContainText('1636—1912')
  await expect(page.locator('.year-title')).toContainText('1750')
  await page.getByRole('button', { name: '收藏', exact: true }).click()
  await reloadExploration(page)
  await expect(page.locator('.dynasty-detail h2')).toHaveText('清朝')
  await openHeaderMenu(page)
  await page.getByRole('button', { name: '我的阅读', exact: true }).click()
  await page.locator('.saved-panel .dynasty-list-card').click()
  await page.getByRole('button', { name: '查看建立年份的地图', exact: true }).click()
  await expect(page.locator('.year-title')).toContainText('1636')
  await page.getByRole('combobox', { name: '搜索历史事件、人物或地名' }).fill('殷商')
  await page.locator('.search-results button').filter({ hasText: '晚期以殷' }).click()
  await expect(page.locator('.dynasty-detail h2')).toHaveText('商')
  await expect(page.locator('.dynasty-detail')).toContainText('年代')
  await page.getByRole('button', { name: '查看约定起始年代', exact: true }).click()
  await expect(page.locator('.year-title')).toContainText('1600')
  await expect(page.locator('.early-map-note')).toBeVisible()
})

test('keeps the current journey location and record title visible on mobile while dragging years', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByRole('combobox', { name: '搜索历史事件、人物或地名' }).fill('苏轼')
  await page.locator('.search-results button').filter({ hasText: '北宋文学家、书画家' }).click()
  await page.getByRole('button', { name: '在地图上看人物经历' }).click()
  await page.locator('.journey-node-list button').first().click()
  await expandTimeline(page)
  const slider = page.getByRole('slider', { name: '拖动历史时间轴' })
  await expect(page.locator('.journey-marker.selected[data-visible="true"]')).toBeVisible()
  await slider.fill('1096') // Range values are ordinal years: 1096 selects 1097 CE.
  await expect(page.locator('.journey-active-card h4')).toHaveText('渡海抵达儋州')
  await expect(page.locator('.map-canvas')).toHaveAttribute('data-trail-arrows-rendered', 'true')
  await expect.poll(async () => new URL(page.url()).hash).toContain('lat=19.75')
  await expect(page.locator('.journey-marker.selected[data-visible="true"]')).toBeVisible()
  const geometry = await page.evaluate(() => {
    const map = document.querySelector('.map-canvas')!.getBoundingClientRect()
    const toolbar = document.querySelector('.journey-toolbar')!.getBoundingClientRect()
    const title = document.querySelector('.journey-active-card h4')!.getBoundingClientRect()
    const panel = document.querySelector('.panel-scroll')!.getBoundingClientRect()
    const marker = document
      .querySelector('.journey-marker.selected[data-visible="true"]')!
      .getBoundingClientRect()
    return {
      titleBottom: title.bottom,
      panelBottom: panel.bottom,
      toolbarBottom: toolbar.bottom,
      mapTop: map.top,
      markerTop: marker.top,
      markerBottom: marker.bottom,
      mapBottom: map.bottom,
      scrollWidth: document.documentElement.scrollWidth,
      width: window.innerWidth,
    }
  })
  expect(geometry.titleBottom).toBeLessThan(geometry.panelBottom)
  expect(geometry.toolbarBottom).toBeLessThanOrEqual(geometry.mapTop)
  expect(geometry.markerTop).toBeGreaterThanOrEqual(geometry.mapTop)
  expect(geometry.markerBottom).toBeLessThanOrEqual(geometry.mapBottom)
  expect(geometry.scrollWidth).toBeLessThanOrEqual(geometry.width)
})

test('keeps mobile labels separate, expands nearby map events, and shows the first title', async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 469, height: 777 })
  await page.goto('/#year=230&scope=nearby&lng=109.5&lat=34.5&zoom=2.65')
  await setSheet(page, 'split')
  await expect(page.locator('.map-canvas')).toHaveAttribute('data-rendered', 'true')
  await expect(page.locator('.event-marker[data-visible="true"]')).toHaveCount(2)
  const readGeometry = () =>
    page.evaluate(() => {
      const header = document.querySelector('.topbar')!.getBoundingClientRect()
      const canvas = document.querySelector('.map-canvas')!.getBoundingClientRect()
      const title = document.querySelector('.event-card h3')!.getBoundingClientRect()
      const panel = document.querySelector('.panel-scroll')!.getBoundingClientRect()
      const rects = [...document.querySelectorAll('.maplibregl-marker[data-visible="true"]')].map(
        (el) => el.getBoundingClientRect(),
      )
      const overlaps: number[] = []
      for (let i = 0; i < rects.length; i++)
        for (let j = 0; j < i; j++) {
          const a = rects[i],
            b = rects[j]
          if (a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top)
            overlaps.push(i)
        }
      return {
        headerBottom: header.bottom,
        canvasTop: canvas.top,
        titleBottom: title.bottom,
        panelBottom: panel.bottom,
        overlaps,
      }
    })
  const geometry = await readGeometry()
  expect(geometry.headerBottom).toBeLessThanOrEqual(geometry.canvasTop)
  expect(geometry.titleBottom).toBeLessThan(geometry.panelBottom)
  // Caption collision layout follows MapLibre rendering on an animation frame.
  await expect.poll(async () => (await readGeometry()).overlaps).toEqual([])
  // At the wider zoom Chengdu is part of the Qinling cluster. Zoom in and
  // locate the three events by ID, since Luoyang also has three events.
  await page.goto('/#year=230&scope=nearby&lng=107.5&lat=34&zoom=3.5')
  await setSheet(page, 'split')
  const group = page.locator('.event-marker[data-event-ids~="wuzhang"]')
  await expect(group).toHaveAttribute('data-visible', 'true')
  await expect(group).toHaveAccessibleName('展开 3 个地点事件')
  await group.click()
  const popup = page.getByRole('dialog', { name: '此处的历史事件' })
  await expect(popup).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(popup).toHaveCount(0)
  await expect(group).toBeFocused()
  await group.press('Enter')
  await expect(popup).toBeVisible()
  await expect(popup.locator('.map-event-choice')).toHaveCount(3)
  await page.locator('.map-event-choice').filter({ hasText: '诸葛亮卒于五丈原' }).click()
  await expect(page.locator('.event-detail h2')).toHaveText('诸葛亮卒于五丈原')
  await expect(page.locator('.year-title')).toContainText('234')
  await page.screenshot({ path: info.outputPath('mobile-optimized.png'), fullPage: true })
})
