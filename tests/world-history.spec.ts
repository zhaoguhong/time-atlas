import { choosePeriod, expandTimeline } from './timeline-helpers'
import { openHeaderMenu, pillarSideButton } from './refinement-helpers'
import { expect, test, type Page } from '@playwright/test'
import { eventNarratives } from '../src/data/event-narratives'
import { setSheet } from './mobile-sheet-helpers'
import {
  expectExploration,
  explorationParams,
  recordPath,
  reloadExploration,
} from './reading-url-helpers'

test.use({ hasTouch: true })

const errors = new WeakMap<Page, string[]>()
test.beforeEach(async ({ page }) => {
  const messages: string[] = []
  errors.set(page, messages)
  page.on('pageerror', (error) => messages.push(error.message))
})
test.afterEach(async ({ page }) => {
  expect(errors.get(page) ?? [], 'uncaught application errors').toEqual([])
})

async function mapReady(page: Page, year?: number) {
  const canvas = page.locator('.map-canvas')
  await expect(canvas).toBeVisible()
  if (year !== undefined) await expect(canvas).toHaveAttribute('data-map-year', String(year))
  await expect(canvas).toHaveAttribute('data-rendered', 'true')
}

async function sheet(page: Page, view: 'map' | 'split' | 'reading') {
  if (page.viewportSize()!.width <= 1000) await setSheet(page, view)
}

async function switchMode(page: Page, mode: '地图' | '时空柱') {
  await page
    .getByRole('group', { name: '探索模式', exact: true })
    .getByRole('button', { name: mode, exact: true })
    .click()
  if (mode === '地图') await mapReady(page)
  else await expect(page.locator('.pillar-stage')).toBeVisible()
}

async function search(page: Page, title: string) {
  await page.getByRole('combobox', { name: '搜索历史事件、人物或地名', exact: true }).fill(title)
  await page
    .getByRole('option')
    .filter({ has: page.getByText(title, { exact: true }) })
    .first()
    .click()
}

async function noPageOverflow(page: Page) {
  const overflow = await page.evaluate(() => ({
    horizontal: document.documentElement.scrollWidth > innerWidth,
    vertical: document.documentElement.scrollHeight > innerHeight,
  }))
  expect(overflow).toEqual({ horizontal: false, vertical: false })
}

async function pillarSettings(page: Page) {
  await page.getByRole('button', { name: '时空柱筛选与设置', exact: true }).click()
  await expect(page.locator('.pillar-dialog')).toBeVisible()
}

async function closePillarSettings(page: Page) {
  await page.getByRole('button', { name: '关闭时空柱面板', exact: true }).click()
  await expect(page.locator('.pillar-dialog')).not.toBeVisible()
}

async function rememberMapPeriod(page: Page) {
  // Map coverage is checked over a whole period; pillar scope no longer
  // changes the map's independent saved time scope.
  await page.addInitScript(() => {
    localStorage.setItem(
      'time-atlas:scope-by-mode:v1',
      JSON.stringify({ map: 'period', pillar: 'period' }),
    )
  })
}

async function globalMapEvents(page: Page) {
  // Markers outside the current camera remain in the map's event universe.
  // Check their records instead of requiring distant continents to fit together.
  await expect(page.locator('.event-marker[data-event-ids~="world-suez-canal"]')).toHaveCount(1)
  await expect(page.locator('.event-marker[data-event-ids~="taiping"]')).toHaveCount(1)
}

async function singleWorldLabels(page: Page) {
  await expect(page.locator('.map-canvas')).toHaveAttribute('data-longitude-wrapped', 'false')
  await mapReady(page)
  await expect
    .poll(async () =>
      page.evaluate(
        ({ lng, zoom }) => {
          if (lng === undefined || zoom === undefined) return ['camera not committed']
          const map = document.querySelector('.map-canvas')!.getBoundingClientRect()
          const world = 512 * 2 ** Number(zoom)
          const left = map.width / 2 - ((Number(lng) + 180) / 360) * world
          const right = left + world
          const labels = [
            ...document.querySelectorAll<HTMLElement>(
              '.polity-label[data-visible="true"],.polity-label[aria-label="查看美国疆域资料"]',
            ),
          ]
          const problems: string[] = []
          if (!labels.some((label) => label.getAttribute('aria-label') === '查看美国疆域资料'))
            problems.push('missing USA map label')
          for (const label of labels) {
            const box = label.getBoundingClientRect()
            // Labels may move by up to 90 px to avoid controls. Check their
            // geographic anchor, removing that deliberate CSS-only displacement.
            const offset = Number.parseFloat(getComputedStyle(label).translate) || 0
            const anchor = box.left + box.width / 2 - offset - map.left
            // The camera URL rounds zoom to 2 decimals, and fitBounds may use
            // asymmetric side padding. Neither can explain a full world-copy drift.
            if (anchor < left - 16 || anchor > right + 16)
              problems.push(`${label.textContent}: ${anchor} outside ${left}—${right}`)
          }
          return problems
        },
        await explorationParams(page),
      ),
    )
    .toEqual([])
}

for (const [width, height] of [
  [1440, 900],
  [390, 844],
  [844, 390],
]) {
  test(`pillar preferences stay independent from the global map at ${width}x${height}`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width, height })
    await rememberMapPeriod(page)
    await page.goto('/#visual=pillar&year=1869&span=150&scope=period')
    await expect(page.locator('.pillar-stage')).toBeVisible()
    await pillarSettings(page)
    await pillarSideButton(page, 'world').click()
    await page.getByLabel('世界历史地区', { exact: true }).selectOption('africa')
    await closePillarSettings(page)
    await expect(page.locator('.time-pillar')).toHaveAttribute('data-side', 'world')
    await expect(page.locator('.pillar-card.china')).toHaveCount(0)
    await expect(page.locator('.pillar-card.world').first()).toBeVisible()
    await switchMode(page, '地图')
    await sheet(page, 'map')
    if (width >= 844) await singleWorldLabels(page)
    await mapReady(page, 1869)
    await page.getByRole('button', { name: '地图图层', exact: true }).click()
    await expect(page.getByLabel('地图历史范围', { exact: true })).toHaveCount(0)
    await expect(page.getByLabel('地图世界地区', { exact: true })).toHaveCount(0)
    await expect(page.locator('.layers-popover select')).toHaveCount(0)
    const popover = (await page.locator('.layers-popover').boundingBox())!
    expect(popover.x).toBeGreaterThanOrEqual(-1)
    expect(popover.y).toBeGreaterThanOrEqual(-1)
    expect(popover.x + popover.width).toBeLessThanOrEqual(width + 1)
    expect(popover.y + popover.height).toBeLessThanOrEqual(height + 1)
    await page.screenshot({ path: info.outputPath(`global-map-controls-${width}.png`) })
    await page.getByRole('button', { name: '地图图层', exact: true }).click()
    await mapReady(page, 1869)
    await expect(page).toHaveURL(/side=world/)
    await expect(page).toHaveURL(/region=africa/)
    await globalMapEvents(page)

    await search(page, '苏伊士运河通航')
    await mapReady(page, 1869)
    await sheet(page, 'reading')
    await expect(page.locator('.event-detail h2')).toHaveText('苏伊士运河通航')
    await expect(page.locator('.event-detail .detail-kicker')).toContainText('1869')
    await expect(page.locator('.event-detail .reference-list a').first()).toHaveAttribute(
      'href',
      /suezcanal\.gov\.eg/,
    )
    await sheet(page, 'split')
    await mapReady(page, 1869)
    await expect(page.locator('.event-marker[data-event-ids~="world-suez-canal"]')).toBeVisible()
    await page.screenshot({ path: info.outputPath(`world-event-map-${width}.png`) })

    await switchMode(page, '时空柱')
    await expect(page.locator('.time-pillar')).toHaveAttribute('data-side', 'world')
    await expect(page.locator('.pillar-card.china')).toHaveCount(0)
    await expect(page.locator('.pillar-card[data-event-id="world-suez-canal"]')).toBeVisible()
    await expect(page).toHaveURL(recordPath('events', 'world-suez-canal'))
    await expectExploration(page, { region: 'africa' })
    await page.screenshot({ path: info.outputPath(`world-event-pillar-${width}.png`) })
    await reloadExploration(page)
    await expect(page.locator('.time-pillar')).toHaveAttribute('data-side', 'world')
    await expect(page.locator('.event-detail h2')).toHaveText('苏伊士运河通航')
    await switchMode(page, '地图')
    await mapReady(page, 1869)
    await expect(page).toHaveURL(recordPath('events', 'world-suez-canal'))
    await expectExploration(page, { side: 'world', region: 'africa' })
    await reloadExploration(page)
    await mapReady(page, 1869)
    await globalMapEvents(page)
    await switchMode(page, '时空柱')
    await pillarSettings(page)
    await expect(pillarSideButton(page, 'world')).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByLabel('世界历史地区', { exact: true })).toHaveValue('africa')
    await closePillarSettings(page)
    await page.goBack()
    await mapReady(page, 1869)
    await globalMapEvents(page)
    await expect(page.locator('.event-detail h2')).toHaveText('苏伊士运河通航')
    await page.goForward()
    await expect(page.locator('.time-pillar')).toHaveAttribute('data-side', 'world')
    await pillarSettings(page)
    await expect(page.getByLabel('世界历史地区', { exact: true })).toHaveValue('africa')
    await closePillarSettings(page)
    await noPageOverflow(page)
  })

  test(`legacy pillar filters do not restrict map chronology through 1950 at ${width}x${height}`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width, height })
    await page.goto('/#year=1869&side=world&region=europe&scope=period')
    await mapReady(page, 1869)
    await sheet(page, 'map')
    await globalMapEvents(page)
    await expandTimeline(page)
    await expect(page.locator('.timeline-period-select option[value^="world-"]')).toHaveCount(0)
    await choosePeriod(page, 'han', '汉')
    await mapReady(page, -100)
    await expect(page).toHaveURL(/year=-100/)
    await expect(page).toHaveURL(/side=world/)
    await expect(page).toHaveURL(/region=europe/)
    await expect(page).not.toHaveURL(/visual=pillar/)
    await page.screenshot({ path: info.outputPath(`global-map-han-${width}.png`) })
    await choosePeriod(page, 'qing', '清')
    await mapReady(page, 1750)
    await page.locator('.year-title').click()
    const yearInput = page.getByRole('spinbutton', { name: '输入历史年份', exact: true })
    await yearInput.fill('1950')
    await yearInput.press('Enter')
    await mapReady(page, 1950)
    await expect(page.getByRole('button', { name: '下一个历史事件', exact: true })).toBeDisabled()
    const displayedYears = await page
      .locator('.event-marker[data-event-years]')
      .evaluateAll((markers) =>
        markers.flatMap((marker) =>
          marker.getAttribute('data-event-years')!.split(',').map(Number),
        ),
      )
    expect(displayedYears.every((year) => year <= 1950)).toBe(true)
    await noPageOverflow(page)
    await page.screenshot({ path: info.outputPath(`world-map-1950-${width}.png`) })
  })
}

for (const width of [1440, 390]) {
  test(`a Chinese-only pillar does not hide world map events at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 })
    await rememberMapPeriod(page)
    await page.goto('/#visual=pillar&year=1869&span=150&side=china&scope=period')
    await expect(page.locator('.time-pillar')).toHaveAttribute('data-side', 'china')
    await expect(page.locator('.pillar-card.world')).toHaveCount(0)
    await switchMode(page, '地图')
    await globalMapEvents(page)
    await page.reload()
    await mapReady(page, 1869)
    await globalMapEvents(page)
    await switchMode(page, '时空柱')
    await expect(page.locator('.time-pillar')).toHaveAttribute('data-side', 'china')
    await expect(page.locator('.pillar-card.world')).toHaveCount(0)
  })
}

test('a Chinese map label opens the sourced Roman world-polity profile without mixing geometry dates', async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/#year=200&events=0&lng=13&lat=40&zoom=2.2')
  await mapReady(page, 200)
  await page.getByRole('button', { name: '查看罗马帝国疆域资料', exact: true }).click()
  await expect(page.locator('.polity-detail h2')).toHaveText('罗马帝国')
  await expect(page.locator('.polity-detail .dynasty-introduction')).toContainText('奥古斯都')
  await expect(page.locator('.polity-detail .dynasty-facts')).toContainText('前27')
  await expect(page.locator('.polity-detail .polity-facts')).toContainText('来源中的适用区间')
  await expect(page.locator('.polity-detail .evidence-note')).toContainText(
    '不等于政权实际存续时间',
  )
  const sources = page.locator('.polity-detail .reference-list a')
  expect(await sources.count()).toBeGreaterThanOrEqual(2)
  await expect(sources.filter({ hasText: 'Cliopatria' })).toHaveCount(1)
  await expect(sources.filter({ hasText: 'OpenStax' }).first()).toHaveAttribute(
    'href',
    /openstax\.org/,
  )
  await page.screenshot({ path: info.outputPath('roman-map-reading.png') })
  await page.getByRole('link', { name: '阅读完整政权档案' }).click()
  await expect(page.locator('.dynasty-detail h2')).toHaveText('罗马帝国')
  await expect(page.locator('.dynasty-detail > .eyebrow')).toHaveText('世界政权档案')
  await expect(page.locator('.dynasty-detail .reference-list a').first()).toHaveAttribute(
    'href',
    /openstax\.org/,
  )
  await expect(page).toHaveURL(/\/polities\/roman-empire\/$/)
  await reloadExploration(page)
  await expect(page.locator('.dynasty-detail h2')).toHaveText('罗马帝国')
})

for (const [width, height] of [
  [1440, 900],
  [390, 844],
  [844, 390],
]) {
  test(`Chinese territory names keep their original layer and source on a ${width}px map`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width, height })
    await page.goto('/#year=1060&events=0&cities=0&lng=88.77&lat=41.81&zoom=4')
    await mapReady(page, 1060)
    await sheet(page, 'map')
    const layers = page.getByRole('button', { name: '地图图层', exact: true })
    await layers.click()
    const layer = page
      .locator('.layer-polities')
      .getByRole('button', { name: '高昌回鹘', exact: true })
    await expect(layer).toHaveAttribute('aria-pressed', 'true')
    await layer.click()
    await expect(layer).toHaveAttribute('aria-pressed', 'false')
    await expect
      .poll(() => new URLSearchParams(new URL(page.url()).hash.slice(1)).getAll('hide'))
      .toContain('Qocho Kingdom')
    await layer.click()
    await layers.click()
    const label = page.getByRole('button', { name: '查看高昌回鹘疆域资料', exact: true })
    await expect(label).toBeInViewport()
    await page.screenshot({ path: info.outputPath('qocho-map.png') })
    if (width <= 1000) await label.tap()
    else {
      await label.focus()
      await page.keyboard.press('Enter')
    }
    await sheet(page, 'reading')
    const detail = page.locator('.polity-detail')
    await expect(detail.locator('h2')).toHaveText('高昌回鹘')
    await expect(detail.locator('.polity-english')).toHaveText('Qocho Kingdom')
    await expect(detail.getByRole('link', { name: /地图名称与考证/ })).toHaveAttribute(
      'href',
      /isrs\.nwu\.edu\.cn/,
    )
  })
}

test('an approximate Central Asian event retains date, location caveats and references across both modes', async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/#year=101&side=world&region=central-asia&visual=pillar&span=350')
  await expect(page.locator('.pillar-stage')).toBeVisible()
  await sheet(page, 'reading')
  await page
    .getByRole('complementary', { name: '历史内容' })
    .getByRole('link', { name: /贵霜连接中亚与北印度/ })
    .click()
  const detail = page.locator('.event-detail')
  await expect(detail.locator('h2')).toHaveText('贵霜连接中亚与北印度')
  await expect(detail.locator('.detail-kicker')).toContainText('约2世纪')
  await expect(detail.locator('.detail-location')).toContainText('巴克特里亚与犍陀罗')
  await expect(detail.locator('.evidence-note')).toContainText('具体纪年仍有争论')
  await expect(detail.locator('.evidence-note')).toContainText('非某次统一仪式地点或帝国边界')
  await expect(detail.locator('.reference-list a').first()).toHaveAttribute('href', /openstax\.org/)
  await page.screenshot({ path: info.outputPath('approximate-world-pillar-reading.png') })
  await detail.getByRole('button', { name: '在地图中查看', exact: true }).click()
  await mapReady(page, 101)
  await sheet(page, 'reading')
  await expect(detail.locator('.detail-kicker')).toContainText('约2世纪')
  await expect(detail.locator('.evidence-note')).toContainText('具体纪年仍有争论')
  await expect(page).toHaveURL(/\/events\/world-kushan-networks\/$/)
  await page.screenshot({ path: info.outputPath('approximate-world-map-reading.png') })
  await detail.getByRole('button', { name: '在时空柱中对照', exact: true }).click()
  await sheet(page, 'split')
  await expect(page.locator('.time-pillar')).toHaveAttribute('data-side', 'world')
  await pillarSettings(page)
  await expect(page.getByLabel('世界历史地区', { exact: true })).toHaveValue('central-asia')
})

for (const [width, height] of [
  [1440, 900],
  [390, 844],
  [844, 390],
]) {
  test(`keeps the Oxford date qualifier on its map marker at ${width}x${height}`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width, height })
    await page.goto('/events/depth-oxford-teaching/')
    await page.getByRole('button', { name: '在地图中查看', exact: true }).click()
    await mapReady(page, 1096)
    await sheet(page, 'split')
    const marker = page.locator('.event-marker[data-active-event="depth-oxford-teaching"]')
    await expect(marker).toHaveAttribute('data-visible', 'true')
    await expect(marker.locator('small')).toContainText('至迟1096年')
    await expect(marker.locator('small')).toBeInViewport({ ratio: 1 })
    await noPageOverflow(page)
    await page.screenshot({ path: info.outputPath('oxford-map-date.png') })
  })
}

test('map searches read both histories without changing remembered pillar filters', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/#year=1869&side=world&region=africa')
  await mapReady(page, 1869)
  await search(page, '秦统一六国')
  await expect(page.locator('.event-detail h2')).toHaveText('秦统一六国')
  await mapReady(page, -221)
  await expect(page).toHaveURL(recordPath('events', 'qin-unifies'))
  await expectExploration(page, { side: 'world', region: 'africa' })
  await expect(page.locator('.event-marker[data-event-ids~="qin-unifies"]')).toHaveCount(1)
  await search(page, '秦朝')
  await expect(page.locator('.dynasty-detail h2')).toHaveText('秦朝')
  await expect(page.locator('.dynasty-detail > .eyebrow')).toHaveText('朝代与政权档案')
  await expect(page).toHaveURL(recordPath('dynasties', 'qin'))
  await expectExploration(page, { side: 'world', region: 'africa' })
  await search(page, '罗马帝国')
  await expect(page.locator('.dynasty-detail h2')).toHaveText('罗马帝国')
  await expect(page).toHaveURL(recordPath('polities', 'world-roman-empire'))
  await expectExploration(page, { side: 'world', region: 'africa' })
  await switchMode(page, '时空柱')
  await expect(page.locator('.time-pillar')).toHaveAttribute('data-side', 'world')
  await pillarSettings(page)
  await expect(page.getByLabel('世界历史地区', { exact: true })).toHaveValue('africa')
  await closePillarSettings(page)
})

test('world archives persist in bookmarks and recent reading with their own start-date action', async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/#dynasty=world-roman-empire&year=200&lng=13&lat=40&zoom=2.2')
  await expect(page.locator('.dynasty-detail h2')).toHaveText('罗马帝国')
  // Exercise persistence from a loaded map. Reloading during WebKit's pending
  // module import reports the old document's cancelled dependency as a pageerror.
  await mapReady(page, 200)
  await page.getByRole('button', { name: '收藏', exact: true }).click()
  await reloadExploration(page)
  await expect(page.locator('.dynasty-detail h2')).toHaveText('罗马帝国')
  await openHeaderMenu(page)
  await page.getByRole('button', { name: '我的阅读', exact: true }).click()
  await expect(
    page.locator('.resume-reading').getByRole('button', { name: '罗马帝国', exact: true }),
  ).toBeVisible()
  await expect(page.locator('.saved-panel .dynasty-list-card')).toHaveCount(1)
  await page.screenshot({ path: info.outputPath('world-archive-bookmarks.png') })
  await page.locator('.saved-panel .dynasty-list-card').click()
  await page.getByRole('button', { name: '查看阅读起始年代的地图', exact: true }).click()
  await mapReady(page, -27)
  await expectExploration(page, { side: null, region: null, year: '-27' })
  await expect(page.locator('.year-title')).toContainText('27')
  await page
    .getByRole('combobox', { name: '搜索历史事件、人物或地名', exact: true })
    .fill('Roman Empire')
  await page
    .getByRole('option')
    .filter({ has: page.getByText('罗马帝国', { exact: true }) })
    .first()
    .click()
  await expect(page.locator('.dynasty-detail h2')).toHaveText('罗马帝国')
})

test('an explicit Pacific camera shows Hawaii independently of pillar region preferences', async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/#year=1900&side=world&region=africa&scope=period&lng=15&lat=20&zoom=1')
  await mapReady(page, 1900)
  await sheet(page, 'map')
  await page.evaluate(() => {
    location.hash = 'year=1900&side=world&region=africa&scope=period&lng=165&lat=-10&zoom=1'
  })
  await mapReady(page, 1900)
  await expect(page).toHaveURL(/lng=165(?:&|$)/)
  await expect(page.locator('.map-canvas')).toHaveAttribute('data-longitude-wrapped', 'true')
  const marker = page.locator('.event-marker[data-event-ids~="world-hawaiian-overthrow"]')
  await expect(marker).toHaveCount(1)
  await expect
    .poll(() =>
      marker.evaluate((element) => {
        const anchor = element.style.transform.match(/translate\(([-\d.]+)px, ([-\d.]+)px\)/)
        const map = document.querySelector('.map-canvas')!.getBoundingClientRect()
        return (
          !!anchor &&
          Number(anchor[1]) >= 0 &&
          Number(anchor[1]) <= map.width &&
          Number(anchor[2]) >= 0 &&
          Number(anchor[2]) <= map.height
        )
      }),
    )
    .toBe(true)
  await page.screenshot({ path: info.outputPath('pacific-world-region.png') })
  const grouped = (await marker.getAttribute('data-event-ids'))!.split(' ').length > 1
  await marker.click()
  if (grouped) {
    // The global map can combine the 1810 and 1893 Hawaii records at this zoom.
    // Follow the ordinary cluster choice instead of assuming a single marker.
    await page
      .getByRole('dialog', { name: '此处的历史事件', exact: true })
      .getByRole('button')
      .filter({ has: page.getByText('夏威夷君主制被推翻', { exact: true }) })
      .click()
  }
  await sheet(page, 'reading')
  await expect(page.locator('.event-detail h2')).toHaveText('夏威夷君主制被推翻')
  const { sections } = eventNarratives['world-hawaiian-overthrow'].narrative
  await expect(page.locator('.event-article-section p')).toHaveText(
    sections.flatMap((section) => section.paragraphs),
  )
  await sheet(page, 'split')
  for (const [width, height] of [
    [844, 390],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height })
    await mapReady(page, 1893)
    await expect(page.locator('.event-marker.selected')).toHaveAttribute('data-visible', 'true')
  }
  await reloadExploration(page)
  await mapReady(page, 1893)
  await sheet(page, 'split')
  await expect(page.locator('.event-marker.selected')).toHaveAttribute('data-visible', 'true')
  await page.setViewportSize({ width: 844, height: 390 })
  await sheet(page, 'map')
  await page.getByRole('button', { name: '查看全球疆域', exact: true }).click()
  await singleWorldLabels(page)
  await mapReady(page, 1893)
  await page.screenshot({ path: info.outputPath('pacific-to-single-world-overview.png') })
  await page.setViewportSize({ width: 390, height: 844 })
  await search(page, '夏威夷君主制被推翻')
  await mapReady(page, 1893)
  await sheet(page, 'split')
  await expect(page.locator('.map-canvas')).toHaveAttribute('data-longitude-wrapped', 'true')
  await expect(page.locator('.event-marker.selected')).toHaveAttribute('data-visible', 'true')
  await search(page, '秦统一六国')
  await mapReady(page, -221)
  await expect(page).toHaveURL(recordPath('events', 'qin-unifies'))
  await expectExploration(page, { side: 'world', region: 'africa' })
  await expect(page.locator('.event-marker.selected')).toHaveAttribute('data-visible', 'true')
})

test('a same-zoom Pacific camera hash retains a single canonical overview', async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 512, height: 390 })
  await page.goto('/#year=1900&scope=period&lng=0&lat=0&zoom=0')
  await mapReady(page, 1900)
  await sheet(page, 'map')
  await singleWorldLabels(page)
  await expect(page).toHaveURL(/zoom=0(?:&|$)/)
  await page.evaluate(async () => {
    // Preserve an exactly representable zoom. A longitude-only camera move
    // must restore overview wrapping even when no zoomend event is emitted.
    const changed = new Promise<void>((resolve) =>
      addEventListener('hashchange', () => resolve(), { once: true }),
    )
    location.hash = 'year=1900&scope=period&lng=165&lat=0&zoom=0'
    await changed
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  })
  await mapReady(page, 1900)
  await expect(page).toHaveURL(/zoom=0(?:&|$)/)
  await singleWorldLabels(page)
  await page.screenshot({ path: info.outputPath('same-zoom-pacific-overview.png') })
  await noPageOverflow(page)
})

test('map year comparison includes Chinese and world records despite remembered pillar filters', async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/#year=1900&side=world&region=europe')
  await mapReady(page, 1900)
  await page.getByRole('button', { name: '年份对比', exact: true }).click()
  await page.getByRole('spinbutton', { name: '输入参考年份', exact: true }).fill('1860')
  await page.getByRole('button', { name: '对照', exact: true }).click()
  await expect(page.locator('.map-canvas')).toHaveAttribute('data-reference-rendered', 'true')
  await page.locator('.comparison-read-button').click()
  const reader = page.locator('.comparison-reading')
  await expect(reader.locator('.eyebrow')).toContainText('中外历史')
  await expect(reader.locator('.comparison-years')).toContainText('德意志帝国')
  await expect(reader.locator('.comparison-years')).toContainText('清朝')
  await expect(reader.locator('.archive-event-list')).toContainText('德意志帝国成立')
  await expect(reader.locator('.archive-event-list')).toContainText('洋务运动逐步展开')
  await page.screenshot({ path: info.outputPath('global-history-comparison.png') })
})

test('returning from a map reference restores the modern pillar observation until a new year is chosen', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/#visual=pillar&year=1960&span=60&side=world&region=europe&range=1951,1999')
  await expect(page.locator('.pillar-stage')).toHaveAttribute('data-year', '1960')
  await switchMode(page, '地图')
  const mapYear = await page.locator('.map-canvas').getAttribute('data-map-year')
  expect(['1912', '1950']).toContain(mapYear)
  await expectExploration(page, { range: null })
  await switchMode(page, '时空柱')
  await expectExploration(page, { year: '1960', range: '1951,1999', span: '60', region: 'europe' })
  await switchMode(page, '地图')
  await page.getByRole('button', { name: /跳转年份/ }).click()
  const year = page.getByRole('spinbutton', { name: '输入历史年份' })
  await year.fill('1869')
  await year.press('Enter')
  await mapReady(page, 1869)
  await switchMode(page, '时空柱')
  await expectExploration(page, { year: '1869', range: null })
})

test('searching a person preserves the observed map camera', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/#year=1831&lng=-4&lat=50&zoom=4')
  await mapReady(page, 1831)
  await page.getByRole('combobox', { name: '搜索历史事件、人物或地名' }).fill('达尔文')
  await page.getByRole('option', { name: /^查尔斯·达尔文 人物/ }).click()
  await expect(page.locator('.person-detail h2')).toContainText('达尔文')
  await expectExploration(page, { lng: '-4', lat: '50', zoom: '4' })
  await page.goBack()
  await mapReady(page, 1831)
  await expectExploration(page, { lng: '-4', lat: '50', zoom: '4' })
})

test('comparison distinguishes an empty reference from an unavailable or offscreen outline', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/#year=-1020&compare=-1050&lng=110&lat=34&zoom=3.45')
  await mapReady(page, -1020)
  const controls = page.locator('.comparison-controls')
  const canvas = page.locator('.map-canvas')
  await expect(canvas).toHaveAttribute('data-reference-rendered', 'true')
  await expect(controls).toContainText('蓝色虚线')
  await controls.getByRole('button', { name: '解读这段变化' }).click()
  const reading = page.locator('.comparison-reading')
  const emptyPath = '**/data/maps/prehistory/0.json'
  await page.route(emptyPath, (route) => route.fulfill({ status: 503 }))
  await controls.getByRole('spinbutton').fill('-9000')
  await controls.getByRole('button', { name: '对照', exact: true }).click()
  await expect(controls).toContainText('参考图层载入失败')
  await expect(reading).toContainText('参考图层载入失败')
  await page.unroute(emptyPath)
  await page.getByRole('button', { name: '重试', exact: true }).click()
  await expect(controls).toContainText('暂无可用疆域轮廓')
  await expect(reading).toContainText('暂无可用疆域轮廓')
  await expect(canvas).toHaveAttribute('data-reference-rendered', 'false')
  await page.goto('/#year=-1020&compare=-1050&lng=-135&lat=-38&zoom=5')
  await expect(controls).toContainText('当前视野内没有可见的参考边线')
})

test('the Roman source endpoint preserves its raw zero without presenting a year zero', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/#year=-1&events=0&lng=13&lat=40&zoom=2.6')
  await mapReady(page, -1)
  await page.getByRole('button', { name: '查看罗马帝国疆域资料', exact: true }).click()
  await expect(page.locator('.polity-facts')).toContainText('前14 — 年代待核（源值 0）')
})

test('the comparison stays readable when the browser cannot initialize WebGL', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = new Proxy(HTMLCanvasElement.prototype.getContext, {
      apply(getContext, canvas, args) {
        if (
          String(args[0]).includes('webgl') &&
          !document.documentElement.hasAttribute('data-allow-webgl')
        )
          return null
        return Reflect.apply(getContext, canvas, args)
      },
    })
  })
  await page.goto('/#year=-1020&compare=-1050')
  const controls = page.locator('.comparison-controls')
  await expect(controls).toContainText('参考图层载入失败')
  await controls.getByRole('button', { name: '解读这段变化' }).click()
  await expect(page.locator('.comparison-reading')).toContainText('仍可对照这段时期的史事')
  await page.evaluate(() => document.documentElement.setAttribute('data-allow-webgl', ''))
  await page.locator('.map-error').getByRole('button', { name: '重新加载' }).click()
  await mapReady(page, -1020)
  await expect(page.locator('.map-canvas')).toHaveAttribute('data-reference-rendered', 'true')
  await expect(controls).toContainText('蓝色虚线')
})

for (const [width, height, visual, id, lng, lat] of [
  [1440, 900, 'map', 'gualba-count', '2.5', '41.73'],
  [390, 844, 'pillar', 'gualba-count', '2.5', '41.73'],
  [844, 390, 'pillar', 'world-srivijaya', '104.75', '-2.99'],
] as const) {
  test(`event footer opens the observed year at the event location and returns to reading at ${width}`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width, height })
    await page.goto(`/#year=1082&visual=${visual}&event=${id}&range=1070,1090&lng=14&lat=32&zoom=3`)
    const footer = page.getByRole('button', { name: '回到这一年的地图', exact: true })
    await sheet(page, 'reading')
    await expect(page.locator('.event-detail .reference-list a').first()).toBeAttached()
    await footer.scrollIntoViewIfNeeded()
    const panel = page.locator('.panel-scroll')
    const top = await panel.evaluate((el) => el.scrollTop)
    expect(top).toBeGreaterThan(0)
    if (width < 1000) await footer.tap()
    else await footer.press('Enter')
    await expect(page.locator('.event-detail')).toHaveCount(0)
    await expect(page.locator('.map-canvas')).toBeInViewport()
    await expectExploration(page, { year: '1082', range: '1070,1090', lng, lat })
    await mapReady(page, 1082)
    await noPageOverflow(page)
    await page.screenshot({ path: info.outputPath('event-location.png') })
    await page.goBack()
    await expect(page).toHaveURL(recordPath('events', id))
    await expect(footer).toBeInViewport()
    await expect.poll(() => panel.evaluate((el) => el.scrollTop)).toBeCloseTo(top, 0)
    if (visual === 'pillar')
      await expect(page.locator('.pillar-stage')).toHaveAttribute('data-year', '1082')
    else await expectExploration(page, { lng: '14', lat: '32' })
  })
}

test('switching from a multi-year event to the map keeps the observed year and the article', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/#year=1082&visual=pillar&event=world-srivijaya&range=1070,1090')
  const article = page.locator('.event-detail')
  await article.getByRole('button', { name: '在地图中查看', exact: true }).press('Enter')
  await mapReady(page, 1082)
  await expect(article).toBeVisible()
  await expectExploration(page, { year: '1082', range: '1070,1090' })
  await noPageOverflow(page)
})

test('modern event footer leaves the reference map for the event year on the pillar', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/#year=1969&visual=pillar&event=modern-apollo11&range=1960,1980')
  await sheet(page, 'reading')
  await page.locator('.event-map-link').tap()
  await mapReady(page)
  await sheet(page, 'reading')
  await expect(page.locator('.modern-map-note')).toContainText('本事件发生于1969年')
  const button = page.getByRole('button', { name: '回到这一年的时空柱', exact: true })
  await button.tap()
  await expect(page.locator('.pillar-stage')).toHaveAttribute('data-year', '1969')
  await expectExploration(page, { range: '1960,1980' })
  await expect(page.locator('.pillar-stage')).toBeInViewport()
  await expect(page.locator('.event-detail')).toHaveCount(0)
  await expect(page.locator('.map-canvas')).toHaveCount(0)
  await noPageOverflow(page)
})

for (const [width, height, year, range, mapYear] of [
  [1440, 900, 825, '820,850', 825],
  [390, 844, 1969, '1960,1980', 1950],
] as const) {
  test(`place location opens a map from the pillar and remembers the observation at ${width}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height })
    await page.goto(
      `/#visual=pillar&year=${year}&place=baghdad&view=places&range=${range}&lng=14&lat=32&zoom=3`,
    )
    await sheet(page, 'reading')
    const archive = page.locator('.place-detail')
    await expect(archive.locator('h2')).toHaveText('巴格达')
    const button = archive.getByRole('button', { name: '在地图上查看此地', exact: true })
    if (width === 390) await button.tap()
    else await button.press('Enter')
    await expect(page.locator('.map-canvas')).toBeInViewport()
    await mapReady(page, mapYear)
    await expectExploration(page, {
      lng: '44.37',
      lat: '33.32',
      year: String(mapYear),
      range: year === mapYear ? range : null,
    })
    await expect(archive.locator('h2')).toHaveText('巴格达')
    await noPageOverflow(page)
    await page.goBack()
    await expect(page.locator('.pillar-stage')).toHaveAttribute('data-year', String(year))
    await expectExploration(page, { range })
    await expect(button).toBeInViewport()
  })
}
