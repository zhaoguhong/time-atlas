import { expect, test, type Page } from '@playwright/test'
import { storyPath } from '../src/data/topic-stories'

const book = '/topics/xiangyang/'
const start = '/' + storyPath('xiangyang')
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const map = (page: Page) => page.locator('.story-map[data-region]')
const active = (page: Page) => page.locator('.story-section[data-current="true"]')
const slider = (page: Page) => page.getByRole('slider', { name: '地形剖面位置' })
async function jump(page: Page, n: number) {
  await page
    .locator('.story-track button')
    .nth(n - 1)
    .click()
  await expect(page.locator('.story-page')).toHaveAttribute('data-scene', String(n))
}

for (const viewport of [
  { width: 1366, height: 850 },
  { width: 390, height: 844 },
  { width: 320, height: 568 },
  { width: 568, height: 320 },
]) {
  test.describe('regional stories ' + viewport.width, () => {
    test.use({ viewport, hasTouch: viewport.width < 900, reducedMotion: 'reduce' })
    test('a choice in the article opens exactly the same crossing in the map story', async ({
      page,
    }) => {
      await page.goto(book + '#topic-activity')
      const lab = page.locator('#topic-activity')
      await expect(lab.locator('.twin-cities')).toBeInViewport()
      await lab.getByRole('button', { name: '只断浮桥' }).click()
      await expect(lab.getByRole('status')).toContainText('另找船只')
      await lab.getByRole('link', { name: '在地图纪录片中继续' }).click()
      await expect(page.locator('.story-page')).toHaveAttribute('data-scene', '2')
      await expect(button(page, '只断浮桥')).toHaveAttribute('aria-pressed', 'true')
      await expect(page.locator('.twin-cities')).toHaveAccessibleName(/只断浮桥/)
      await jump(page, 3)
      await button(page, '1134年 · 岳飞').click()
      await expect(active(page)).toContainText('邓州')
      await jump(page, 4)
      await button(page, '下游筑堡').click()
      await expect(map(page).locator('g[opacity="0.57"]')).toHaveCount(1)
      await jump(page, 5)
      await button(page, '东下遇阻').click()
      await expect(active(page).getByRole('status')).toContainText('龙尾洲')
      await jump(page, 6)
      await button(page, '樊城失守').click()
      await expect(page.locator('.twin-cities')).toHaveAccessibleName(/樊城失守/)
      await jump(page, 7)
      await button(page, '郢州').click()
      await expect(active(page).getByRole('status')).toContainText('绕过去')
      await button(page, '再看盆地剖面').click()
      await expect(slider(page)).toBeInViewport()
    })
    test('compare three campaigns inline, then restore the year and replay its approach', async ({
      page,
    }) => {
      const terrain: string[] = []
      page.on('request', (request) => {
        if (request.url().includes('sichuan-terrain.bin')) terrain.push(request.url())
      })
      await page.goto('/topics/sichuan/#topic-activity')
      const lab = page.locator('#topic-activity')
      await expect(lab.locator('.pass-comparison')).toBeInViewport()
      for (const [year, name] of [
        ['263', '邓艾'],
        ['965', '利州'],
        ['930', '赵廷隐'],
      ]) {
        await lab.getByRole('button', { name: year + '年' }).press('Enter')
        await expect(lab.getByRole('status')).toContainText(name)
        await expect(lab.getByRole('img')).toHaveAccessibleName(new RegExp(year + '.*' + name))
        const rect = lab.locator('svg.pass-comparison')
        const hidden = await rect.evaluate((el) => {
          const a = el.getBoundingClientRect()
          return [...el.querySelectorAll('text')].some((s) => {
            const b = s.getBoundingClientRect()
            return b.left < a.left || b.top < a.top || b.right > a.right || b.bottom > a.bottom
          })
        })
        expect(hidden).toBe(false)
      }
      expect(terrain).toHaveLength(0)
      await lab.getByRole('link', { name: /930年/ }).click()
      await expect(page.locator('.story-page')).toHaveAttribute('data-scene', '6')
      await expect(button(page, '930年')).toHaveAttribute('aria-pressed', 'true')
      await button(page, '重看930年的战局').click()
      await expect(page.locator('.story-page')).toHaveAttribute('data-scene', '4')
      await button(page, '赵廷隐回援').click()
      await expect(active(page).getByRole('status')).toContainText('剑州')
      await expect(map(page).locator('.route-pointer')).not.toHaveCount(0)
      await jump(page, 5)
      await button(page, '先到成都').click()
      await expect(active(page).getByRole('status')).toContainText('十多天')
      await jump(page, 3)
      await button(page, '成都请降').click()
      await expect(active(page).getByRole('status')).toContainText('诸葛瞻')
      await jump(page, 2)
      await button(page, '回兵成都').click()
      await expect(active(page).getByRole('status')).toContainText('荆州')
    })
    test('read the river diagram and follow its selected campaign into the six-scene story', async ({
      page,
    }) => {
      const grids: string[] = []
      page.on('request', (req) => {
        if (req.url().includes('plains-terrain.bin')) grids.push(req.url())
      })
      await page.goto('/topics/southward/#topic-activity')
      const lab = page.locator('#topic-activity')
      const diagram = lab.getByRole('img')
      await expect(diagram).toBeInViewport()
      const fight = lab.getByRole('button', { name: '船往哪边走' })
      for (const [label, before, after] of [
        ['208年 · 赤壁', '曹军', '火船'],
        ['280年 · 灭吴', '巴蜀', '王濬'],
        ['589年 · 灭陈', '换防', '采石'],
      ]) {
        await lab.getByRole('button', { name: label }).press('Enter')
        await lab.getByRole('button', { name: '交锋前' }).click()
        await expect(diagram).toHaveAccessibleName(new RegExp(label + '.*' + before))
        await expect(lab.getByRole('status')).toContainText(before)
        if (viewport.width < 900) await fight.tap()
        else await fight.click()
        await expect(diagram).toHaveAccessibleName(new RegExp(label + '.*' + after))
        await expect(lab.getByRole('status')).toContainText(after)
      }
      expect(grids).toHaveLength(0)
      await lab.getByRole('link', { name: /589年/ }).click()
      await expect(page.locator('.story-page')).toHaveAttribute('data-scene', '5')
      await expect(button(page, '589年 · 灭陈')).toHaveAttribute('aria-pressed', 'true')
      await expect(map(page)).toHaveAttribute('data-render', 'relief')
      expect(grids.length).toBeGreaterThan(0)
      await expect(map(page).locator('.stage-caption')).toContainText('两路隋军')
      await jump(page, 6)
      await button(page, '418年失关中').click()
      await expect(active(page).getByRole('status')).toContainText('青泥')
      await button(page, '1368年向北').click()
      await expect(active(page).getByRole('status')).toContainText('直沽')
      await button(page, '再看王濬的船往哪边走').click()
      await expect(button(page, '280年 · 灭吴')).toHaveAttribute('aria-pressed', 'true')
      await expect(map(page).locator('.story-line-draw')).toHaveCount(3)
      await jump(page, 4)
      await button(page, '河阳备马').click()
      await expect(active(page).getByRole('status')).toContainText('洛阳')
      await jump(page, 3)
      await button(page, '襄阳积粮').click()
      await expect(active(page).getByRole('status')).toContainText('羊祜')
    })
    test('six prefectures preserve their positions and scale areas by registered households or county totals', async ({
      page,
    }) => {
      await page.goto('/' + storyPath('southward') + '#scene=2')
      await expect(map(page)).toHaveAttribute('data-render', 'relief')
      const circles = map(page).locator('.story-quantity')
      await expect(circles).toHaveCount(6)
      const read = () =>
        circles.evaluateAll((els) =>
          els.map((el) => ['cx', 'cy', 'r'].map((k) => Number(el.getAttribute(k)))),
        )
      const initial = await read()
      const ratio = (list: number[][], a: number, b: number) => (list[a][2] / list[b][2]) ** 2
      expect(ratio(initial, 0, 1)).toBeCloseTo(114400 / 51500, 4)
      await button(page, '查看丹阳郡').press('Enter')
      await expect(map(page).locator('.stage-caption')).toContainText('51,500 户')
      await button(page, '所辖县数').click()
      const changed = await read()
      expect(changed.map((row) => row.slice(0, 2))).toEqual(initial.map((row) => row.slice(0, 2)))
      expect(ratio(changed, 0, 1)).toBeCloseTo(12 / 11, 4)
      expect(ratio(changed, 1, 3)).toBe(1)
      await active(page)
        .getByRole('button', { name: /广陵郡.*8 县/ })
        .click()
      await expect(button(page, '查看广陵郡')).toHaveAttribute('aria-pressed', 'true')
      await button(page, '分享当前一幕').click()
      const url = await page.getByLabel('分享链接').inputValue()
      expect(url).toContain('measure=1')
      await page.goto('/' + storyPath('sichuan'))
      await page.goto(url)
      await expect(button(page, '所辖县数')).toHaveAttribute('aria-pressed', 'true')
      await expect(map(page).locator('.stage-caption')).toContainText('广陵郡')
      await button(page, '登记户数').click()
      await expect(map(page).locator('.stage-caption')).toContainText('8,800 户')
      await map(page).getByRole('button', { name: /郡名/ }).click()
      await page.getByRole('dialog').getByRole('button', { name: '吴郡' }).click()
      await expect(map(page).locator('.stage-caption')).toContainText('25,000 户')
      await expect(page.getByRole('dialog')).not.toBeVisible()
    })
    for (const [story, open] of [
      ['southward', '看穿过秦岭的地形剖面'],
      ['sichuan', '看岷山到成都的地形剖面'],
      ['xiangyang', '看盆地东西的地形剖面'],
      ['silk-road', '看张掖南北的地形剖面'],
    ] as const) {
      test(
        'mobile and desktop profile, cursor, sharing and theme in ' + story,
        async ({ page }) => {
          await page.goto('/' + storyPath(story))
          await expect(map(page)).toHaveAttribute('data-render', 'relief')
          await button(page, open).click()
          await expect(slider(page)).toBeVisible()
          const marker = map(page).locator('.terrain-trace circle')
          await slider(page).press('Home')
          await expect(slider(page)).toHaveValue('0')
          await expect(slider(page)).toHaveAttribute(
            'aria-valuetext',
            /距起点约 0 公里，海拔约 [0-9]+ 米/,
          )
          const before = await marker.boundingBox()
          await slider(page).press('End')
          await expect(slider(page)).toHaveValue('100')
          await expect(marker).toBeInViewport()
          const after = await marker.boundingBox()
          expect(Math.hypot(after!.x - before!.x, after!.y - before!.y)).toBeGreaterThan(35)
          await button(page, '放大画面').click()
          await expect(slider(page)).toBeInViewport()
          const bar = await slider(page).boundingBox()
          const x = bar!.x + bar!.width * 0.28,
            y = bar!.y + bar!.height / 2
          if (viewport.width < 900) await page.touchscreen.tap(x, y)
          else await page.mouse.click(x, y)
          await expect
            .poll(async () => Math.abs(Number(await slider(page).inputValue()) - 28))
            .toBeLessThan(4)
          const current = await slider(page).inputValue()
          await button(page, '退出大图').click()
          await button(page, '俯视路线').click()
          await expect(slider(page)).toHaveValue(current)
          await button(page, '分享当前一幕').click()
          const url = await page.getByLabel('分享链接').inputValue()
          expect(url).toContain('position=' + current)
          await page.goto(start + '#scene=2')
          await expect(page.locator('.story-page')).toHaveAttribute('data-scene', '2')
          await page.goto(url)
          await expect(slider(page)).toHaveValue(current)
          await expect(button(page, '俯视路线')).toHaveAttribute('aria-pressed', 'true')
          await button(page, '收起地形剖面').click()
          await expect(slider(page)).toHaveCount(0)
          expect(await page.evaluate(() => document.body.scrollWidth)).toBeLessThanOrEqual(
            viewport.width,
          )
        },
      )
    }
  })
}

test('the same Qinling profile point keeps its height across viewports and projections', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/topics/southward/explore/#focus=2&profile=1&position=42&scene=1')
  await expect(map(page)).toHaveAttribute('data-render', 'relief')
  await expect(slider(page)).toHaveAttribute('aria-valuetext', /海拔约 2100 米/)
  const reading = await slider(page).getAttribute('aria-valuetext')
  for (const [width, height] of [
    [390, 844],
    [844, 390],
    [375, 667],
    [1366, 850],
  ]) {
    await page.setViewportSize({ width, height })
    await button(page, '俯视路线').click()
    await expect(slider(page)).toHaveValue('42')
    await expect(slider(page)).toHaveAttribute('aria-valuetext', reading!)
  }
})

test('a second mesh loads only on approach and keeps the same anchors after zooming back out', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const hits: string[] = []
  page.on('request', (r) => {
    if (r.url().endsWith('/central-terrain.bin')) hits.push(r.url())
  })
  await page.goto('/topics/southward/explore/')
  await expect(map(page)).toHaveAttribute('data-render', 'relief')
  await expect(map(page)).toHaveAttribute('data-terrain', 'plains')
  expect(hits).toHaveLength(0)
  const pin = map(page).locator('.story-pin').first()
  const location = await pin.boundingBox()
  await jump(page, 5)
  await expect(map(page)).toHaveAttribute('data-terrain', 'central')
  await expect(map(page).locator('canvas:visible')).toHaveCount(1)
  await expect(map(page).locator('.route-pointer')).toHaveCount(1)
  await button(page, '589年 · 灭陈').click()
  await expect(map(page)).toContainText('采石')
  await expect(map(page)).toContainText('京口')
  await expect(map(page)).toContainText('横江→采石')
  await button(page, '放大地图').click()
  await expect(map(page)).toHaveAttribute('data-terrain', 'central')
  await expect(map(page).locator('.route-pointer')).toHaveCount(2)
  await expect(map(page).locator('.story-pin')).toHaveCount(5)
  for (const name of ['横江', '采石', '广陵', '京口', '建康'])
    await expect(map(page).getByText(name, { exact: true })).toBeInViewport()
  await jump(page, 1)
  await expect(map(page)).toHaveAttribute('data-terrain', 'plains')
  await expect(map(page).locator('canvas:visible')).toHaveCount(1)
  expect(await pin.boundingBox()).toEqual(location)
  await jump(page, 4)
  await button(page, '河阳备马').click()
  await expect(map(page)).toHaveAttribute('data-terrain', 'central')
  expect(hits).toHaveLength(1)
})
test('a failed inset keeps the wide map, the profile and the selected year', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  let failed = 0
  await page.route('**/central-terrain.bin', (route) => {
    failed++
    return route.abort()
  })
  await page.goto('/topics/southward/explore/#scene=5&campaign=2')
  await expect.poll(() => failed).toBe(1)
  await expect(map(page)).toHaveAttribute('data-render', 'relief')
  await expect(map(page)).toHaveAttribute('data-terrain', 'plains')
  await expect(button(page, '589年 · 灭陈')).toHaveAttribute('aria-pressed', 'true')
  await jump(page, 1)
  await button(page, '看穿过秦岭的地形剖面').click()
  await expect(slider(page)).toBeVisible()
  await expect(map(page)).toHaveAttribute('data-terrain', 'plains')
})
test('a phone without WebGL can still inspect heights and share its selection', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value: function (this: HTMLCanvasElement, type: string, ...settings: unknown[]) {
        return type.includes('webgl') ? null : Reflect.apply(get, this, [type, ...settings])
      },
    })
  })
  await page.goto('/topics/sichuan/explore/#scene=1&profile=1&position=17')
  await expect(map(page)).toHaveAttribute('data-render', 'plane')
  await expect(slider(page)).toHaveValue('17')
  await expect(map(page).locator('.story-relief image').first()).toBeVisible()
  await slider(page).press('ArrowRight')
  await expect(slider(page)).toHaveValue('18')
  await expect(button(page, '重试立体')).toBeInViewport()
  await button(page, '分享当前一幕').click()
  await expect(page.getByLabel('分享链接')).toHaveValue(/position=18/)
})

test('a missing height grid leaves the flat map readable and retry restores the same profile', async ({
  page,
}) => {
  let fail = true
  await page.route('**/xiangyang-terrain.bin', (route) => (fail ? route.abort() : route.continue()))
  await page.goto(start + '#scene=1&profile=1&position=68')
  await expect(map(page)).toHaveAttribute('data-render', 'plane')
  await expect(map(page)).toContainText('剖面数据暂不可用')
  await expect(map(page).locator('svg image').first()).toBeVisible()
  fail = false
  await button(page, '重试立体').click()
  await expect(map(page)).toHaveAttribute('data-render', 'relief')
  await expect(slider(page)).toHaveValue('68')
})
