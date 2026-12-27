import { expect, test, type Page, type Route } from '@playwright/test'
import { journeyByPerson } from '../src/data/journeys'
import { setSheet } from './mobile-sheet-helpers'
import { expectExploration, explorationParams } from './reading-url-helpers'

const mainMap = (page: Page) => page.locator('.atlas-app .map-canvas')

const mapTab = (page: Page) =>
  page.getByRole('group', { name: '探索模式' }).getByRole('button', { name: '地图', exact: true })
const tracksTab = (page: Page) =>
  page.locator('.atlas-app .main-nav').getByRole('link', { name: '历史轨迹', exact: true })

async function expectSuShiOverview(page: Page) {
  const map = mainMap(page)
  await expect(page).toHaveURL(/\/#/)
  await expectExploration(page, { journey: 'sushi', person: 'sushi', overview: '1', point: null })
  await expect(mapTab(page)).toHaveAttribute('aria-pressed', 'true')
  await expect(map).toHaveAttribute('data-rendered', 'true')
  await expect(map).toHaveAttribute('data-journey-overview', 'true')
  await expect(map).toHaveAttribute('data-territory-coverage', 'geography')
  await expect(map).toHaveAttribute('data-trail-rendered', 'true')
  await expect(page.locator('.journey-map-context')).toContainText('苏轼行迹北宋')
  await expect(page.getByLabel('按年看疆域')).toHaveCount(0)
  await expect(page.locator('.timeline').getByLabel('选择行迹年份')).toBeVisible()
  await expect(page.locator('.story-panel .panel-tabs button')).toHaveCount(4)
  const stops = journeyByPerson
    .get('sushi')!
    .nodes.map((node) => node.id)
    .sort()
  await expect
    .poll(() =>
      map
        .locator('.journey-marker[data-visible="true"][data-event-ids]')
        .evaluateAll((markers) =>
          markers.flatMap((marker) => marker.getAttribute('data-event-ids')!.split(' ')).sort(),
        ),
    )
    .toEqual(stops)
}

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
]) {
  test(`search for a voyage and reload its cited stop at ${viewport.width}px`, async ({
    page,
  }, info) => {
    await page.setViewportSize(viewport)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await page.getByRole('link', { name: '历史轨迹', exact: true }).click()
    const search = page.getByRole('searchbox', { name: '搜索轨迹' })
    await expect(search).toBeVisible()
    const preview = page.getByRole('link', { name: '苏轼行迹', exact: true }).locator('img')
    await expect.poll(() => preview.evaluate((image) => image.naturalWidth)).toBeGreaterThan(0)
    await page.screenshot({ path: info.outputPath('directory.png') })

    await search.fill('郑和第七次下西洋')
    await page.getByRole('link', { name: /郑和船队第七次远航/ }).click()
    await expect(page).toHaveURL(/tracks\/zheng-he-voyages\/\?route=zheng-seventh$/)
    const map = mainMap(page)
    await expect(map).toHaveAttribute('data-track-lines-rendered', 'true')
    await expect(map).toHaveAttribute('data-track-arrows-rendered', 'true')
    await expect(map).toHaveAttribute('data-track-return-rendered', 'true')
    await expect(map).toHaveAttribute('data-territory-coverage', 'geography')
    await page.getByRole('button', { name: '从第一站开始' }).click()
    const station = page.locator('.track-detail-stop')
    await expect(station.getByRole('heading')).toHaveText(/龙湾/)
    await expect(map).toHaveAttribute('data-map-year', '1431')
    await expect(map).toHaveAttribute('data-territory-coverage', 'historical')
    const historicalLayer = page.getByRole('button', { name: '显示1431年疆域' })
    await historicalLayer.click()
    await expect(map).toHaveAttribute('data-territory-coverage', 'geography')
    await expect(station.getByRole('heading')).toHaveText(/龙湾/)
    await historicalLayer.click()
    await expect(map).toHaveAttribute('data-map-year', '1431')
    await station.getByText(/本站出处/).click()
    await expect(station.getByRole('link').first()).toBeVisible()
    await page.reload()
    await expect(station.getByRole('heading')).toHaveText(/龙湾/)
    await page.getByRole('link', { name: '返回轨迹目录' }).click()
    await expect(search).toHaveValue('郑和第七次下西洋')

    await expect(page.getByRole('link', { name: /郑和船队第七次远航/ })).toBeVisible()
  })

  test(`person entries open the same map and let readers revisit Huangzhou at ${viewport.width}px`, async ({
    page,
  }, info) => {
    await page.setViewportSize(viewport)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/tracks/')
    const search = page.getByRole('searchbox', { name: '搜索轨迹' })
    await search.fill('苏轼')
    const directoryDocument = await page.evaluate(() => performance.timeOrigin)
    await page.getByRole('link', { name: '苏轼行迹', exact: true }).click()
    await expectSuShiOverview(page)
    expect(await page.evaluate(() => performance.timeOrigin)).toBe(directoryDocument)
    if (viewport.width <= 700) {
      const pin = mainMap(page).locator('.journey-marker[data-event-ids~="sushi-huangzhou"]')
      await pin.click()
      await page
        .getByRole('dialog', { name: '此处的人物行迹' })
        .getByRole('button', { name: /在黄州游赤壁/ })
        .click()
      await expect(page.getByLabel('选择行迹年份')).toHaveValue('1082')
    }
    await page.goBack()
    await expect(search).toHaveValue('苏轼')

    await page.goto('/people/su-shi/')
    await page.getByRole('button', { name: '在地图上看人物经历', exact: true }).click()
    await expectSuShiOverview(page)
    const map = mainMap(page)
    const huangzhou = map.locator('.journey-marker[data-event-ids~="sushi-huangzhou"]')
    await expect(huangzhou).toHaveAttribute('data-event-ids', /sushi-red-cliff/)
    if (viewport.width > 700) {
      await huangzhou.click()
      const visits = page.getByRole('dialog', { name: '此处的人物行迹' })
      await expect(visits.getByRole('button', { name: /在黄州游赤壁/ })).toBeVisible()
      await visits.getByRole('button', { name: /抵达黄州贬所/ }).click()
    } else {
      await setSheet(page, 'reading')
      await page.getByLabel('选择行迹地点').selectOption({ label: '黄州' })
    }
    const record = page.locator('.journey-active-card')
    await expect(record.getByRole('heading')).toHaveText('抵达黄州贬所')
    await expect(map).toHaveAttribute('data-territory-coverage', 'geography')
    await page.locator('.journey-other-visits').getByRole('button', { name: /1082/ }).click()
    await expect(page.getByLabel('选择行迹年份')).toHaveValue('1082')
    await expect(map).toHaveAttribute('data-territory-coverage', 'geography')
    await expect(record.getByRole('heading')).toHaveText('在黄州游赤壁、写赤壁赋')
    await expect(record.locator('.journey-citation').first()).toHaveAttribute('href', /^https:/)
    const related = page
      .locator('.journey-era-events')
      .getByRole('button', { name: /苏轼在黄州写前后赤壁赋/ })
    await related.click()
    await expect(page.locator('.event-detail h2')).toHaveText('苏轼在黄州写前后赤壁赋')
    await page.goBack()
    await expect(record.getByRole('heading')).toHaveText('在黄州游赤壁、写赤壁赋')
    await related.click()
    await page.getByRole('button', { name: '返回苏轼行迹' }).click()
    await expect(record.getByRole('heading')).toHaveText('在黄州游赤壁、写赤壁赋')
    await expectExploration(page, { year: '1082', point: 'sushi-red-cliff', journey: 'sushi' })
    await page.screenshot({ path: info.outputPath('huangzhou-record.png') })
    if (viewport.width <= 700) await setSheet(page, 'split')
    await page.getByRole('button', { name: '查看人物行迹全貌' }).click()
    await expectSuShiOverview(page)

    const atlasSearch = page.getByRole('combobox', { name: '搜索历史事件、人物或地名' })
    await atlasSearch.fill('苏轼')
    await page.getByRole('option', { name: /^苏轼 人物/ }).click()
    await page.getByRole('button', { name: '在地图上看人物经历', exact: true }).click()
    await expectSuShiOverview(page)
    const years = page.locator('.timeline').getByLabel('选择行迹年份')
    await years.selectOption('1082')
    await page.getByRole('button', { name: '显示疆域' }).click()
    await expect(map).toHaveAttribute('data-map-year', '1082')
    await expect(map).toHaveAttribute('data-territory-coverage', 'historical')
    await expect(years).toHaveValue('1082')
    await expect(map).toHaveAttribute('data-journey-overview', 'true')
    await expect(record).toHaveCount(0)
    await page.getByRole('button', { name: '显示疆域', exact: true }).click()
    await expect(map).toHaveAttribute('data-territory-coverage', 'geography')
    await expect(map).toHaveAttribute('data-trail-rendered', 'true')
    await page.screenshot({ path: info.outputPath('huangzhou-map.png') })
    await page.getByRole('button', { name: '查看人物行迹全貌' }).click()
    await expectSuShiOverview(page)

    if (viewport.width <= 700) {
      await page.setViewportSize({ width: 844, height: 390 })
      await expect(years).toBeInViewport()
      await years.selectOption('1080')
      await page.getByRole('button', { name: '显示疆域' }).click()
      await expect(map).toHaveAttribute('data-map-year', '1080')
      await expect(years).toHaveValue('1080')
      await page.screenshot({ path: info.outputPath('huangzhou-landscape.png') })
      await page.getByRole('button', { name: '显示疆域' }).click()
      await page.getByRole('button', { name: '查看人物行迹全貌' }).click()
      await expect(map).toHaveAttribute('data-territory-coverage', 'geography')
      await page.setViewportSize(viewport)
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(viewport.width)
  })

  test(`the main tabs stay in the same document at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    const tracks = tracksTab(page)
    const topics = page.getByRole('button', { name: '历史专题', exact: true })
    await expect(tracks).toBeVisible()
    const timeOrigin = await page.evaluate(() => performance.timeOrigin)
    const tabFrame = (await tracks.boundingBox())!
    const expectSteadyHeader = async () => {
      const box = (await tracks.boundingBox())!
      expect(Math.abs(box.x - tabFrame.x)).toBeLessThanOrEqual(1)
      expect(Math.abs(box.y - tabFrame.y)).toBeLessThanOrEqual(1)
    }
    const changedDocuments: string[] = []
    page.on('request', (request) => {
      if (request.isNavigationRequest() && request.frame() === page.mainFrame())
        changedDocuments.push(request.url())
    })
    await tracks.click()
    const search = page.getByRole('searchbox', { name: '搜索轨迹' })
    await expect(search).toBeVisible()
    await expectSteadyHeader()
    await topics.click()
    await expect(page.locator('.topic-directory')).toBeVisible()
    await expectSteadyHeader()
    await tracks.click()
    await expect(search).toBeVisible()
    await expectSteadyHeader()
    await mapTab(page).click()
    await expect(mapTab(page)).toHaveAttribute('aria-pressed', 'true')
    await expect(mainMap(page)).toHaveAttribute('data-rendered', 'true')
    await expectSteadyHeader()
    expect(await page.evaluate(() => performance.timeOrigin)).toBe(timeOrigin)
    expect(changedDocuments).toEqual([])
  })
}

test('old person track links keep the requested station on the main map', async ({ page }) => {
  await page.goto('/tracks/person-sushi/?route=life-sushi&stop=sushi-red-cliff')
  await expect(page).toHaveURL(/\/#/)
  await expect(mapTab(page)).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.journey-active-card h4')).toHaveText('在黄州游赤壁、写赤壁赋')
  await expectExploration(page, { journey: 'sushi', year: '1082', point: 'sushi-red-cliff' })
  await page.reload()
  await expect(mainMap(page)).toHaveAttribute('data-territory-coverage', 'geography')
  await expect(page.locator('.journey-active-card h4')).toHaveText('在黄州游赤壁、写赤壁赋')
})

test('station search lands on the exact activity and keeps the chosen map layer', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/tracks/')
  await page.getByRole('searchbox', { name: '搜索轨迹' }).fill('苏轼 黄州')
  await page.getByRole('link', { name: '在黄州游赤壁、写赤壁赋' }).click()
  const map = mainMap(page)
  await page.getByRole('button', { name: '显示疆域' }).click()
  await expect(map).toHaveAttribute('data-map-year', '1082')
  await expectExploration(page, { journey: 'sushi', point: 'sushi-red-cliff' })
  const territory = page.getByRole('button', { name: '显示疆域', exact: true })
  await territory.click()
  await expect(map).toHaveAttribute('data-territory-coverage', 'geography')
  await setSheet(page, 'reading')
  await page.locator('.journey-active-card').getByRole('button', { name: '上一站' }).click()
  await expectExploration(page, {
    journey: 'sushi',
    point: 'sushi-huangzhou',
    journeyLayer: null,
  })
  await page.reload()
  await expect(territory).toHaveAttribute('aria-pressed', 'false')
  await expect(map).toHaveAttribute('data-territory-coverage', 'geography')
  await page
    .locator('.journey-guide')
    .getByRole('button', { name: /乌台诗案中入狱/ })
    .click()
  await page.locator('.journey-active-card').getByRole('link', { name: '读开封档案' }).click()
  await expect(page.getByRole('link', { name: '看苏轼在汴京受审的记录' })).toBeVisible()
  await page.goBack()
  await expect(page.locator('.journey-active-card h4')).toHaveText('乌台诗案中入狱')
})

test('filters voyages at route level and links between the canal, its topic, and its event', async ({
  page,
}) => {
  await page.goto('/tracks/?category=voyages&period=1501-2000&region=%E5%8D%97%E4%BA%9A')
  await expect(page.getByRole('link', { name: '卡布拉尔经巴西赴印度' })).toBeVisible()
  await page.getByLabel('年代', { exact: true }).selectOption('1001-1500')
  await expect(page.getByRole('link', { name: '达·伽马船队首次印度航行' })).toBeVisible()
  await expect(page.getByRole('link', { name: '大航海', exact: true })).toHaveCount(0)

  await page.goto('/topics/rivers-and-cities/')
  await page.getByRole('link', { name: '在地图上看历代运河与漕运' }).click()
  await expect(page).toHaveURL(/tracks\/grand-canal\/$/)
  await expect(mainMap(page)).toHaveAttribute('data-track-lines-rendered', 'true')
  await expect(mainMap(page)).toHaveAttribute('data-track-arrows-rendered', 'false')
  await page.getByRole('button', { name: /^元代通惠河/ }).click()
  await page.getByRole('button', { name: '从第一站开始' }).click()
  await page.getByRole('link', { name: '读1293年通惠河建成' }).click()
  await expect(page.getByRole('heading', { name: '通惠河建成' })).toBeVisible()
  await page.getByRole('link', { name: '在地图上看粮船由通州进大都' }).click()
  await expect(page.locator('.track-detail-stop').getByRole('heading')).toContainText('通州')
  await page.getByRole('link', { name: '阅读专题', exact: true }).click()
  await expect(page.getByRole('link', { name: '在地图上看历代运河与漕运' })).toBeVisible()
})

test('shows shared Zheng He ports and narrows the Silk Road by period', async ({ page }) => {
  await page.goto('/tracks/zheng-he-voyages/')
  await page.getByRole('button', { name: '比较两条航线' }).click()
  const comparison = page.getByRole('table', { name: '两条航线对照' })
  await expect(
    comparison.getByRole('row', { name: /共同停靠/ }).getByRole('button', { name: '古里' }),
  ).toHaveCount(2)
  await comparison.getByRole('button', { name: /古里.*秩达.*默伽/ }).click()
  await expect(page.locator('.track-detail-stop').getByRole('heading')).toContainText('古里')
  await expect(page).toHaveURL(/route=zheng-mecca/)

  await page.goto('/tracks/silk-road/')
  await page.getByLabel('按时段看路网').selectOption('sogdian')
  const routes = page.locator('.track-workspace-routes')
  await expect(routes.getByRole('button', { name: /^粟特商路/ })).toBeVisible()
  await expect(routes.getByRole('button', { name: /^地中海到罗马/ })).toHaveCount(0)
  await expect(mainMap(page).locator('[data-route-id="silk-mediterranean"]')).toHaveCount(0)
  await page.reload()
  await expect(page.getByLabel('按时段看路网')).toHaveValue('sogdian')
})

test('a failed year request clears the previous boundaries while keeping the person record', async ({
  page,
}) => {
  await page.goto('/#person=sushi&journey=sushi&year=1057&point=sushi-exam&journeyLayer=year')
  const map = mainMap(page)
  await expect(map).toHaveAttribute('data-map-year', '1057')
  await expect(map.locator('.polity-label').filter({ hasText: /^北宋$/ })).toBeAttached()
  const slice = /\/data\/maps\/song\/6\.json$/
  await page.route(slice, (route) => route.abort())
  await page.getByLabel('选择行迹年份').selectOption('1082')
  await expect(page.locator('.journey-time-controls')).toContainText('疆域载入失败')
  await expect(map).toHaveAttribute('data-territory-coverage', 'pending')
  await expect(map.locator('.polity-label')).toHaveCount(0)
  await expect(page.locator('.journey-active-card h4')).toHaveText('在黄州游赤壁、写赤壁赋')
  await page.unroute(slice)
  await page.locator('.map-area').getByRole('button', { name: '重新加载', exact: true }).click()
  await expect(map).toHaveAttribute('data-map-year', '1082')
  await expect(map).toHaveAttribute('data-territory-coverage', 'historical')
})

test('serve the directory and cited stops on a direct static visit', async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false })
  await page.goto('/tracks/')
  await page.getByRole('link', { name: '大航海', exact: true }).click()
  await expect(page.getByRole('heading', { name: /首次环球航行/ })).toBeVisible()
  await expect(page.getByRole('link', { name: /皮加费塔/ }).first()).toHaveAttribute(
    'href',
    /^https:/,
  )
  await page.close()
})

test('branch at a Silk Road junction and continue from Antioch to Rome', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 850 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/tracks/silk-road/')
  const map = mainMap(page)
  await expect(map).toHaveAttribute('data-track-lines-rendered', 'true')
  await expect(map).toHaveAttribute('data-track-arrows-rendered', 'false')
  for (const viewport of [
    { width: 390, height: 844 },
    { width: 360, height: 780 },
  ]) {
    await page.setViewportSize(viewport)
    for (const name of ['罗马城', '长安', '广州'])
      await expect(
        map.locator('.history-track-label').filter({ hasText: new RegExp('^' + name + '$') }),
      ).toBeVisible()
  }
  await page.setViewportSize({ width: 1366, height: 850 })
  await page.getByRole('button', { name: '地中海与罗马', exact: true }).click()
  await expect(page).toHaveURL(/area=mediterranean/)
  const antioch = map.getByRole('button', { name: /^地图站点 安条克，交会路线/ })
  await antioch.focus()
  await page.keyboard.press('Enter')
  const hub = page.getByRole('dialog', { name: '此地经过的路线与记录' })
  await expect(hub.getByRole('button', { name: /木鹿至安条克/ })).toBeVisible()
  await hub.getByRole('button', { name: /地中海到罗马/ }).click()
  await expect(page.locator('.track-detail-stop').getByRole('heading')).toContainText('安条克')
  await expect(page).toHaveURL(/route=silk-mediterranean/)
  await expect(map).toHaveAttribute('data-territory-coverage', 'geography')
  await page.locator('.track-workspace-stops button').filter({ hasText: '罗马' }).last().click()
  await expect(page.locator('.track-detail-stop').getByRole('heading')).toContainText('罗马')
  await page.locator('.track-detail-stop summary').click()
  await expect(page.locator('.track-detail-stop .reference-list a').first()).toBeVisible()
})

test('the circumnavigation fits every stop across the date line on a phone', async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/tracks/age-of-exploration/?route=first-circumnavigation')
  const map = mainMap(page)
  await expect(map).toHaveAttribute('data-track-arrows-rendered', 'true')
  const marks = map.locator('.history-track-point')
  await expect(marks).toHaveCount(13)
  const viewport = (await map.boundingBox())!
  for (const mark of await marks.all()) {
    await expect(mark).toBeVisible()
    const box = (await mark.boundingBox())!
    expect(box.x).toBeGreaterThanOrEqual(viewport.x)
    expect(box.x + box.width).toBeLessThanOrEqual(viewport.x + viewport.width)
  }
  const depart = (await map.locator('[data-index="0"]').boundingBox())!
  const returned = (await map.locator('[data-index="12"]').boundingBox())!
  expect(depart.x - returned.x).toBeGreaterThan(viewport.width * 0.6)
  await page.screenshot({ path: info.outputPath('circumnavigation-in-atlas.png') })
  await page.getByRole('button', { name: '比较两条航线' }).click()
  await expect(page.getByRole('table', { name: '两条航线对照' })).toContainText('哥伦布')
  await expect(page).toHaveURL(/compare=columbus-first/)
  await expect(map.locator('canvas')).toHaveCount(1)
  const colors = await map
    .locator('.history-track-point')
    .evaluateAll((nodes) => [
      ...new Set(
        nodes.map((node) => (node as HTMLElement).style.getPropertyValue('--track-color')),
      ),
    ])
  expect(colors.length).toBe(2)
  await page.getByRole('button', { name: '结束对照' }).click()
  await expect(marks).toHaveCount(13)
})

test('a failed main basemap leaves the station and citations readable and can retry', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.route('**/data/land.geojson', (route) => route.abort())
  await page.goto('/tracks/zheng-he-voyages/?route=zheng-seventh')
  const mapError = page.locator('.map-error')
  await expect(mapError).toBeVisible()
  await page.getByRole('button', { name: '从第一站开始' }).click()
  await expect(page.locator('.track-detail-stop').getByRole('heading')).toContainText('龙湾')
  await page.locator('.track-detail-stop summary').click()
  await expect(page.locator('.track-detail-stop .reference-list a').first()).toBeVisible()
  await page.unroute('**/data/land.geojson')
  await mapError.getByRole('button', { name: '重新加载' }).click()
  await expect(mainMap(page)).toHaveAttribute('data-rendered', 'true')
  await expect(mapError).toHaveCount(0)
  await expect(page.locator('.track-detail-stop').getByRole('heading')).toContainText('龙湾')
})

test('distinguishes named voyages, recorded ports, and short station dates', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/tracks/?q=%E9%BA%A6%E5%93%B2%E4%BC%A6')
  const results = page.locator('.track-card')
  await expect(results.first()).toHaveAccessibleName('麦哲伦—埃尔卡诺：首次环球航行')
  await expect(results.nth(1)).toHaveAccessibleName('麦哲伦海峡')

  await page.goto('/tracks/')
  await page.getByRole('link', { name: '郑和下西洋', exact: true }).click()
  await expect(page.getByLabel('选择航次', { exact: true })).toBeInViewport()
  await expect(page.getByRole('heading', { name: '七次航行' })).toBeVisible()
  await expect(page.locator('.track-workspace-routes button')).toHaveCount(8)
  await page.getByRole('button', { name: /^郑和船队第五次/ }).click()
  await expect(mainMap(page)).toHaveAttribute('data-track-lines-rendered', 'false')
  await expect(mainMap(page).locator('.history-track-point')).toHaveCount(3)
  await page.getByRole('button', { name: '查看第一条地点记录' }).click()
  await expect(page.locator('.track-detail-stop').getByRole('heading')).toHaveText('阿丹 · 今亚丁')
  await page.getByText('本站出处', { exact: false }).click()
  await expect(page.getByRole('link', { name: /中国航海博物馆/ })).toBeVisible()

  await page.goto('/tracks/ganjin-crossing/')
  await expect(page.getByRole('link', { name: '读扬州备船记录' })).toBeVisible()
  await page.getByRole('button', { name: /^鉴真第六次东渡与赴奈良/ }).click()
  await page.getByRole('button', { name: /沿途各站 · 7 站/ }).click()
  await expect(page.locator('.track-workspace-stops small').nth(2)).toHaveText('754年')
  await page.locator('.track-workspace-stops button').nth(2).click()
  await expect(page.locator('.track-workspace-date-note')).toContainText('天平胜宝五年')
})

test('separates trade periods and compares canal transport', async ({ page }) => {
  await page.goto('/tracks/silk-road/?route=silk-south-china-sea&stop=silk-south-china-sea-malabar')
  const crossing = page.locator('.track-workspace-connections')
  await expect(crossing.getByRole('button', { name: /印度洋与红海.*不同时期/ })).toBeVisible()

  await page.goto('/tracks/')
  await page.getByRole('link', { name: '大运河与漕运', exact: true }).click()
  const panel = page.locator('.track-workspace-panel')
  await expect(panel.getByRole('heading').first()).toHaveText('运河分期')
  await panel.getByRole('button', { name: '收起历史资料' }).click()
  await page.getByRole('button', { name: '展开轨迹资料' }).click()
  await expect(panel.getByLabel('选择时期', { exact: true })).toBeInViewport()
  await expect(page.locator('.story-panel .panel-tabs')).toHaveCount(0)
  await page.getByLabel('选择时期', { exact: true }).selectOption('canal-yuan')
  await expect(mainMap(page).locator('[data-route-id="canal-ming-qing"]')).toHaveCount(0)
  await page.getByRole('button', { name: '比较两个时期' }).click()
  const table = page.getByRole('table', { name: '两期漕运对照' })
  await expect(table.getByRole('row', { name: /漕运与转运/ })).toContainText('积水潭')
  await page.getByLabel('时期二', { exact: true }).selectOption('canal-ming-qing')
  await expect(table).toContainText('明清京杭漕运')
})

test('Xu Xiake stages retain the filtered directory and approximate years keep terrain', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/tracks/')
  await page.getByRole('searchbox', { name: '搜索轨迹' }).fill('徐霞客西南游')
  await page.getByRole('link', { name: '徐霞客行迹', exact: true }).click()
  await page.getByRole('button', { name: /晚年西南游/ }).click()
  await expect(page.locator('.journey-active-card h4')).toHaveText('与静闻乘舟抵达无锡')
  await expect(page.getByRole('checkbox', { name: '显示后续记录' })).toBeChecked()
  await page.addInitScript(() => {
    if (
      (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming)?.type !==
      'reload'
    )
      return
    const state = { ...history.state }
    delete state.trackDirectory
    delete state.trackDirectoryScroll
    history.replaceState(state, '')
  })
  await page.reload()
  await page.getByRole('link', { name: '返回轨迹目录' }).click()
  await expect(page.getByRole('searchbox', { name: '搜索轨迹' })).toHaveValue('徐霞客西南游')

  await page.goto('/#person=simaqian&journey=simaqian&point=simaqian-kuaiji')
  await expect(mainMap(page)).toHaveAttribute('data-territory-coverage', 'geography')
  await expect(page.getByRole('button', { name: '显示疆域', exact: true })).toBeDisabled()
  await expect(page.locator('.journey-active-card .journey-location')).toContainText('约')
})

test('retains the directory query when a person link is followed before startup', async ({
  page,
}) => {
  await page.route(/\/assets\/index-[^/]+\.js$/, (route) => route.abort(), { times: 1 })
  await page.goto('/tracks/?q=' + encodeURIComponent('徐霞客西南游'))
  await expect(page.locator('.atlas-app')).toHaveCount(0)
  await page.getByRole('link', { name: '徐霞客行迹', exact: true }).click()
  await expect(mainMap(page)).toHaveAttribute('data-journey-overview', 'true')
  const back = page.getByRole('link', { name: '返回轨迹目录' })
  const directory = '/tracks/?q=' + encodeURIComponent('徐霞客西南游')
  await expect(back).toHaveAttribute('href', directory)
  await page.reload()
  await back.click()
  await expect(page.getByRole('searchbox', { name: '搜索轨迹' })).toHaveValue('徐霞客西南游')
})

test('compare the Cape voyages and follow the two episodes of Ibn Battuta', async ({ page }) => {
  await page.goto('/tracks/age-of-exploration/')
  await expect(page.locator('.track-workspace-routes button')).toHaveCount(7)
  await page.getByRole('button', { name: '比较两条航线' }).click()
  await expect(page.getByLabel('航线一')).toHaveValue('dias-cape')
  await expect(page.getByLabel('航线二')).toHaveValue('gama-outbound')
  await page.getByLabel('航线二').selectOption('cabot-atlantic')
  await expect(page.locator('.track-workspace-comparison')).toContainText('登陆点待考')
  await page.goto('/tracks/person-region-person-battuta/')
  await page.getByRole('button', { name: /首次赴麦加朝觐/ }).click()
  await expect(page.locator('.journey-active-card h4')).toHaveText('离开故乡赴麦加朝觐')
  await page.getByRole('button', { name: /撒哈拉与马里/ }).click()
  await expect(page.locator('.journey-active-card h4')).toHaveText('从锡吉勒马萨随商队出发')
})

for (const viewport of [
  { width: 1280, height: 850 },
  { width: 390, height: 844 },
]) {
  test.describe(`tea roads and galleons at ${viewport.width}px`, () => {
    test.use({ viewport, hasTouch: viewport.width === 390 })
    test('opens both trade corridors and follows their alternate routes', async ({ page }) => {
      await page.goto('/tracks/')
      // The static directory has a same-named link that is replaced on mount.
      // Start keyboard and touch navigation from the interactive directory.
      const teaRoad = page
        .locator('.track-directory')
        .getByRole('link', { name: '茶马古道', exact: true })
      await expect(teaRoad).toHaveAttribute('href', '/tracks/tea-horse-road/')
      if (viewport.width === 390) await teaRoad.tap()
      else await teaRoad.press('Enter')
      await expect(mainMap(page)).toHaveAttribute('data-track-lines-rendered', 'true')
      await page.getByRole('button', { name: /^大路 · 经荥经/ }).click()
      await page.getByRole('button', { name: '从第一站开始' }).click()
      await page.getByRole('button', { name: '下一站' }).click()
      await expect(page.locator('.track-detail-stop').getByRole('heading')).toContainText('荥经')
      await page.getByRole('button', { name: '查看其他路段' }).click()
      await page.getByRole('button', { name: /^小路 · 经飞仙关/ }).click()
      await page.getByRole('button', { name: '从第一站开始' }).click()
      await page.getByRole('button', { name: '下一站' }).click()
      await expect(page.locator('.track-detail-stop').getByRole('heading')).toContainText('飞仙关')
      await page.goto('/tracks/tea-horse-road/?route=tea-dali-markam&stop=tea-dali-markam-markam')
      const transfer = page.locator('.track-workspace-connections')
      await transfer.getByRole('button', { name: /川藏南路/ }).click()
      await expect(page.locator('.track-detail-stop').getByRole('heading')).toContainText('芒康')
      for (const place of ['左贡', '察雅', '昌都']) {
        await page.getByRole('button', { name: '下一站' }).click()
        await expect(page.locator('.track-detail-stop').getByRole('heading')).toContainText(place)
      }
      await transfer.getByRole('button', { name: /经那曲的草地路/ }).click()
      await page.getByRole('button', { name: '下一站' }).click()
      await expect(page.locator('.track-detail-stop').getByRole('heading')).toContainText('类乌齐')
      await page.getByRole('link', { name: '返回轨迹目录' }).click()
      await page.getByRole('link', { name: '马尼拉大帆船', exact: true }).click()
      await expect(mainMap(page)).toHaveAttribute('data-track-lines-rendered', 'true')
      const pacific = mainMap(page)
      const manila = pacific.getByRole('button', { name: /^地图站点 马尼拉湾/ })
      const acapulco = pacific.getByRole('button', { name: /^地图站点 阿卡普尔科/ })
      await expect
        .poll(async () => {
          const west = await manila.boundingBox()
          const east = await acapulco.boundingBox()
          return !!west && !!east && west.x < east.x
        })
        .toBe(true)
      await page.getByRole('button', { name: '比较两条航线' }).click()
      await expect(page.getByLabel('航线一')).toHaveValue('galleon-eastbound')
      await expect(page.getByLabel('航线二')).toHaveValue('galleon-westbound')
      await page.getByRole('button', { name: '从第一站开始' }).click()
      await expect(page.locator('.track-detail-stop').getByRole('heading')).toContainText(
        '马尼拉湾',
      )
      await page.goto(
        '/tracks/manila-galleons/?route=galleon-westbound&stop=galleon-westbound-guam',
      )
      await expect(page.locator('.track-detail-stop').getByRole('heading')).toContainText('关岛')
      await page.getByText(/^本站出处（/).click()
      await expect(page.locator('.track-detail-stop a[href*="guampedia"]')).toBeVisible()
    })
  })
}

for (const viewport of [
  { width: 1280, height: 850 },
  { width: 390, height: 844 },
]) {
  test.describe(`record to track and back at ${viewport.width}px`, () => {
    test.use({ viewport, hasTouch: viewport.width === 390 })
    for (const [kind, path, linkName] of [
      ['人物', '/people/zheng-he/', '比较郑和船队的远航'],
      ['事件', '/events/tonghui/', '在地图上看粮船由通州进大都'],
      ['地点', '/places/yangzhou/', '在漕运地图上看扬州'],
    ]) {
      test(`restores the ${kind} map reader after exploring a route`, async ({ page }, info) => {
        await page.emulateMedia({ reducedMotion: 'reduce' })
        await page.goto(path)
        await page.locator('[data-reader-map]').click()
        const map = mainMap(page)
        await expect(map).toHaveAttribute('data-rendered', 'true')
        const beforeZoom = (await explorationParams(page)).zoom
        await page.getByRole('button', { name: '缩小地图' }).click()
        await expect.poll(async () => (await explorationParams(page)).zoom).not.toBe(beforeZoom)
        await expect(map).toHaveAttribute('data-rendered', 'true')
        const { lng, lat, zoom, year } = await explorationParams(page)
        if (viewport.width === 390) await setSheet(page, 'reading')
        const reader = page.locator('#history-reading-content')
        const entry = reader.getByRole('link', { name: linkName })
        await entry.scrollIntoViewIfNeeded()
        await entry.focus()
        const top = await reader.evaluate((el) => el.scrollTop)
        const canvas = await map.elementHandle()
        await entry.press('Enter')
        await expect(mapTab(page)).toHaveAttribute('aria-pressed', 'true')
        await expect(page.locator('.story-panel .panel-tabs')).toHaveCount(0)
        if (kind === '地点') {
          const first = reader.locator('.track-workspace-panel > :first-child')
          await expect(first.getByRole('heading')).toContainText('扬州')
          await expect(first).toContainText('大运河与漕运 · 明清京杭漕运')
          await expect(first.getByRole('heading')).toBeInViewport()
          await page.screenshot({ path: info.outputPath('yangzhou-stop.png') })
        }
        await expect(reader.locator('.track-workspace-panel')).toBeVisible()
        expect(await canvas!.evaluate((el) => el.isConnected)).toBe(true)
        await expect(map).toHaveAttribute('data-track-lines-rendered', 'true')
        if (kind === '人物') await reader.getByRole('button', { name: /^郑和船队第七次/ }).click()
        await page.locator('.track-workspace-stepper button').last().click()
        let reading: Route | undefined
        if (kind === '事件') {
          await page.reload()
          // History wins whether another tab updated the local progress or none was saved.
          await page.evaluate(
            ({ key, compact }) => {
              if (compact) localStorage.removeItem(key)
              else localStorage.setItem(key, '199')
            },
            { key: 'time-atlas:record-position:' + path, compact: viewport.width === 390 },
          )
          await page.route('**' + path, (route) => {
            reading = route
          })
        }
        await page.getByRole('link', { name: '返回' + kind, exact: true }).click()
        await expect(page).toHaveURL(new RegExp(path + '$'))
        if (kind === '事件') {
          await expect(reader.locator('.reading-status')).toBeVisible()
          await expect.poll(() => Boolean(reading)).toBe(true)
          await reading!.continue()
          await expect(reader.locator('.reading-status')).toHaveCount(0)
        }
        await expect(entry).toBeInViewport()
        await expect(page.locator('.story-panel .panel-tabs button')).toHaveCount(4)
        await expect.poll(() => reader.evaluate((el) => el.scrollTop)).toBeCloseTo(top, 0)
        if (viewport.width === 390) {
          await expect(page.locator('.atlas-app')).toHaveAttribute('data-mobile-view', 'reading')
          await setSheet(page, 'split')
        }
        await expectExploration(page, { lng, lat, zoom, year })
        await expect(map).toHaveAttribute('data-rendered', 'true')
      })
    }
    test('returns to the standalone record and its scroll position', async ({ page }) => {
      await page.goto('/events/wutai-poetry/')
      const entry = page.getByRole('link', { name: '看苏轼被押往汴京受审的记录' })
      await entry.scrollIntoViewIfNeeded()
      const scroll = await page.evaluate(() => scrollY)
      const top = await entry.evaluate((el) => el.getBoundingClientRect().top)
      await entry.click()
      await expect(page.locator('.journey-active-card h4')).toHaveText('乌台诗案中入狱')
      await page.getByRole('link', { name: '返回事件', exact: true }).click()
      await expect(page.locator('[data-static-reader]')).toBeVisible()
      await expect(entry).toBeInViewport()
      await expect
        .poll(() => entry.evaluate((el) => el.getBoundingClientRect().top))
        .toBeCloseTo(top, 0)
      await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(scroll, 0)
    })
  })
}

test('a landscape reader can expand the route and return directly to the standalone place', async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 844, height: 390 })
  await page.goto('/places/yangzhou/')
  const entry = page.getByRole('link', { name: '在漕运地图上看扬州' })
  await entry.scrollIntoViewIfNeeded()
  const top = await entry.evaluate((el) => el.getBoundingClientRect().top)
  await entry.click()
  await expect(page.locator('.track-detail-stop').getByRole('heading')).toContainText('扬州')
  await setSheet(page, 'reading')
  await page.getByRole('button', { name: '比较两个时期' }).click()
  await expect(page.getByRole('table', { name: '两期漕运对照' })).toBeVisible()
  await setSheet(page, 'split')
  await expect(mainMap(page)).toHaveAttribute('data-track-lines-rendered', 'true')
  await page.screenshot({ path: info.outputPath('canal-landscape.png') })
  await page.reload()
  await page.getByRole('link', { name: '返回地点', exact: true }).click()
  await expect(page.locator('[data-static-reader]')).toBeVisible()
  await expect(entry).toBeInViewport()
  await expect
    .poll(() => entry.evaluate((el) => el.getBoundingClientRect().top))
    .toBeCloseTo(top, 0)
})

test('returns to the open chronology at the station that led to the map', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/people/su-shi/')
  const chronology = page.locator('.reader-body details').filter({ hasText: '条已核对行迹' })
  await chronology.locator('summary').click()
  const entry = chronology.locator('a[href*="point=sushi-red-cliff"]')
  await entry.scrollIntoViewIfNeeded()
  const top = await entry.evaluate((el) => el.getBoundingClientRect().top)
  await entry.click()
  await expect(page.locator('.journey-active-card h4')).toHaveText('在黄州游赤壁、写赤壁赋')
  await page.getByRole('link', { name: '返回人物', exact: true }).click()
  await expect(chronology).toHaveAttribute('open', '')
  await expect(entry).toBeInViewport()
  await expect
    .poll(() => entry.evaluate((el) => el.getBoundingClientRect().top))
    .toBeCloseTo(top, 0)
})

for (const width of [1440, 390]) {
  test(`return from Huangzhou to the same paragraph of a searched biography at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    const input = page.getByRole('combobox', { name: '搜索历史事件、人物或地名' })
    await input.fill('苏轼')
    await page.getByRole('option').first().click()
    await expect(page).toHaveURL('/people/su-shi/')
    if (width < 700) await setSheet(page, 'reading')
    // The catalog summary renders first. Measure the same full biography on both sides.
    const biography = page.locator('.person-biography')
    await expect(biography).toContainText('苏轼字子瞻')
    await expect(page.locator('.person-detail .reading-status')).toHaveCount(0)
    const button = page.locator('.person-trail-action')
    const panel = page.locator('.panel-scroll')
    await button.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
    const before = await panel.evaluate((el) => el.scrollTop)
    const top = await biography.evaluate((el) => el.getBoundingClientRect().top)
    expect(await page.locator('.atlas-app').evaluate((el) => el.scrollTop)).toBe(0)
    expect(before).toBeGreaterThan(0)
    await button.click()
    await expectSuShiOverview(page)
    if (width < 700) await setSheet(page, 'reading')
    await page.getByLabel('选择行迹地点').selectOption({ label: '黄州' })
    await expect(page.locator('.journey-active-card h4')).toHaveText('抵达黄州贬所')
    await page.goBack()
    await expect(page).toHaveURL('/people/su-shi/')
    await expect(button).toBeInViewport()
    await expect.poll(() => panel.evaluate((el) => el.scrollTop)).toBeCloseTo(before, 0)
    await expect
      .poll(() => biography.evaluate((el) => el.getBoundingClientRect().top))
      .toBeCloseTo(top, 0)
  })
}

for (const width of [1440, 390]) {
  test(`return to the place link after reloading a shared canal stop at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: async (url: string) => sessionStorage.setItem('copied-url', url) },
      })
    })
    await page.goto('/places/yangzhou/')
    await page.locator('[data-reader-map]').click()
    await expect(mainMap(page)).toHaveAttribute('data-rendered', 'true')
    if (width < 700) await setSheet(page, 'reading')
    const reader = page.locator('#history-reading-content')
    const link = reader.getByRole('link', { name: '在漕运地图上看扬州' })
    await expect(reader.locator('.reference-list .source-status')).toHaveCount(0)
    await link.scrollIntoViewIfNeeded()
    const top = await reader.evaluate((el) => el.scrollTop)
    expect(top).toBeGreaterThan(0)
    await link.click()
    const station = page
      .locator('.track-workspace-panel > :first-child')
      .getByRole('heading')
      .first()
    await expect(station).toContainText('扬州')
    await page.locator('.track-workspace-stepper button').last().click()
    await expect(station).toContainText('清江浦')
    const share = page.getByRole('button', { name: '分享此刻' })
    if (!(await share.isVisible())) await page.getByRole('button', { name: '更多操作' }).click()
    await share.click()
    const copied = await page.evaluate(() => sessionStorage.getItem('copied-url'))
    expect(copied).toBe(page.url())
    expect(new URL(copied!).searchParams.get('stop')).toBe('canal-ming-qing-qingjiang-shipyards')
    await page.reload()
    await expect(station).toContainText('清江浦')
    let held: Route | undefined
    await page.route(/reading-sources[^/]*\.json$/, (route) => {
      held = route
    })
    await page.getByRole('link', { name: '返回地点', exact: true }).click()
    await expect(page).toHaveURL(/\/places\/yangzhou\/$/)
    await expect(reader.locator('.reference-list .source-status')).toBeVisible()
    await expect.poll(() => Boolean(held)).toBe(true)
    await held!.continue()
    await expect(reader.locator('.reference-list .source-status')).toHaveCount(0)
    await expect(link).toBeInViewport()
    await expect.poll(() => reader.evaluate((el) => el.scrollTop)).toBeCloseTo(top, 0)
  })
}
