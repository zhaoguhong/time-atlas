import { expandTimeline } from './timeline-helpers'
import { journeys } from '../src/data/journeys'
import { setSheet } from './mobile-sheet-helpers'
import { test, expect } from '@playwright/test'
import { openTopics, recordPath, reloadExploration } from './reading-url-helpers'
import { JOURNEY_LEG_DURATION_MS, TOPIC_CHAPTER_DURATION_MS } from '../src/lib/playback'
import { readFileSync } from 'node:fs'
const coverage = JSON.parse(readFileSync('public/data/coverage.json', 'utf8'))
const peopleCount = coverage.people.total

const searchName = '搜索历史事件、人物或地名'
test.beforeEach(async ({ page }, info) => {
  if (info.tags.includes('@topic-clock') || info.tags.includes('@journey-clock'))
    await page.clock.install()
  await page.goto('/#year=230')
  await expect(page.locator('.map-canvas')).toHaveAttribute('data-rendered', 'true')
})

for (const [width, height] of [
  [360, 640],
  [375, 667],
  [390, 844],
  [844, 390],
  [768, 1024],
  [1280, 720],
  [1440, 900],
]) {
  test(`keeps the clock and controls within ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    // Wait for the responsive default before toggling. The media query
    // dispatches after resize and can otherwise collapse an expanded clock.
    const compact = width <= 700 || (width <= 1000 && height <= 540)
    await expect(page.locator('.timeline-disclosure')).toHaveAttribute(
      'aria-expanded',
      String(!compact),
    )
    await expandTimeline(page)
    await expect(page.locator('.timeline')).toBeInViewport({ ratio: 1 })
    await expect(page.getByRole('button', { name: '播放时间', exact: true })).toBeInViewport({
      ratio: 1,
    })
    const periods =
      width > 1000
        ? page.getByRole('navigation', { name: '历史时期导航' })
        : page.getByRole('combobox', { name: '切换历史时期' })
    await expect(periods).toBeInViewport({ ratio: 1 })
    const dimensions = await page.evaluate(() => ({
      w: document.documentElement.scrollWidth,
      h: document.documentElement.scrollHeight,
      vw: innerWidth,
      vh: innerHeight,
    }))
    expect(dimensions.w).toBeLessThanOrEqual(dimensions.vw)
    expect(dimensions.h).toBeLessThanOrEqual(dimensions.vh)
    if (compact) {
      await setSheet(page, 'reading')
      await expect(page.locator('.map-shell')).toBeHidden()
      await expect(page.locator('.story-panel')).toBeInViewport({ ratio: 1 })
      await setSheet(page, 'map')
      await expect(page.locator('.panel-scroll')).toBeHidden()
      await expect(page.locator('.map-shell')).toBeInViewport({ ratio: 1 })
      await expect(page.locator('.map-canvas')).toHaveAttribute('data-rendered', 'true')
      await setSheet(page, 'split')
      await expect(page.locator('.story-panel')).toBeVisible()
    }
  })
}

test('searches all results, prioritizes an exact alias, and supports keyboard selection', async ({
  page,
}) => {
  const search = page.getByRole('combobox', { name: searchName })
  await search.fill('康熙')
  await expect(page.locator('.search-results').getByRole('option').first()).toContainText('康熙帝')
  await search.press('ArrowDown')
  await expect(page.locator('.search-results').getByRole('option').first()).toHaveAttribute(
    'aria-selected',
    'true',
  )
  await search.press('Enter')
  await expect(page.locator('.person-hero h2')).toContainText('康熙帝')
  await expect(page.locator('.search-results')).toBeHidden()
  await search.fill('李')
  const total = Number(
    (await page.locator('.search-results > .eyebrow').innerText()).match(/\d+/)![0],
  )
  expect(total).toBeGreaterThan(12)
  await expect(page.locator('.search-results').getByRole('option')).toHaveCount(12)
  await page.getByRole('button', { name: /继续显示/ }).click()
  await expect(page.locator('.search-results').getByRole('option')).toHaveCount(Math.min(36, total))
  await page.getByRole('button', { name: '清空搜索', exact: true }).click()
  await expect(search).toHaveValue('')
  await expect(page.locator('.search-results')).toBeHidden()
})

test('restores shared topic chapters and clears them on a new hash', async ({ page }) => {
  await page.goto('/#tour=opium-wars&step=1')
  await expect(page).toHaveURL(recordPath('events', 'opium-war'))
  await reloadExploration(page)
  await expect(page.locator('.topic-chapter-context')).toContainText('第 2 / 31 章')
  await expect(page.locator('.event-detail h2')).toHaveText('第一次鸦片战争开始')
  await expect(page.locator('.topic-marker.selected[data-visible="true"]')).toBeVisible()
  await page.getByRole('button', { name: '专题导读与目录', exact: true }).click()
  await page.reload()
  await expect(page.locator('.topic-introduction h1')).toHaveText(
    '从五口通商到甲午海战：晚清如何学着建海军',
  )
  await page.goto('/#year=750')
  await expect(page.locator('.tour-banner')).toBeHidden()
  await expect(page.locator('.topic-introduction')).toBeHidden()
  await expect(page.locator('.year-title')).toContainText('750')
})

test('makes verified journeys discoverable and describes an empty filter honestly', async ({
  page,
}) => {
  await page.locator('.panel-tabs').getByRole('button', { name: '人物', exact: true }).click()
  await page.getByRole('button', { name: '可播放行迹', exact: true }).click()
  await expect(page.locator('.person-list-card')).toHaveCount(journeys.length)
  for (const record of coverage.journeys.records)
    await expect(page.locator('.person-list-card').filter({ hasText: record.person })).toHaveCount(
      1,
    )
  await page.getByRole('textbox', { name: '筛选人物', exact: true }).fill('未收录测试')
  await expect(page.locator('.empty-state')).toContainText('当前筛选下没有匹配的人物')
  await page.getByRole('button', { name: '查看全部人物', exact: true }).click()
  await expect(page.locator('.catalog-count')).toContainText(String(peopleCount))
})

test('mobile layers reveal all polities, close on Escape, and restore map after reading', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 667 })
  await expect(page.locator('.timeline-disclosure')).toHaveAttribute('aria-expanded', 'false')
  await expandTimeline(page)
  await page.getByRole('combobox', { name: '切换历史时期' }).selectOption('qing')
  await page.getByRole('button', { name: '地图图层', exact: true }).click()
  await expect(page.locator('.layers-popover')).toBeInViewport({ ratio: 1 })
  expect(await page.locator('.layer-polities button').count()).toBeGreaterThan(4)
  await page.keyboard.press('Escape')
  await expect(page.locator('.layers-popover')).toBeHidden()
  await setSheet(page, 'reading')
  await expect(page.locator('.dynasty-detail h2')).toBeInViewport()
  await setSheet(page, 'map')
  await expect(page.locator('.map-canvas')).toHaveAttribute('data-rendered', 'true')
})

test(
  'small phone journey labels and clock remain visible during playback',
  { tag: '@journey-clock' },
  async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 })
    const search = page.getByRole('combobox', { name: searchName })
    await search.fill('苏轼')
    await search.press('Enter')
    await page.getByRole('button', { name: /在地图上看人物经历/ }).click()
    await page.locator('.journey-node-list button').first().click()
    await expect(page.locator('.journey-marker.selected[data-visible="true"]')).toBeVisible()
    await setSheet(page, 'map')
    await expandTimeline(page)
    await page.getByRole('combobox', { name: '播放速度' }).selectOption('3')
    const year = page.getByLabel('选择行迹年份')
    await expect(year).toHaveValue('1037')
    await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now() + 1000)))
    await page.getByRole('button', { name: '播放时间', exact: true }).click()
    await expect(page.locator('.journey-traveler')).toHaveAttribute('data-playing', 'true')
    await page.clock.runFor(Math.ceil(JOURNEY_LEG_DURATION_MS / 3) + 50)
    await expect(year).toHaveValue('1055')
    await expect(year).toBeInViewport({ ratio: 1 })
    await page.getByRole('button', { name: '暂停时间播放', exact: true }).click()
    await expect(page.locator('.timeline')).toBeInViewport({ ratio: 1 })
    await search.fill('苏轼')
    await search.press('Enter')
    await expect(page.locator('.person-biography p')).toHaveCount(3)
    await expect(page.locator('.journey-toolbar')).toBeHidden()
  },
)

test(
  'plays topic chapters without losing the topic and stops at its final chapter',
  { tag: '@topic-clock' },
  async ({ page }) => {
    await openTopics(page, 'opium-wars')
    await page.getByRole('button', { name: '查看专题地点', exact: true }).click()
    await expect(page.locator('.map-canvas')).toHaveAttribute('data-rendered', 'true')
    await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now() + 1000)))
    await page.getByRole('combobox', { name: '播放速度', exact: true }).selectOption('20')
    await page.getByRole('button', { name: '播放专题', exact: true }).click()
    const duration = TOPIC_CHAPTER_DURATION_MS / 20
    const context = page.locator('.topic-chapter-context')
    await expect(context).toContainText('第 1 / 31 章')
    await page.clock.runFor(duration + 50)
    await expect(context).toContainText('第 2 / 31 章')
    await page.getByRole('button', { name: '暂停专题播放', exact: true }).click()
    await expect(page.locator('.tour-banner')).toBeVisible()
    await page.clock.runFor(duration * 2)
    await expect(context).toContainText('第 2 / 31 章')
    await expect(page).toHaveURL(recordPath('events', 'opium-war'))
    await page.getByRole('button', { name: '播放专题', exact: true }).click()
    for (let chapter = 3; chapter <= 31; chapter++) {
      await page.clock.fastForward(duration)
      await expect(context).toContainText(`第 ${chapter} / 31 章`)
    }
    await page.clock.runFor(duration * 2)
    await expect(page.getByRole('button', { name: '播放专题', exact: true })).toBeVisible()
    await expect(page.locator('.year-title')).toContainText('1912')
    await expect(page).toHaveURL(recordPath('events', 'abdication'))
  },
)

test('retains the current topic label after resizing to a small phone', async ({ page }) => {
  await openTopics(page, 'opium-wars')
  await page.locator('.topic-events-summary').click()
  await page.locator('.topic-chapter-list li').nth(6).getByRole('button').click()
  await page.getByRole('button', { name: '在地图中查看', exact: true }).click()
  await expect(page.locator('.topic-marker.selected[data-visible="true"]')).toBeVisible()
  await page.setViewportSize({ width: 375, height: 667 })
  await expect(page.locator('.topic-marker.selected[data-visible="true"]')).toBeVisible()
  // ResizeObserver and MapLibre arrange captions on the next animation frame.
  await expect
    .poll(() =>
      page.evaluate(() => {
        const a = document.querySelector('.topic-marker.selected')!.getBoundingClientRect()
        const b = document.querySelector('.tour-banner')!.getBoundingClientRect()
        return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top
      }),
    )
    .toBe(false)
})

test('mobile event filters change the map data and keep an event title in the first screen', async ({
  page,
}) => {
  await page.setViewportSize({ width: 469, height: 777 })
  await setSheet(page, 'split')
  await page.getByRole('combobox', { name: '筛选事件时间范围' }).selectOption('period')
  await page.getByRole('combobox', { name: '筛选事件类别' }).selectOption('战争')
  await expect(page.locator('.event-card .category-badge').first()).toHaveText('战争')
  await expect(page.locator('.event-card h3').first()).toBeInViewport({ ratio: 1 })
})
