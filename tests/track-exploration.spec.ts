import { test, expect, type Page } from '@playwright/test'
import { JOURNEY_LEG_DURATION_MS } from '../src/lib/playback'
import { TRACK_STEP_MS } from '../src/lib/track-playback'

async function contrast(page: Page, selector: string) {
  return page
    .locator(selector)
    .first()
    .evaluate((el) => {
      const light = (s: string) => {
        const [r, g, b] = s
          .match(/[0-9.]+/g)!
          .map((v) => Number(v) / 255)
          .map((n) => (n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4))
        return r * 0.2126 + g * 0.7152 + b * 0.0722
      }
      const fg = light(getComputedStyle(el).color)
      const bg = light(getComputedStyle(el).backgroundColor)
      return (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05)
    })
}

const seventh = '/tracks/zheng-he-voyages/?route=zheng-seventh'
const map = (page: Page) => page.locator('.atlas-app .map-canvas')
const station = (page: Page) => page.locator('.track-detail-stop h2')
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })

for (const width of [390, 1440]) {
  test('Su Shi search offers autoplay and manual reading at ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.clock.install()
    await page.goto('/')
    await page.getByRole('combobox', { name: '搜索历史事件、人物或地名' }).fill('苏轼')
    await page.getByRole('option', { name: /在地图上看苏轼的行迹/ }).click()
    await expect(map(page)).toHaveAttribute('data-trail-rendered', 'true')
    const play = button(page, '自动播放')
    const read = button(page, '逐站阅读')
    for (const action of [play, read]) {
      await expect(action).toBeVisible()
      expect(await action.evaluate((el) => el.offsetHeight)).toBeGreaterThanOrEqual(44)
    }
    const traveler = page.locator('.journey-traveler')
    const card = page.locator('.journey-active-card')
    const heading = card.getByRole('heading')
    await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now() + 1000)))
    await play.click()
    await expect(traveler).toHaveAttribute('data-playing', 'true')
    await expect(heading).toHaveText('出生于眉山')
    await page.clock.runFor(JOURNEY_LEG_DURATION_MS + 50)
    await expect(heading).toHaveText('到成都拜见张方平')
    await button(page, '暂停时间播放').click()
    await button(page, '返回地点全览').click()
    await read.click()
    await expect(traveler).toHaveAttribute('data-playing', 'false')
    await page.clock.runFor(JOURNEY_LEG_DURATION_MS + 50)
    await expect(heading).toHaveText('出生于眉山')
    await page.clock.resume()
    await button(page, '下一站').click()
    await expect(heading).toHaveText('到成都拜见张方平')

    await page
      .locator('.journey-node-list')
      .getByRole('button', { name: /在黄州游赤壁/ })
      .click()
    const event = card.getByRole('link', { name: '读苏轼在黄州写前后赤壁赋' })
    await event.click()
    await expect(page.locator('.event-detail h2')).toHaveText('苏轼在黄州写前后赤壁赋')
    await button(page, '返回苏轼行迹').click()
    await expect(event).toBeInViewport()
    await expect(heading).toHaveText('在黄州游赤壁、写赤壁赋')
    await expect(card.locator('.eyebrow')).toContainText('18/')
    await expect(page).toHaveURL(/point=sushi-red-cliff/)
    await button(page, '下一站').click()
    await expect(heading).toHaveText('离开黄州后游庐山')
    await expect(card.locator('.eyebrow')).toContainText('19/')
    await expect(page).toHaveURL(/point=sushi-lushan/)
  })

  test('legend and comparison filters on ' + width + 'px', async ({ page }, info) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(seventh)
    await expect(map(page)).toHaveAttribute('data-track-lines-rendered', 'true')
    await expect(page.locator('.history-track-point[data-shared=true]').first()).toHaveText('×2')
    const toggle = page.locator('.track-workspace-legend summary')
    await toggle.press('Enter')
    const key = page.locator('.track-workspace-map-key')
    await expect(key).toBeInViewport({ ratio: 1 })
    expect(
      await key.evaluate((el) =>
        Array.from(el.children).every((child) => {
          const rect = child.getBoundingClientRect()
          return el.contains(
            document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2),
          )
        }),
      ),
    ).toBe(true)
    await page.screenshot({ path: info.outputPath('key.png') })
    await toggle.press('Enter')
    await button(page, '比较两条航线').click()
    await button(page, '共同地点').click()
    const pins = map(page).locator('.history-track-point:visible')
    await expect(pins).toHaveCount(5)
    await expect(map(page).locator('.history-track-point[data-branch=false]:visible')).toHaveCount(
      0,
    )
    await page.reload()
    await expect(button(page, '共同地点')).toHaveAttribute('aria-pressed', 'true')
    await expect(pins).toHaveCount(5)
    await button(page, '不同地点').click()
    await expect(map(page).locator('.history-track-point[data-branch=true]:visible')).toHaveCount(0)
    await expect(pins.first()).toBeVisible()
    await button(page, '突出航线二').click()
    await expect(
      map(page).locator('.history-track-point:not([data-route-id="zheng-first"]):visible'),
    ).toHaveCount(0)
    await expect(pins.first()).toBeVisible()
    await page.screenshot({ path: info.outputPath('compare.png') })
    await button(page, '结束对照').click()
    await expect(page).not.toHaveURL(/points=|compare=/)
  })
}

test('place groups, chronology above the fold, theme and local resume', async ({ page }, info) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/tracks/')
  await button(page, '敦煌').click()
  await expect(page.locator('.track-place-results a')).toHaveCount(3)
  await expect(page.locator('.track-place-results h4')).toHaveCount(2)
  await page.screenshot({ path: info.outputPath('place.png') })
  await button(page, '清除轨迹搜索').click()
  await button(page, '贬谪').click()
  await page.reload()
  await page.getByRole('link', { name: '苏轼行迹', exact: true }).click()
  await expect(map(page)).toHaveAttribute('data-trail-rendered', 'true')
  await map(page).locator('.journey-marker[data-event-ids~="sushi-huangzhou"]').click()
  await page
    .getByRole('dialog')
    .getByRole('button', { name: /在黄州游赤壁/ })
    .click()
  const title = page.locator('.journey-active-card h4')
  await expect(title).toHaveText(/在黄州游赤壁/)
  await expect(title).toBeInViewport({ ratio: 1 })
  await expect(page.locator('.journey-traveler')).toHaveAttribute('data-phase', 'rest')
  const active = page.locator('.journey-marker.selected[data-visible=true]')
  await expect(active).toBeVisible()
  await expect
    .poll(() =>
      active.evaluate((el) => {
        const a = el.getBoundingClientRect()
        const b = document.querySelector('.traveler-figure')!.getBoundingClientRect()
        return a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom
      }),
    )
    .toBe(true)
  await page.screenshot({ path: info.outputPath('huangzhou.png') })
  await page.getByRole('link', { name: '返回轨迹目录' }).click()
  await expect(page.getByRole('heading', { name: /主题 · 贬谪/ })).toBeVisible()
  await button(page, '退出主题').click()
  await page.getByRole('link', { name: /继续探索.*苏轼/ }).click()
  await expect(title).toHaveText(/在黄州游赤壁/)
})

test('playback holds, sails, pauses, changes pace and resumes after leaving', async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.clock.install()
  await page.goto('/tracks/')
  await page.getByRole('link', { name: /精选旅程/ }).click()
  await expect(map(page)).toHaveAttribute('data-track-lines-rendered', 'true')
  await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now() + 1000)))
  await button(page, '开始旅程').click()
  await expect(station(page)).toHaveText('南京龙湾')
  const ship = page.locator('.track-ship')
  await expect(ship).toHaveAttribute('data-phase', 'reading')
  await page.clock.fastForward(TRACK_STEP_MS * 0.7)
  await expect(ship).toHaveAttribute('data-phase', 'reading')
  await page.clock.fastForward(TRACK_STEP_MS * 0.15)
  await expect(ship).toHaveAttribute('data-phase', 'sailing')
  await button(page, '暂停旅程').click()
  await page.clock.fastForward(TRACK_STEP_MS * 2)
  await expect(station(page)).toHaveText('南京龙湾')
  await page.getByLabel('旅程播放速度').selectOption('2')
  await button(page, '播放旅程').click()
  await page.clock.fastForward(TRACK_STEP_MS * 0.1)
  await expect(station(page)).toHaveText('刘家港')
  await expect(ship).toHaveAttribute('data-phase', 'reading')
  await page.keyboard.press('Escape')
  await expect(button(page, '播放旅程')).toBeVisible()
  await page.clock.resume()
  await page.screenshot({ path: info.outputPath('station.png') })
  await page.goBack()
  await expect(page).toHaveURL(/route=zheng-seventh$/)
  await page.getByRole('link', { name: '返回轨迹目录' }).click()
  await page.reload()
  await page.getByRole('link', { name: /继续探索.*刘家港/ }).click()
  await expect(station(page)).toHaveText('刘家港')
  await expect(button(page, '播放旅程')).toBeVisible()
  await page.getByLabel('选择航次', { exact: true }).selectOption('zheng-fifth')
  await expect(button(page, '查看第一条地点记录')).toBeVisible()
  await expect(page.locator('.track-playback')).toHaveCount(0)
})

test('two documented lives can be read side by side and revisited from a station', async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/tracks/')
  await button(page, '行迹对读').click()
  const places = page.locator('.pair-group')
  await expect(places).toHaveCount(2)
  await expect(places.first()).toContainText('长安')
  await page.screenshot({ path: info.outputPath('pair.png') })
  await page.getByLabel('人物二', { exact: true }).selectOption('dufu')
  await page.reload()
  await expect(places.first()).toContainText('凤翔')
  await places.first().getByRole('link').first().click()
  await expect(page.locator('.journey-active-card .journey-location')).toContainText('凤翔')
  await page.getByRole('link', { name: '返回轨迹目录' }).click()
  await expect(page.getByLabel('人物二', { exact: true })).toHaveValue('dufu')
  await button(page, '结束对读').click()
  await expect(page.locator('.track-shelves')).toBeVisible()
})

test('same-city comparisons preserve the original place names, years and cited records', async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 1366, height: 900 })
  await page.goto('/tracks/?pair=sushi,liqingzhao')
  const groups = page.locator('.pair-group')
  const exact = button(page, '同名地点')
  const city = button(page, '同城异名')
  await expect(exact).toHaveAttribute('aria-pressed', 'true')
  await expect(groups).toHaveCount(1)
  await expect(groups.first()).toContainText('汴京')
  await city.press('Enter')
  await expect(page).toHaveURL(/pair=sushi%2Cliqingzhao&match=city$/)
  await page.reload()
  await expect(city).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.person-track-comparison')).toContainText('不能据此推断两人相遇')
  await expect(groups).toHaveCount(3)
  const nanjing = page.getByRole('group', { name: '南京一带', exact: true })
  const hangzhou = page.getByRole('group', { name: '杭州一带', exact: true })
  await expect(nanjing.getByRole('link')).toHaveCount(3)
  await expect(nanjing.getByRole('link').first()).toContainText(/1084年.*金陵/)
  await expect(nanjing.getByRole('link').last()).toContainText(/1129年.*建康/)
  await expect(hangzhou.getByRole('link')).toHaveCount(4)
  await expect(hangzhou).toContainText('杭州 · 西湖')
  await expect(hangzhou.getByRole('link').last()).toContainText(/1132年.*临安/)
  await expect(
    page.getByRole('group', { name: '汴京', exact: true }).getByRole('link'),
  ).toHaveCount(9)
  await page.screenshot({ path: info.outputPath('same-city.png') })
  const visit = nanjing.getByRole('link', { name: /金陵.*访王安石/ })
  await visit.press('Enter')
  await expect(page).toHaveURL(/point=sushi-jinling/)
  await expect(page.locator('.journey-active-card h4')).toHaveText('过金陵访王安石')
  await expect(page.locator('.journey-active-card .journey-citation').first()).toHaveAttribute(
    'href',
    /fns\.pdsu\.edu\.cn/,
  )
  await page.getByRole('link', { name: '返回轨迹目录' }).click()
  await expect(city).toHaveAttribute('aria-pressed', 'true')
  await expect(visit).toBeInViewport({ ratio: 1 })
  await page.getByLabel('人物一', { exact: true }).selectOption('kangxi')
  await expect(page).toHaveURL(/pair=kangxi%2Cliqingzhao&match=city$/)
  await expect(page.getByRole('group', { name: '绍兴', exact: true })).toContainText('越州')
  await exact.press('Enter')
  await expect(page).not.toHaveURL(/match=/)
  await expect(groups).toHaveCount(0)
  await button(page, '结束对读').click()
  await expect(page).toHaveURL(/\/tracks\/$/)
})

test.describe('same-city comparisons on short touch screens', () => {
  test.use({
    viewport: { width: 320, height: 568 },
    hasTouch: true,
    isMobile: true,
    colorScheme: 'dark',
    reducedMotion: 'reduce',
  })
  test('the example keeps its position after checking a source and returning', async ({
    page,
  }, info) => {
    await page.goto('/tracks/?pair=sushi,libai')
    const comparison = page.locator('.person-track-comparison')
    const city = button(page, '同城异名')
    await expect(city).toBeInViewport({ ratio: 1 })
    await city.tap()
    await expect(comparison).toContainText('暂未找到可对照的同城异名')
    await expect(comparison.locator('.pair-group')).toHaveCount(2)
    await button(page, '试读苏轼与李清照').tap()
    await expect(city).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByLabel('人物二', { exact: true })).toHaveValue('liqingzhao')
    expect(await contrast(page, '.pair-match button[aria-pressed=true]')).toBeGreaterThanOrEqual(
      4.5,
    )
    expect(
      await comparison
        .locator('select')
        .first()
        .evaluate((el) => el.getBoundingClientRect().height),
    ).toBeGreaterThanOrEqual(44)
    const stop = comparison.getByRole('link', { name: /临安.*赴杭州/ })
    const directory = page.locator('.track-directory')
    await stop.evaluate((el) => el.scrollIntoView({ block: 'center' }))
    const scroll = await directory.evaluate((el) => el.scrollTop)
    expect(scroll).toBeGreaterThan(0)
    await page.screenshot({ path: info.outputPath('same-city-mobile.png') })
    await stop.tap()
    await expect(page).toHaveURL(/point=liqingzhao-record-linan/)
    await expect(page.locator('.journey-active-card .journey-location')).toContainText('临安')
    await expect(page.locator('.journey-active-card .journey-citation').first()).toHaveAttribute(
      'href',
      /zh\.wikisource\.org/,
    )
    await page.getByRole('link', { name: '返回轨迹目录' }).tap()
    await expect(page).toHaveURL(/pair=sushi%2Cliqingzhao&match=city$/)
    await expect(stop).toBeInViewport({ ratio: 1 })
    await expect
      .poll(() => directory.evaluate((el, previous) => Math.abs(el.scrollTop - previous), scroll))
      .toBeLessThanOrEqual(1)
    await page.setViewportSize({ width: 844, height: 390 })
    await button(page, '同名地点').tap()
    await expect(comparison.locator('.pair-group')).toHaveCount(1)
    await expect(comparison.locator('.pair-group')).toContainText('汴京')
    expect(await comparison.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(
      1,
    )
  })
})

test('narrow touch screens retain navigation, playback and filters in dark mode', async ({
  browser,
  baseURL,
}, info) => {
  const page = await browser.newPage({
    baseURL,
    viewport: { width: 320, height: 640 },
    isMobile: true,
    hasTouch: true,
    colorScheme: 'dark',
    reducedMotion: 'reduce',
  })
  try {
    await page.goto('/tracks/')
    for (const theme of ['求学', '贬谪', '出使', '航海', '贸易', '考察']) {
      await button(page, theme).tap()
      await expect(page.locator('.track-card').first()).toBeVisible()
      await button(page, '退出主题').tap()
    }
    await page.getByRole('link', { name: /精选旅程/ }).tap()
    await expect(map(page)).toHaveAttribute('data-track-lines-rendered', 'true')
    await button(page, '从第一站开始').tap()
    await expect(station(page)).toBeInViewport()
    await expect(button(page, '显示1431年疆域')).toBeInViewport({ ratio: 1 })
    await button(page, '播放旅程').tap()
    await button(page, '暂停旅程').tap()
    expect(
      await contrast(page, '.history-track-point[data-shared=true]:not([aria-pressed=true])'),
    ).toBeGreaterThanOrEqual(4.5)
    expect(await contrast(page, '.track-playback button')).toBeGreaterThanOrEqual(4.5)
    await page.screenshot({ path: info.outputPath('night-ship.png') })
    await page.getByRole('link', { name: '返回轨迹目录' }).tap()
    await page.getByRole('link', { name: '苏轼行迹', exact: true }).tap()
    await button(page, '自动播放').tap()
    await button(page, '暂停时间播放').tap()
    await expect(page.locator('.journey-active-card h4')).toBeInViewport({ ratio: 1 })
    await expect(button(page, '下一条人物行迹')).toBeInViewport({ ratio: 1 })
    await expect(page.locator('.journey-marker.selected[data-visible=true]')).toBeVisible()
    expect(await contrast(page, '.journey-marker.selected')).toBeGreaterThanOrEqual(4.5)
    expect(await contrast(page, '.journey-compact-play')).toBeGreaterThanOrEqual(4.5)
    await page.screenshot({ path: info.outputPath('night-person.png') })
  } finally {
    await page.close()
  }
})

test('a network reading stays on its chosen segment and stops at the end', async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 844, height: 390 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.clock.install()
  await page.goto('/tracks/silk-road/?route=silk-mediterranean')
  await expect(map(page)).toHaveAttribute('data-track-lines-rendered', 'true')
  const stops = page.locator('.track-workspace-stops button')
  const count = await stops.count()
  expect(count).toBeGreaterThan(1)
  await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now() + 1000)))
  await button(page, '逐站读这段路').click()
  for (let i = 1; i < count; i++) {
    await expect(page.locator('.track-workspace-stepper span')).toHaveText(i + ' / ' + count)
    await page.clock.fastForward(TRACK_STEP_MS + 20)
  }
  await expect(button(page, '重新播放')).toBeVisible()
  await expect(station(page)).toContainText('罗马')
  await page.clock.fastForward(TRACK_STEP_MS * 2)
  await expect(page).toHaveURL(/route=silk-mediterranean&stop=/)
  await expect(station(page)).toContainText('罗马')
  await expect(page.locator('.track-ship')).toHaveCount(0)
  await page.clock.resume()
  await page.screenshot({ path: info.outputPath('rome.png') })
})
