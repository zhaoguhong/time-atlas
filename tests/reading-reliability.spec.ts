import { expect, test, type Page, type Route } from '@playwright/test'
import { setSheet } from './mobile-sheet-helpers'
import {
  articleGuides as tours,
  explorationParams,
  isReadingRequest,
  recordPath,
  reloadExploration,
} from './reading-url-helpers'

for (const width of [1440, 390]) {
  test(`a stalled article times out and retries without losing the selection at ${width}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.clock.install({ time: new Date('2026-11-03T00:00:00Z') })
    await page.clock.pauseAt(new Date('2026-11-03T00:00:01Z'))
    let held: Route | undefined
    const selector = /\/(?:events\/world-newton\/|data\/reading\/events\/.*)$/
    const isNewton = (request: Parameters<typeof isReadingRequest>[0]) =>
      isReadingRequest(request, 'events', 'world-newton')
    await page.route(selector, (route) => {
      if (isNewton(route.request())) held = route
      else return route.continue()
    })
    const requested = page.waitForRequest(isNewton)
    await page.goto('/#visual=pillar&year=1687&event=world-newton')
    await requested
    if (width < 700) await setSheet(page, 'reading')
    await expect(page.locator('.reading-status')).toContainText('正在加载')
    const address = page.url()
    await page.clock.fastForward(20_001)
    await expect(page.locator('.reading-status')).toContainText('正文暂未加载')
    await expect(page.locator('.event-detail > .detail-lead')).toContainText('牛顿')
    await page.unroute(selector)
    await held?.abort().catch(() => {})
    await page.clock.resume()
    await page.getByRole('button', { name: '重新加载正文', exact: true }).click()
    await expect(page.locator('.event-article')).toContainText('哈雷')
    await expect(page.locator('.reading-status')).toHaveCount(0)
    await expect(page).toHaveURL(address)
  })

  test(`recent topic reading resumes its saved event rather than a stale chapter number at ${width}`, async ({
    page,
  }) => {
    const topic = tours.find((item) => item.id === 'constitutions-rights-and-participation')!
    const eventId = 'modern-cedaw'
    const chapter = topic.steps.indexOf(eventId)
    expect(chapter).toBeGreaterThan(0)
    await page.setViewportSize({ width, height: 900 })
    await page.addInitScript(
      ({ topicId, name, eventId }) => {
        localStorage.setItem(
          'time-atlas:reading:v2',
          JSON.stringify({
            topics: { [topicId]: { lastEventId: eventId, readEventIds: [eventId] } },
            recent: [{ key: `topic:${topicId}`, title: name, hash: `#tour=${topicId}&step=0` }],
          }),
        )
      },
      { topicId: topic.id, name: topic.name, eventId },
    )
    await page.goto('/#visual=pillar&year=750&view=tours')
    if (width < 700) await setSheet(page, 'reading')
    await page.locator('.topic-directory-resume button').click()
    await expect(page.locator('.topic-introduction h1')).toHaveText(topic.name)
    await page.getByRole('button', { name: `继续第 ${chapter + 1} 则史事`, exact: true }).click()
    await expect(page).toHaveURL(recordPath('events', eventId))
    await expect(page.locator('.topic-chapter-context')).toContainText(`第 ${chapter + 1} /`)
    await expect(
      page.getByRole('button', { name: '本章已读 · 取消标记', exact: true }),
    ).toHaveAttribute('aria-pressed', 'true')
    await expect(page.locator('.pillar-stage')).toHaveAttribute('data-year', '1979')
  })

  test(`topic links prefer the event ID over a stale chapter number after reload at ${width}`, async ({
    page,
  }) => {
    const topic = tours.find((item) => item.id === 'constitutions-rights-and-participation')!
    const eventId = 'modern-cedaw'
    const chapter = topic.steps.indexOf(eventId)
    await page.setViewportSize({ width, height: 900 })
    await page.goto(`/#visual=pillar&tour=${topic.id}&step=0&event=${eventId}`)
    if (width < 700) await setSheet(page, 'reading')
    await expect(page.locator('.topic-chapter-context')).toContainText(`第 ${chapter + 1} /`)
    await expect(page.locator('.pillar-stage')).toHaveAttribute('data-year', '1979')
    await page.getByRole('button', { name: '标记本章已读', exact: true }).click()
    await reloadExploration(page)
    if (width < 700) await setSheet(page, 'reading')
    await expect(page.locator('.topic-chapter-context')).toContainText(`第 ${chapter + 1} /`)
    await expect(
      page.getByRole('button', { name: '本章已读 · 取消标记', exact: true }),
    ).toHaveAttribute('aria-pressed', 'true')
  })
}

async function holdMapRequest(page: Page, layer: 'land' | 'territories', year: number) {
  const path = layer === 'land' ? '**/data/land.geojson' : '**/data/maps/**'
  // Pause before navigation. On a busy renderer, computing Date.now() in one
  // task and pausing the clock in a later task can otherwise jump into the past.
  await page.clock.install({ time: new Date('2026-11-03T00:00:00Z') })
  await page.clock.pauseAt(new Date('2026-11-03T01:00:00Z'))
  let held: Route | undefined
  await page.route(path, (route) => {
    held = route
  })
  await page.goto('/#year=' + year)
  // Advance the lazy React mount and MapLibre's initial frames. Wait for
  // the other layer to finish so its deadline cannot satisfy this assertion.
  await expect
    .poll(async () => {
      await page.clock.fastForward(100)
      if (!held) return false
      return layer === 'land'
        ? (await page.locator('.map-canvas').getAttribute('data-map-year')) === String(year)
        : await page.locator('.map-status').filter({ hasText: '正在展开这一年的山河…' }).isVisible()
    })
    .toBe(true)
  await page.clock.fastForward(30_001)
  return async () => {
    await page.unroute(path)
    await held?.abort().catch(() => {})
    await page.clock.resume()
  }
}

test('a stalled map slice exposes recovery and renders after retry', async ({ page }) => {
  const release = await holdMapRequest(page, 'territories', 230)
  await expect(page.locator('.map-error')).toBeVisible()
  await expect(page.locator('.map-error')).toContainText('230年疆域暂未载入')
  await release()
  await page.locator('.map-error').getByRole('button', { name: '重新加载', exact: true }).click()
  await expect(page.locator('.map-error')).toHaveCount(0)
  await expect(page.locator('.map-canvas')).toHaveAttribute('data-rendered', 'true')
})

test('a delayed year is explicitly dated, then a broken slice clears stale borders and retries in place', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/#year=741')
  const map = page.locator('.map-canvas')
  const canvas = await map.locator('canvas').elementHandle()
  const tang = map.getByRole('button', { name: '查看唐朝疆域资料' })
  await expect(map).toHaveAttribute('data-rendered', 'true')
  await expect(tang).toBeVisible()
  const slice = /\/data\/maps\/song\/6\.json$/
  let intercepted!: (route: Route) => void
  const blocked = new Promise<Route>((resolve) => {
    intercepted = resolve
  })
  await page.route(slice, (route) => intercepted(route))
  await page.getByRole('button', { name: /跳转年份/ }).click()
  const input = page.getByRole('spinbutton', { name: '输入历史年份' })
  await input.fill('1082')
  await input.press('Enter')
  const held = await blocked
  await expect(page.locator('.map-status')).toContainText('正在载入1082年，疆域仍为741年')
  await expect(tang).toBeDisabled()
  await expect(map).toHaveAttribute('data-map-year', '741')
  await expect(page.locator('.map-legend button')).toHaveCount(0)
  await held.fulfill({ json: { type: 'FeatureCollection' } })
  const error = page.locator('.map-error')
  await expect(error).toContainText('1082年疆域暂未载入')
  await expect(map.locator('.polity-label')).toHaveCount(0)
  expect(await map.getAttribute('data-map-year')).toBeNull()
  await expect(page.locator('.canvas-error')).toHaveCount(0)
  await page.unroute(slice)
  await error.getByRole('button', { name: '重新加载' }).click()
  await expect(map).toHaveAttribute('data-map-year', '1082')
  await expect(map).toHaveAttribute('data-rendered', 'true')
  await expect(map.getByRole('button', { name: '查看北宋疆域资料' })).toBeEnabled()
  expect(await canvas!.evaluate((node) => node.isConnected)).toBe(true)
  await expect(error).toHaveCount(0)
})

test('a stalled geographic base layer can be restarted on a short phone screen', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 667 })
  const release = await holdMapRequest(page, 'land', 741)
  const error = page.locator('.map-error')
  await expect(error).toContainText('地理底图载入超时')
  const retry = error.getByRole('button', { name: '重新加载' })
  await expect(retry).toBeInViewport({ ratio: 1 })
  await release()
  await retry.click()
  await expect(page.locator('.map-canvas')).toHaveAttribute('data-rendered', 'true')
  await expect(error).toHaveCount(0)
})

test('losing the active WebGL context releases the canvas and resumes at the same year', async ({
  page,
}) => {
  await page.setViewportSize({ width: 844, height: 390 })
  await page.goto('/#year=1082&lng=114&lat=30&zoom=4')
  const map = page.locator('.map-canvas')
  await expect(map).toHaveAttribute('data-rendered', 'true')
  const url = page.url()
  const camera = await explorationParams(page)
  await map.locator('canvas').evaluate((canvas) => {
    if (!(canvas instanceof HTMLCanvasElement)) throw new Error('Missing map canvas')
    const extension = canvas.getContext('webgl2')?.getExtension('WEBGL_lose_context')
    if (!extension) throw new Error('Browser does not offer WEBGL_lose_context')
    extension.loseContext()
  })
  const error = page.locator('.map-error')
  await expect(error).toContainText('地图显示已中断')
  await expect(map.locator('canvas')).toHaveCount(0)
  await error.getByRole('button', { name: '重新加载' }).click()
  await expect(map).toHaveAttribute('data-map-year', '1082')
  await expect(map).toHaveAttribute('data-rendered', 'true')
  await expect(map.locator('canvas')).toHaveCount(1)
  await expect(page).toHaveURL(url)
  expect(await explorationParams(page)).toEqual(camera)
})

test('a truncated catalog can retry in place before mounting the map', async ({ page }) => {
  await page.route(
    '**/reading-catalog-*.json',
    (route) => route.fulfill({ json: { events: { id: ['x'], year: [] }, people: { id: [] } } }),
    { times: 1 },
  )
  await page.goto('/')
  await page.locator('[data-atlas-retry]').click()
  await expect(page.locator('.map-canvas')).toHaveAttribute('data-rendered', 'true')
  await expect(page.locator('[data-atlas-retry]')).toHaveCount(0)
})

test('a large map list keeps its full count and page when reloading and returning', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/#year=1850&range=-10000,1912')
  const panel = page.locator('.events-panel')
  const cards = panel.locator('.event-card')
  await expect(cards).toHaveCount(40)
  const count = parseInt(await panel.locator('.event-list-heading span').innerText())
  expect(count).toBeGreaterThan(1000)
  const first = await cards.first().getAttribute('href')
  await panel.getByRole('button', { name: '下一页' }).click()
  await expect(cards.first()).toBeFocused()
  const next = await cards.first().getAttribute('href')
  expect(next).not.toBe(first)
  await page.reload()
  await expect(cards.first()).toHaveAttribute('href', next!)
  await expect(panel.locator('.pillar-list-pages')).toContainText('41–80 / ' + count)
  await cards.nth(2).click()
  await expect(page.locator('.event-detail h2')).toBeVisible()
  await page.goBack()
  await expect(cards.first()).toHaveAttribute('href', next!)
  await panel.getByRole('button', { name: '上一页' }).click()
  await expect(cards.first()).toHaveAttribute('href', first!)
  const layers = page.locator('.layers-button')
  await layers.click()
  await page.locator('.layers-popover [role=switch]').first().focus()
  await page.keyboard.press('Escape')
  await expect(layers).toBeFocused()
  await expect(layers).toHaveAttribute('aria-expanded', 'false')
})

test('retrying WebGL preserves a manually adjusted event camera', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#year=-138&event=zhangqian')
  const map = page.locator('.map-canvas')
  const zoom = async () => Number((await explorationParams(page)).zoom)
  await expect(map).toHaveAttribute('data-rendered', 'true')
  await expect.poll(zoom).toBeGreaterThan(4)
  const original = await zoom()
  await page.getByRole('button', { name: '放大地图', exact: true }).click()
  await expect.poll(zoom).toBeGreaterThan(original + 0.9)
  await expect(map).toHaveAttribute('data-rendered', 'true')
  const url = page.url()
  const camera = await explorationParams(page)
  await map.locator('canvas').evaluate((canvas) => {
    if (!(canvas instanceof HTMLCanvasElement)) throw new Error('Missing map canvas')
    const extension = canvas.getContext('webgl2')?.getExtension('WEBGL_lose_context')
    if (!extension) throw new Error('Browser does not offer WEBGL_lose_context')
    extension.loseContext()
  })
  await page.locator('.map-error').getByRole('button', { name: '重新加载' }).click()
  await expect(map).toHaveAttribute('data-rendered', 'true')
  await expect(map).toHaveAttribute('data-map-year', '-138')
  expect(page.url()).toBe(url)
  expect(await explorationParams(page)).toEqual(camera)
})

test('changing filters in pillar settings restarts the sidebar on the first page', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/#visual=pillar&year=1200&range=1,1912&category=战争')
  const pages = page.locator('.events-panel .pillar-list-pages')
  await pages.getByRole('button', { name: '下一页' }).click()
  await expect(pages).toContainText('41–80 /')
  await page.getByRole('button', { name: '时空柱筛选与设置', exact: true }).click()
  const filter = page.getByLabel('时空柱事件类别', { exact: true })
  await expect(filter).toHaveValue('战争')
  await filter.selectOption('全部')
  await expect(filter).toHaveValue('全部')
  await expect(pages.getByRole('button', { name: '上一页' })).toBeDisabled()
  await expect(pages.locator('span')).toHaveText(/^1–40 \/ \d+$/)
})

test('the resume link leaves the expanded mobile sheet handle reachable', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/people/su-shi/')
  await expect(page.locator('.reader-body h1')).toHaveText('苏轼')
  await page.goto('/')
  const link = page.locator('.home-resume')
  await expect(link).toBeVisible()
  await setSheet(page, 'reading')
  const handle = page.getByRole('button', { name: '调整资料面板高度' })
  expect(
    await handle.evaluate((el) => {
      const { x, y, width, height } = el.getBoundingClientRect()
      return el.contains(document.elementFromPoint(x + width / 2, y + height / 2))
    }),
  ).toBe(true)
  await expect(link).toBeHidden()
  await setSheet(page, 'split')
  await expect(link).toBeVisible()
  await page.goto('/#year=-1800')
  await expect(page.locator('.early-map-note')).toBeVisible()
  await expect(link).toBeHidden()
})

test('a modern overview stays available without a nonexistent period course', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/#visual=pillar&year=1969&side=compare')
  const brief = page.locator('.period-brief')
  const overview = brief.getByRole('button', { name: /概览/ })
  await expect(overview).toBeVisible()
  await expect(brief.getByRole('button', { name: '从开篇学习' })).toHaveCount(0)
  await overview.click()
  await expect(page.getByText('怎样沿着事件、人物与思想阅读20世纪？')).toBeVisible()
})
