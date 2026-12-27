import { expect, test, type Page } from '@playwright/test'

const pagePath = '/topics/marching-army/'
const url = pagePath + 'explore/'
const map = (p: Page) => p.locator('.march-map')
const section = (p: Page) => p.locator('.story-section[data-current=true]')
const control = (p: Page, name: string) => p.getByRole('button', { name, exact: true })
const choice = (p: Page, name: string) => section(p).getByRole('button', { name, exact: true })
async function go(page: Page, num: number) {
  await page
    .locator('.story-track button')
    .nth(num - 1)
    .click()
  await expect(page.locator('.story-page')).toHaveAttribute('data-scene', String(num))
  await expect
    .poll(() =>
      section(page).evaluate((el) =>
        Math.abs(el.getBoundingClientRect().top - el.parentElement!.getBoundingClientRect().top),
      ),
    )
    .toBeLessThanOrEqual(1)
}

for (const viewport of [
  { width: 1280, height: 820 },
  { width: 390, height: 844 },
  { width: 320, height: 568 },
  { width: 844, height: 390 },
]) {
  test.describe('Qinling ' + viewport.width, () => {
    test.use({ viewport, hasTouch: viewport.width < 900, reducedMotion: 'reduce' })
    test('relief and elevation profile stay in sync through changes of scale and orientation', async ({
      page,
    }) => {
      await page.goto(url)
      await expect(map(page)).toHaveAttribute('data-render', 'relief')
      await expect(map(page).locator('canvas')).toBeVisible()
      expect(
        await map(page)
          .locator('canvas')
          .evaluate(
            (el: HTMLCanvasElement) => el.width >= el.clientWidth && el.height >= el.clientHeight,
          ),
      ).toBe(true)
      await expect(map(page)).toContainText('全程约 265 公里')
      await expect(section(page)).toContainText('96 吨')
      await expect(control(page, '在剖面查看五丈原')).toHaveText('五丈原')
      await control(page, '在剖面查看江口').click()
      const distance = page.getByRole('slider', { name: '地形剖面里程' })
      await expect(distance).toHaveValue('111')
      await expect(map(page).locator('.march-profile b')).toHaveText('江口')
      await choice(page, '五里坡').click()
      await expect(distance).toHaveValue('203')
      await expect(distance).toHaveAttribute('aria-valuetext', /1700 米/)
      await distance.press('End')
      await expect(map(page).locator('.march-profile b')).toHaveText('五丈原')
      await distance.press('Home')
      await expect(map(page).locator('.march-profile b')).toHaveText('汉中')
      await control(page, '切换俯视地图').click()
      await expect(map(page)).toHaveAttribute('data-flat', 'true')
      await control(page, '切换立体地形').click()
      await control(page, '放大画面').click()
      await expect(page.locator('.story-page')).toHaveAttribute('data-expanded', 'true')
      await expect
        .poll(() =>
          map(page).evaluate((el) => {
            const overlay = el.querySelector('.march-trace')!
            return (
              Number(overlay.getAttribute('width')) === el.clientWidth &&
              Number(overlay.getAttribute('height')) === el.clientHeight
            )
          }),
        )
        .toBe(true)
      const line = map(page).locator('.march-trace polyline').last()
      const before = await line.getAttribute('points')
      for (const name of ['放大地图', '旋转地图', '改变俯角']) await control(page, name).click()
      await expect.poll(() => line.getAttribute('points')).not.toBe(before)
      const pan = await map(page).locator('.march-trace').boundingBox()
      const fromX = pan!.x + pan!.width * 0.38,
        fromY = pan!.y + pan!.height * 0.4
      const beforePan = await line.getAttribute('points')
      await page.mouse.move(fromX, fromY)
      await page.mouse.down()
      await page.mouse.move(fromX + 32, fromY + 12, { steps: 4 })
      await page.mouse.up()
      await expect.poll(() => line.getAttribute('points')).not.toBe(beforePan)
      await control(page, '复位地图').click()
      await expect(line).toHaveAttribute('points', before!)
      await page.keyboard.press('Escape')
      await expect(control(page, '放大画面')).toBeVisible()
      await expect(distance).toHaveValue('0')
    })
    test('change a force, share a march and account for the last day of grain', async ({
      page,
    }) => {
      await page.goto(url)
      await choice(page, '直接调兵运粮').click()
      const active = section(page)
      await expect(active).toContainText('离五丈原还差约 26 公里')
      await expect(map(page)).toContainText('239 公里')
      const day = page.getByRole('slider', { name: '行军日次' })
      await expect(day).toHaveValue('14')
      await control(page, '前一天').click()
      await expect(day).toHaveValue('13')
      await control(page, '后一天').click()
      await expect(map(page)).toContainText('余 56 吨')
      await day.press('Home')
      await expect(day).toHaveValue('0')
      await expect(map(page)).toContainText('余 1,400 吨')
      await choice(page, '驮畜').click()
      await expect(active).toContainText('第 14 天抵达五丈原')
      await expect(active).toContainText('每日用粮 136 吨')
      await active.getByRole('combobox', { name: '出发地' }).selectOption({ label: '城固' })
      await active.getByRole('combobox', { name: '季节' }).selectOption({ label: '冬季' })
      await choice(page, '手推车').click()
      await choice(page, '设仓并接运').click()
      await expect(active).toContainText('第 27 天抵达五丈原')
      await expect(map(page)).toContainText('291 公里')
      await expect(map(page)).toContainText('江口仓')
      await expect(control(page, '在剖面查看江口仓')).toHaveText('江口仓')
      await active.getByText('口粮、总粮和停运天数', { exact: true }).click()
      await active.getByRole('slider', { name: '每人每天口粮' }).press('ArrowRight')
      await active.getByRole('slider', { name: '士卒人数' }).press('ArrowLeft')
      await active.getByRole('slider', { name: '手推车数' }).press('ArrowRight')
      await active.getByRole('slider', { name: '备粮总量' }).press('End')
      await active.getByRole('slider', { name: '过江口后受阻' }).press('ArrowRight')
      await expect(active).toContainText('每日用粮 118.8 吨')
      await expect(active).toContainText('第 28 天抵达五丈原')
      await day.press('Home')
      await control(page, '后一天').click()
      await control(page, '分享当前一幕').click()
      const link = await page.getByLabel('分享链接').inputValue()
      const params = new URLSearchParams(new URL(link).hash.slice(1))
      expect(Object.fromEntries(params)).toMatchObject({
        origin: '2',
        season: '3',
        carrier: '2',
        teams: '21',
        supply: '2',
        troops: '9',
        ration: '900',
        grain: '20',
        delay: '1',
        march: '1',
        scene: '3',
      })
      await page.goto('about:blank')
      await page.goto(link)
      await expect(day).toHaveValue('1')
      await expect(active).toContainText('第 28 天抵达五丈原')
      await active.getByText(/^逐日粮账/).click()
      await expect(active.locator('tbody tr')).toHaveCount(29)
      await expect(active.locator('tbody tr')).toContainText(['停'])
      const row = choice(page, '查看行军第2天')
      await row.click()
      await expect(row).toHaveAttribute('aria-pressed', 'true')
      await expect(day).toHaveValue('2')
      await expect(map(page)).toContainText('第2天')
      await expect(map(page)).toContainText('已用 237.6 吨')
      await control(page, '前一天').click()
      await expect(choice(page, '查看行军第1天')).toHaveAttribute('aria-pressed', 'true')
      const log = active.locator('.march-log table')
      expect(await log.evaluate((el) => el.scrollWidth <= el.parentElement!.clientWidth + 1)).toBe(
        true,
      )
      await choice(page, '重置方案').click()
      await expect(active).toContainText('每日用粮 96 吨')
      await expect(day).toHaveValue('14')
      await expect(active.getByRole('combobox', { name: '出发地' })).toHaveValue('0')
    })
    test('camp deliveries follow the day slider, stock curve, shares and exhaustion', async ({
      page,
    }) => {
      await page.goto(url + '#scene=5&supply=2')
      await expect(map(page)).toHaveAttribute('data-render', 'relief')
      const slider = page.getByRole('slider', { name: '驻营日次' })
      const curve = section(page).getByRole('slider', { name: '查看营中存粮曲线' })
      const ring = map(page).locator('.march-convoy circle')
      await expect(slider).toHaveValue('0')
      await expect(curve).toHaveAttribute('aria-valuetext', '入营当天，营中余粮 1,304 吨')
      const start = await ring.getAttribute('cx')
      await control(page, '后一天').click()
      await expect(map(page)).toContainText('第1天 · 到北口')
      await expect(ring).not.toHaveAttribute('cx', start!)
      await slider.press('ArrowRight')
      await expect(curve).toHaveValue('2')
      await expect(map(page)).toContainText('第2天 · 装粮')
      await choice(page, '下一批到营').click()
      await expect(slider).toHaveValue('3')
      await expect(map(page)).toContainText('送到 600 吨')
      await expect(section(page).locator('.camp-ledger')).toContainText('营中余粮 1,616 吨')
      await expect(ring).toHaveAttribute('cx', start!)
      await control(page, '分享当前一幕').click()
      const link = await page.getByLabel('分享链接').inputValue()
      expect(new URLSearchParams(new URL(link).hash.slice(1)).get('camp')).toBe('3')
      await page.goto('about:blank')
      await page.goto(link)
      await expect(slider).toHaveValue('3')
      await expect(curve).toHaveValue('3')
      await curve.press('End')
      await expect(slider).toHaveValue('100')
      await expect(map(page)).toContainText('余 40 吨')
      await expect(ring).toHaveCount(0)
      await expect(choice(page, '下一批到营')).toBeDisabled()
      await choice(page, '回到入营').click()
      await expect(slider).toHaveValue('0')
      await choice(page, '最后一天').click()
      await choice(page, '沿途设仓').click()
      await expect(slider).toHaveAttribute('max', '13')
      await expect(slider).toHaveValue('0')
      await expect(choice(page, '下一批到营')).toHaveCount(0)
      await choice(page, '随军携带').click()
      await expect(slider).toHaveCount(0)
      await expect(section(page).getByRole('slider', { name: '备粮总量' })).toBeVisible()
      await expect(map(page)).toContainText('未抵营地')
      await choice(page, '设仓并接运').click()
      await expect(slider).toHaveValue('0')
    })
    test('homeward grain follows the last feasible evening, remaining stores and returning crews', async ({
      page,
    }) => {
      await page.goto(url + '#scene=3')
      await expect(map(page)).toHaveAttribute('data-render', 'relief')
      const check = section(page).locator('.march-return')
      const summary = check.locator('summary')
      await expect(summary).toContainText('最晚在第 7 天掉头')
      await summary.click()
      await choice(page, '最晚折返点').click()
      await expect(map(page)).toContainText('第7天')
      await expect(check).toContainText('离汉中约 129 公里')
      await expect(check).toContainText('余粮 56 吨')
      await choice(page, '再晚一天').click()
      await expect(check).toContainText('到这里还差 136 吨')
      await expect(check).toContainText('回程只能走 6 天，余粮 56 吨')
      await expect(map(page)).toContainText('第8天')
      await choice(page, '在地图上看回程').click()
      const returning = page.getByRole('slider', { name: '回程日次' })
      await expect(returning).toHaveValue('0')
      await expect(returning).toHaveAttribute('max', '6')
      const trail = map(page).locator('.march-home polyline').last()
      await expect(map(page).locator('.march-home circle')).toBeVisible()
      await expect
        .poll(() => trail.evaluate((el: SVGPolylineElement) => el.getTotalLength()))
        .toBeLessThan(1)
      await returning.press('End')
      await expect(trail).toBeVisible()
      await expect
        .poll(() => trail.evaluate((el: SVGPolylineElement) => el.getTotalLength()))
        .toBeGreaterThan(12)
      await expect(map(page)).toContainText('回程第6天 · 粮不足一天')
      await expect(returning).toHaveAttribute('aria-valuetext', /距汉中 39 公里 · 余 56 吨/)
      await expect(control(page, '后一天')).toBeDisabled()
      await control(page, '退出回程').click()
      await expect(page.getByRole('slider', { name: '行军日次' })).toHaveValue('8')
      await expect(section(page).locator('.march-outcome')).toContainText('还剩 56 吨')
      await go(page, 5)
      await choice(page, '试一组百日方案').click()
      await expect(summary).toContainText('最多驻营 90 天')
      await summary.click()
      await control(page, '后一天').click()
      await expect(check).toContainText('运队还在路上')
      await choice(page, '下一批到营').click()
      await expect(check).toContainText('216 吨超出运力')
      await choice(page, '最晚离营日').click()
      await expect(map(page)).toContainText('第90天')
      await expect(check.getByRole('listitem')).toHaveCount(2)
      await expect(check.getByRole('listitem').first()).toContainText('补粮 824 吨')
      await expect(check.getByRole('listitem').last()).toContainText('余粮 288 吨')
      await choice(page, '在地图上看回程').click()
      await expect(returning).toHaveAttribute('max', '16')
      await returning.press('End')
      await expect(map(page)).toContainText('回到汉中')
      await expect(map(page)).toContainText('余 288 吨')
      for (let i = 0; i < 6; i++) await returning.press('ArrowLeft')
      await expect(map(page)).toContainText('回程第10天 · 江口补粮')
      await control(page, '分享当前一幕').click()
      const link = await page.getByLabel('分享链接').inputValue()
      expect(Object.fromEntries(new URLSearchParams(new URL(link).hash.slice(1)))).toMatchObject({
        scene: '5',
        camp: '90',
        home: '10',
      })
      await page.goto('about:blank')
      await page.goto(link)
      await expect(returning).toHaveValue('10')
      await expect(summary).toBeInViewport()
      await expect(map(page)).toContainText('余 864 吨')
      await choice(page, '再晚一天').click()
      await expect(check).toContainText('到这里还差 56 吨')
      await expect(page).toHaveURL(/camp=91/)
      await expect(returning).toHaveCount(0)
      await choice(page, '在地图上看回程').click()
      await expect(returning).toHaveAttribute('max', '9')
      await section(page).getByRole('slider', { name: '备粮总量' }).press('End')
      await expect(returning).toHaveCount(0)
      await expect(page).not.toHaveURL(/home=/)
      expect(await check.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true)
      await page.goto(url + '#scene=5&supply=2&teams=0')
      await expect(summary).toContainText('入营后无法全队返回')
      if (!(await check.evaluate((el) => (el as HTMLDetailsElement).open))) await summary.click()
      await choice(page, '查看途中折返点').click()
      await expect(page.locator('.story-page')).toHaveAttribute('data-scene', '4')
      await expect(map(page)).toContainText('第15天')
    })
    test('warehouses, delay and camp compare without changing the original force', async ({
      page,
    }) => {
      await page.goto(url + '#scene=4')
      await expect(section(page).locator('tbody tr').first()).toContainText('未到')
      await choice(page, '沿途设仓').click()
      await expect(section(page)).toContainText('第 16 天抵达五丈原')
      const delay = section(page).getByRole('slider', { name: '受阻天数' })
      for (let i = 0; i < 4; i++) await delay.press('ArrowRight')
      await expect(section(page)).toContainText('耗粮 384 吨')
      await expect(section(page)).toContainText('第 20 天抵达五丈原')
      await expect(section(page).locator('tbody tr').nth(2)).toContainText('96 天')
      await section(page)
        .getByText(/^逐日粮账/)
        .click()
      await choice(page, '查看行军第6天').click()
      await expect(map(page)).toContainText('第6天 · 江口')
      await expect(section(page).locator('.march-log [data-chosen=true]')).toContainText(
        '江口 +576',
      )
      await control(page, '后一天').click()
      await expect(map(page)).toContainText('第7天 · 受阻')
      await expect(section(page).locator('.march-log [data-chosen=true]')).toContainText('111 停')
      await go(page, 5)
      await expect(map(page)).toContainText('驻营可供 13 天')
      await choice(page, '设仓并接运').click()
      await expect(map(page)).toContainText('驻营可供 96 天')
      await expect(section(page)).toContainText('距离百日还差 4 天')
      await choice(page, '试一组百日方案').click()
      await expect(map(page)).toContainText('驻营可供 100 天')
      await section(page).getByText('查看最后的粮账', { exact: true }).click()
      await expect(section(page)).toContainText('营中 40 吨')
      await section(page).getByRole('slider', { name: '备粮总量' }).press('Home')
      await expect(map(page)).toContainText('驻营可供 4 天')
      await go(page, 6)
      await expect(section(page)).toContainText('231年')
      await expect(section(page)).toContainText('234年')
      await control(page, '资料与图源').click()
      await expect(page.getByRole('dialog')).toContainText('《晋书》')
      await page.getByRole('dialog').getByText('查看计算方法与假设').click()
      await expect(page.getByRole('dialog')).toContainText('设仓前的运送成本')
      await page.keyboard.press('Escape')
      await expect(page.getByRole('dialog')).not.toBeVisible()
    })
  })
}

test('a final warehouse visit reports the pickup and the unfunded next morning', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const { width, height, hash, label, amount, draw, missing } of [
    {
      width: 320,
      height: 568,
      hash: '#supply=1&grain=2&march=13&home=7&scene=3',
      label: '回程第7天 · 江口补粮后仍不足一天',
      amount: '距汉中 111 公里 · 余 80 吨',
      draw: 24,
      missing: 496,
    },
    {
      width: 844,
      height: 390,
      hash: '#troops=7&supply=1&grain=3&camp=14&home=1&scene=5',
      label: '回程第1天 · 斜峪关补粮后仍不足一天',
      amount: '距汉中 244 公里 · 余 40 吨',
      draw: 32,
      missing: 608,
    },
  ]) {
    await page.setViewportSize({ width, height })
    await page.goto(url + hash)
    const slider = page.getByRole('slider', { name: '回程日次' })
    const ledger = section(page).locator('.march-return')
    await expect(slider).toHaveAttribute('aria-valuetext', label + '，' + amount)
    await expect(map(page).locator('.march-scrub b')).toHaveText(label)
    await expect(map(page).locator('.march-scrub b')).toBeInViewport({ ratio: 1 })
    await expect(map(page).locator('.march-scrub span')).toHaveText(amount)
    await expect(ledger).toContainText('补粮 ' + draw + ' 吨')
    await expect(ledger).toContainText('到这里还差 ' + missing + ' 吨')
    await expect(control(page, '后一天')).toBeDisabled()
    await slider.press('ArrowLeft')
    await expect(slider).not.toHaveAttribute('aria-valuetext', /不足一天/)
    await slider.press('End')
    await expect(slider).toHaveAttribute('aria-valuetext', label + '，' + amount)
  }
})

test('malformed fractional bookmarks cannot index a partial day or scene', async ({ page }) => {
  await page.goto(url + '#scene=3.0000001&march=2.0000001')
  await expect(page.locator('.story-page')).toHaveAttribute('data-scene', '1')
  await page.goto(url + '#scene=3&march=2.0000001&home=1.0000001')
  await expect(page.getByRole('slider', { name: '行军日次' })).toHaveValue('14')
  await page.goto(url + '#scene=5&supply=2&camp=90&home=9.0000001')
  await expect(page.getByRole('slider', { name: '驻营日次' })).toHaveValue('90')
})

test('the daily clock stops on manual input and a day can be replayed', async ({ page }) => {
  await page.clock.install()
  await page.goto(url + '#scene=3')
  await expect(map(page)).toHaveAttribute('data-render', 'relief')
  const day = page.getByRole('slider', { name: '行军日次' })
  await expect(day).toHaveValue('14')
  await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now() + 1000)))
  await control(page, '逐日行军').click()
  await expect(day).toHaveValue('0')
  await expect(control(page, '暂停行军')).toBeVisible()
  await page.clock.fastForward(760)
  await expect(day).toHaveValue('1')
  await control(page, '暂停行军').click()
  await page.clock.fastForward(12000)
  await expect(day).toHaveValue('1')
  await control(page, '逐日行军').click()
  await choice(page, '手推车').click()
  await expect(control(page, '逐日行军')).toBeVisible()
  await expect(day).toHaveValue('17')
  await day.press('ArrowLeft')
  await control(page, '逐日行军').click()
  await page.clock.fastForward(760)
  await expect(day).toHaveValue('17')
  await expect(control(page, '逐日行军')).toBeVisible()
})

test('unavailable terrain and texture still leave a usable route, form and retry', async ({
  page,
}) => {
  const failures: string[] = []
  page.on('pageerror', (e) => failures.push(e.message))
  const bin = '**/expedition-terrain.bin'
  const texture = '**/expedition/qinling.webp'
  await page.route(bin, (r) => r.abort())
  await page.goto(url + '#scene=3&troops=0&teams=-80&season=6&delay=25&march=555')
  await expect(map(page)).toHaveAttribute('data-render', 'plane')
  await expect(map(page).locator('.march-plane')).toBeVisible()
  await expect(map(page)).toContainText('239 公里')
  await choice(page, '沿途设仓').click()
  await expect(section(page)).toContainText('第 16 天抵达五丈原')
  await page.unroute(bin)
  await page.route(texture, (r) => r.abort())
  await page.reload()
  await expect(map(page)).toHaveAttribute('data-render', 'trace')
  await expect(map(page).locator('polyline').first()).toBeVisible()
  await expect(section(page)).toContainText('第 16 天抵达五丈原')
  await page.unroute(texture)
  await control(page, '路线示意 · 重试立体').click()
  await expect(map(page)).toHaveAttribute('data-render', 'relief')
  expect(failures).toEqual([])
})

test('a stalled elevation request releases the map for retry without losing the day', async ({
  page,
}) => {
  await page.clock.install()
  await page.addInitScript(() => {
    const realFetch = window.fetch
    let first = true
    window.fetch = (url, options) => {
      if (first && String(url).endsWith('expedition-terrain.bin')) {
        first = false
        return new Promise((_, reject) => {
          options?.signal?.addEventListener('abort', () => {
            document.body.dataset.interrupted = 'true'
            reject(new DOMException('aborted', 'AbortError'))
          })
        })
      }
      return realFetch(url, options)
    }
  })
  await page.goto(url + '#scene=3&march=4&supply=1')
  await expect(map(page)).toHaveAttribute('data-render', 'loading')
  await expect
    .poll(() =>
      map(page)
        .locator('.march-plane')
        .evaluate((el: HTMLImageElement) => el.naturalWidth),
    )
    .toBeGreaterThan(0)
  await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now() + 1000)))
  await control(page, '后一天').click()
  await page.clock.fastForward(30000)
  await expect(page.locator('body')).toHaveAttribute('data-interrupted', 'true')
  await expect(map(page)).toHaveAttribute('data-render', 'plane')
  await control(page, '平面图 · 重试立体').click()
  await expect(map(page)).toHaveAttribute('data-render', 'relief')
  await expect(page.getByRole('slider', { name: '行军日次' })).toHaveValue('5')
  await expect(choice(page, '沿途设仓')).toHaveAttribute('aria-pressed', 'true')
})

test('a reader can reach a slider before the article finishes its jump', async ({ page }) => {
  await page.goto(pagePath)
  const soldiers = page.getByRole('slider', { name: '士卒人数（万）' })
  await expect(soldiers).toBeVisible()
  const keptFocus = await soldiers.evaluate(async (input) => {
    document.querySelector<HTMLButtonElement>('.topic-activity-shortcut')!.click()
    input.focus()
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
    return document.activeElement === input
  })
  expect(keptFocus).toBe(true)
  await page.keyboard.press('ArrowLeft')
  await expect(soldiers).toHaveValue('9')
  await expect(page.locator('.expedition-inline').getByRole('status')).toContainText('88 吨')
})

test('the article opens the experiment with the same people and load', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(pagePath)
  await page.getByRole('button', { name: /本文互动.*算一算随军粮能吃几天/ }).click()
  const block = page.locator('.expedition-inline')
  await expect(block).toBeVisible()
  await block.getByRole('slider', { name: '士卒人数（万）' }).press('ArrowLeft')
  await expect(block.getByRole('slider', { name: '士卒人数（万）' })).toHaveValue('9')
  await block.getByRole('slider', { name: '运夫人数（千）' }).press('End')
  await expect(block.getByRole('status')).toContainText('104 吨')
  await block.getByRole('link', { name: '带这支队伍出发' }).click()
  await expect(section(page)).toContainText('每日用粮 104 吨')
  await expect(section(page).getByRole('slider', { name: '士卒人数' })).toHaveValue('9')
  await expect(section(page).getByRole('slider', { name: '运夫人数' })).toHaveValue('40')
})

test('a lost GL context falls back immediately and restores the current march from memory', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  let requests = 0
  page.on('request', (r) => {
    if (r.url().endsWith('/expedition-terrain.bin')) requests++
  })
  await page.goto(url + '#scene=3&origin=1&teams=10&supply=1&march=6')
  await expect(map(page)).toHaveAttribute('data-render', 'relief')
  const canvas = map(page).locator('canvas')
  const day = page.getByRole('slider', { name: '行军日次' })
  await expect(day).toHaveValue('6')
  const extension = await canvas.evaluateHandle((el) =>
    (el as HTMLCanvasElement).getContext('webgl2')!.getExtension('WEBGL_lose_context'),
  )
  await extension.evaluate((gl) => gl!.loseContext())
  await expect(map(page)).toHaveAttribute('data-render', 'plane')
  await control(page, '后一天').click()
  await expect(day).toHaveValue('7')
  await extension.evaluate((gl) => gl!.restoreContext())
  await expect(map(page)).toHaveAttribute('data-render', 'relief')
  await expect(day).toHaveValue('7')
  await expect(section(page).getByRole('combobox', { name: '出发地' })).toHaveValue('1')
  await expect(choice(page, '沿途设仓')).toHaveAttribute('aria-pressed', 'true')
  expect(requests).toBe(1)
})
test('shortages distinguish inaccessible stores, spare capacity, and a delay that has not begun', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(url + '#scene=4')
  const note = section(page).locator('.march-outcome')
  await expect(note).toContainText('到五丈原还需 2 天，口粮差 136 吨')
  await page.goto(url + '#scene=4&supply=2&delay=6')
  await expect(note).toContainText('到斜峪关还需 1 天，口粮差 40 吨')
  await expect(note).toContainText('在江口已经装满')
  await expect(section(page)).toContainText('停了 6 天')
  await page.goto(url + '#scene=4&teams=0&delay=14&ration=1200')
  await expect(section(page)).toContainText('到了江口一带')
  await expect(note).toContainText('含受阻 14 天')
  await page.goto(url + '#scene=4&teams=0&delay=7&ration=1200&season=3')
  await expect(note).toContainText('在那里设仓也接不上')
  await choice(page, '沿途设仓').click()
  await expect(note).toContainText('到江口还需 2 天，口粮差 160 吨')
  await expect(note).not.toContainText('含受阻')
  await page.goto(url + '#scene=4&grain=2&carrier=1&teams=40&troops=15&supply=1')
  await expect(note).toContainText('在江口多备这份粮，队伍还带得动')
  await go(page, 5)
  await expect(section(page)).toContainText('到五丈原还需 6 天，口粮差 1,248 吨')
})

for (const [width, height] of [
  [1280, 820],
  [390, 844],
  [320, 568],
  [844, 390],
]) {
  test(
    'compare two forces, swap their roles and open a shared comparison at ' + width,
    async ({ page }) => {
      await page.setViewportSize({ width, height })
      await page.emulateMedia({ reducedMotion: 'reduce' })
      if (width === 320) await page.route('**/expedition-terrain.bin', (route) => route.abort())
      await page.goto(url + '#scene=3&compare=v1.0.0.10.0.20.0.850.12.0')
      const table = section(page).getByRole('table', { name: '两次推演对照' })
      const row = (label: string) =>
        table
          .getByRole('row')
          .filter({ has: page.getByRole('rowheader', { name: label, exact: true }) })
          .getByRole('cell')
      await choice(page, '留作对照').click()
      await expect(choice(page, '交换方案')).toBeDisabled()
      await expect(table).toHaveCount(0)
      await choice(page, '驮畜').click()
      await expect(table).toBeVisible()
      await expect(row('运法')).toHaveText(['人背', '驮畜'])
      await expect(row('每日用粮')).toHaveText(['96 吨', '136 吨'])
      await expect(row('行程')).toHaveText(['239 公里', '265 公里'])
      await expect(row('五丈原')).toHaveText(['还差 26 公里', '第 14 天抵达'])
      await expect(row('季节')).toHaveCount(0)
      await expect(section(page)).toContainText('每天多用 40 吨粮')
      await expect(row('最晚折返')).toHaveText(['行军第 7 天', '行军第 8 天'])
      const open = map(page).getByRole('button', { name: /看对照/ })
      await expect(open).toBeInViewport({ ratio: 1 })
      const scroller = page.locator('.story-scroll')
      const before = await scroller.evaluate((el) => el.scrollTop)
      await open.click()
      const report = page.getByRole('dialog', { name: '两次推演对照' })
      await expect(report.getByRole('table')).toBeInViewport()
      await expect(report).toContainText('第 14 天抵达')
      await expect(report).toContainText('还差 26 公里')
      expect(await report.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1)
      await page.keyboard.press('Escape')
      await expect(report).toHaveCount(0)
      expect(Math.abs((await scroller.evaluate((el) => el.scrollTop)) - before)).toBeLessThan(2)
      await control(page, '前一天').click()
      await expect(open).toContainText('已用 1,768 吨')
      await choice(page, '交换方案').press('Enter')
      await expect(map(page)).toContainText('第14天')
      await expect(map(page)).toContainText('余 56 吨')
      await expect(row('运法')).toHaveText(['驮畜', '人背'])
      await choice(page, '设仓并接运').click()
      await expect(row('最多驻营')).toHaveText(['3 天', '100 天'])
      await expect(row('最晚折返')).toHaveText(['行军第 8 天', '驻营第 90 天'])
      await control(page, '分享当前一幕').click()
      const shared = await page.getByLabel('分享链接').inputValue()
      await page.goto('about:blank')
      await page.goto(shared)
      await expect(row('补给')).toHaveText(['随军携带', '设仓并接运'])
      await expect(row('每日用粮')).toHaveText(['136 吨', '96 吨'])
      await expect(map(page)).toContainText('第16天')
      await expect(map(page)).toContainText('余 1,304 吨')
      await go(page, 5)
      await expect(map(page)).toContainText('驻营可供 100 天')
      await open.click()
      await expect(report).toContainText('驻营第 90 天')
      await report.getByRole('button', { name: '关闭' }).click()
      await go(page, 3)
      await expect(row('最晚折返')).toHaveText(['行军第 8 天', '驻营第 90 天'])
      await expect
        .poll(() => table.evaluate((el) => el.scrollWidth - el.parentElement!.clientWidth))
        .toBeLessThanOrEqual(1)
      await choice(page, '取消对照').click()
      await expect(table).toHaveCount(0)
      await expect(page).not.toHaveURL(/compare=/)
      await expect(map(page)).toContainText('第16天')
      await choice(page, '留作对照').click()
      await choice(page, '重置方案').click()
      await expect(page).not.toHaveURL(/compare=/)
      await expect(map(page)).toContainText('余 56 吨')
    },
  )
}

test('a whole kilometre agrees across the map, day ledger and comparison', async ({ page }) => {
  await page.goto(url + '#scene=3&origin=2&season=1&carrier=1&troops=2&teams=1&ration=1200')
  await expect(map(page)).toContainText('151 公里')
  await expect(section(page)).toContainText('离五丈原还差约 140 公里')
  await section(page)
    .getByText(/^逐日粮账/)
    .click()
  await expect(section(page).locator('.march-log [data-chosen=true]')).toContainText('151')
  await choice(page, '留作对照').click()
  await section(page).getByRole('combobox', { name: '季节' }).selectOption({ label: '春季' })
  const comparison = section(page).getByRole('table', { name: '两次推演对照' })
  await expect(comparison).toContainText('151 公里')
  await expect(comparison).toContainText('还差 140 公里')
})

test.describe('nearby mountain stops', () => {
  test.use({ viewport: { width: 320, height: 420 }, hasTouch: true, reducedMotion: 'reduce' })
  test('a tap near the final pass can open its exact profile instead of the camp', async ({
    page,
  }) => {
    await page.goto(url + '#scene=3&view=top')
    const pass = control(page, '在剖面查看斜峪关')
    await expect(pass).toBeVisible()
    await expect(map(page)).toHaveAttribute('data-flat', 'true')
    const box = (await pass.boundingBox())!
    await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2)
    const options = page.getByRole('dialog', { name: '选择地图上的地点' })
    await expect(options.getByRole('button', { name: '五丈原' })).toBeVisible()
    await options.getByRole('button', { name: '斜峪关' }).tap()
    await expect(options).toBeHidden()
    await expect(page.getByRole('slider', { name: '地形剖面里程' })).toHaveValue('250')
    await expect(map(page).locator('.march-profile b')).toHaveText('斜峪关')
  })
})

const challengeUrl = url + '#challenge=return&scene=5'
const crewChoices = (page: Page) => page.getByRole('group', { name: '选择运夫人数' })
const crewOption = (page: Page, label: string) =>
  crewChoices(page).getByRole('button', { name: label + ' 人', exact: true })
const verdict = (page: Page) => section(page).locator('.march-verdict')

test.describe('hundred-day challenge', () => {
  test.use({ reducedMotion: 'reduce' })
  test('one hundred days in camp can still leave the first morning home unfunded', async ({
    page,
    browserName,
  }) => {
    await page.goto(url)
    await choice(page, '挑战百日撤军').press('Enter')
    await expect(crewChoices(page)).toBeInViewport()
    await expect(verdict(page)).toHaveCount(0)
    await expect(map(page)).toContainText('汉中 → 五丈原 → 汉中')
    await expect(
      section(page).getByRole('heading', { name: '守满一百天，还能全军回家吗？' }),
    ).toBeFocused()
    await page.keyboard.press(
      browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab',
    )
    await expect(crewOption(page, '7,000')).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(verdict(page)).toContainText('只能驻营 47 天')
    await expect(verdict(page)).toContainText('每 3 天最多运回 210 吨')
    await expect(map(page).locator('.march-blocked')).toBeVisible()
    const camp = page.getByRole('slider', { name: '驻营日次' })
    await expect(camp).toHaveValue('47')
    await camp.press('ArrowLeft')
    await expect(map(page).locator('.march-blocked')).toHaveCount(0)
    await crewOption(page, '20,000').click()
    await expect(camp).toHaveValue('100')
    await expect(verdict(page)).toContainText('到江口差 920 吨')
    await expect(verdict(page)).toContainText('江口仓还存着 824 吨')
    await expect(map(page)).toContainText('余 40 吨')
    const jiangkou = control(page, '在剖面查看江口仓')
    await expect(jiangkou.locator('small')).toHaveText('824 吨')
    await expect(control(page, '在剖面查看斜峪关仓').locator('small')).toHaveText('0 吨')
    await expect(map(page).locator('.march-blocked')).toBeVisible()
    await section(page).getByText('对照三支运队', { exact: true }).click()
    const table = section(page).getByRole('table', { name: '三支运队对照' })
    await expect(table.getByRole('row').last()).toContainText('第 90 天')
    await table.getByRole('button', { name: '10,000 人', exact: true }).click()
    await expect(verdict(page)).toContainText('返回汉中，余 264 吨')
    await expect(map(page)).toHaveAttribute('data-returning', 'true')
    await expect(map(page).locator('.march-blocked')).toHaveCount(0)
    await expect(map(page).locator('.march-home')).toBeVisible()
    const home = page.getByRole('slider', { name: '回程日次' })
    await expect(home).toHaveValue('16')
    for (let i = 0; i < 6; i++) await home.press('ArrowLeft')
    await expect(map(page)).toContainText('回程第10天 · 江口补粮')
    await expect(map(page)).toContainText('余 792 吨')
    await expect(jiangkou.locator('small')).toHaveText('0 吨')
    await home.press('ArrowLeft')
    await expect(jiangkou.locator('small')).toHaveText('572 吨')
    await home.press('ArrowRight')
    await expect(jiangkou.locator('small')).toHaveText('0 吨')
    await choice(page, '分享我的方案').click()
    const solution = await page.getByLabel('分享链接').inputValue()
    expect(new URL(solution).hash).toBe('#challenge=return&crew=10&replay=10&scene=5')
    await page.keyboard.press('Escape')
    await choice(page, '分享这道题').click()
    const question = await page.getByLabel('分享链接').inputValue()
    expect(new URL(question).hash).toBe('#challenge=return&scene=5')
    await page.goto('about:blank')
    await page.goto(question)
    await expect(crewChoices(page)).toBeVisible()
    await expect(verdict(page)).toHaveCount(0)
    await expect(crewChoices(page).locator('[aria-pressed=true]')).toHaveCount(0)
    await page.goto(solution)
    await expect(crewOption(page, '10,000')).toHaveAttribute('aria-pressed', 'true')
    await expect(verdict(page)).toContainText('余 264 吨')
    await expect(home).toHaveValue('10')
    await expect(map(page)).toContainText('余 792 吨')
    await control(page, '下一幕').click()
    await expect(section(page)).toContainText('十万士卒，10,000 名运夫')
    await choice(page, '回到百日挑战').click()
    await expect(home).toHaveValue('10')
  })

  test.describe('on a touch screen', () => {
    test.use({ hasTouch: true, viewport: { width: 390, height: 844 } })
    test('the same crew and day survive the challenge, and an answer can become a free plan', async ({
      page,
    }) => {
      await page.goto(url + '#scene=5&supply=2&troops=8&origin=1&teams=15&camp=20')
      const camp = page.getByRole('slider', { name: '驻营日次' })
      await expect(camp).toHaveValue('20')
      await choice(page, '挑战百日撤军').tap()
      await expect(map(page)).toHaveAttribute('aria-label', /汉中至/)
      await crewOption(page, '20,000').tap()
      await expect(verdict(page)).toContainText('差 920 吨')
      await choice(page, '分享这道题').tap()
      expect(new URL(await page.getByLabel('分享链接').inputValue()).hash).toBe(
        '#challenge=return&scene=5',
      )
      await control(page, '关闭').tap()
      await choice(page, '退出挑战').tap()
      await expect(camp).toHaveValue('20')
      await expect(map(page)).toHaveAttribute('aria-label', /勉县至/)
      await expect(page).not.toHaveURL(/challenge=|crew=|replay=/)
      await choice(page, '挑战百日撤军').tap()
      await crewOption(page, '10,000').tap()
      await choice(page, '带入自由推演').tap()
      await expect(camp).toHaveValue('100')
      await expect(map(page)).toHaveAttribute('aria-label', /汉中至/)
      await expect(map(page)).toContainText('余 1,220 吨')
      await expect(section(page).locator('.march-return summary')).toContainText('最多驻营 103 天')
      await go(page, 3)
      await expect(section(page).getByRole('slider', { name: '运夫人数' })).toHaveValue('10')
      await expect(section(page).getByRole('slider', { name: '士卒人数' })).toHaveValue('10')
      await expect(choice(page, '设仓并接运')).toHaveAttribute('aria-pressed', 'true')
    })
    test('rain changes the first obstacle, and every crew can be tried on a short phone', async ({
      page,
    }) => {
      await page.setViewportSize({ width: 320, height: 568 })
      await page.goto(challengeUrl)
      await expect(crewChoices(page)).toBeInViewport({ ratio: 1 })
      await crewOption(page, '7,000').tap()
      await choice(page, '再试江口受阻三天').tap()
      await expect(verdict(page)).toHaveCount(0)
      await expect(section(page)).toContainText(
        '只要北口还有粮，运队交粮次日就得再出发，不能提前停运',
      )
      await crewOption(page, '7,000').tap()
      await expect(verdict(page)).toContainText('到斜峪关差 17.2 吨')
      await expect(verdict(page).locator('h4')).toBeInViewport({ ratio: 1 })
      await expect(crewChoices(page)).toBeInViewport({ ratio: 1 })
      await expect(page.getByRole('slider', { name: '行军日次' })).toHaveValue('17')
      await crewOption(page, '8,000').tap()
      await expect(verdict(page)).toContainText('第 100 天运队未归')
      await expect(verdict(page)).toContainText('第 99 天交粮后，北口还存 963.2 吨')
      await expect(verdict(page)).toContainText('若能就此停运，全军能按时启程')
      await expect(verdict(page)).toContainText('等第 102 天收队')
      await expect(map(page).locator('.march-convoy')).toBeVisible()
      await expect(map(page)).toContainText('余 233.6 吨')
      await page.setViewportSize({ width: 568, height: 320 })
      await expect(crewChoices(page)).toBeInViewport({ ratio: 1 })
      await section(page).getByText('对照三支运队', { exact: true }).tap()
      const comparison = section(page).getByRole('table', { name: '三支运队对照' })
      await expect(comparison.getByRole('row').nth(2)).toContainText('人未齐')
      expect(
        await comparison.evaluate((el) => el.scrollWidth - el.parentElement!.clientWidth),
      ).toBeLessThanOrEqual(1)
      await choice(page, '分享我的方案').tap()
      expect(new URL(await page.getByLabel('分享链接').inputValue()).hash).toBe(
        '#challenge=rain&crew=8&scene=5',
      )
      await control(page, '关闭').tap()
      await page.setViewportSize({ width: 844, height: 390 })
      await expect(crewChoices(page)).toBeInViewport({ ratio: 1 })
      await expect(verdict(page).locator('h4')).toBeInViewport({ ratio: 1 })
      await control(page, '深色模式').tap()
      await crewOption(page, '9,000').tap()
      await expect(verdict(page)).toContainText('返回汉中，余 221.6 吨')
      await expect(verdict(page).locator('h4')).toBeInViewport({ ratio: 1 })
      await expect(page.getByRole('slider', { name: '回程日次' })).toHaveValue('16')
      await expect(map(page)).toHaveAttribute('data-dark', 'true')
      const profile = control(page, '在剖面查看江口仓')
      await expect(profile.locator('span')).toBeVisible()
      await profile.locator('span').tap()
      const dialog = page.getByRole('dialog', { name: '汉中至五丈原 · 地形剖面' })
      await expect(dialog.getByRole('slider')).toHaveValue('111')
      await dialog.getByRole('slider').press('End')
      await expect(dialog.locator('.march-profile b')).toHaveText('五丈原')
      await control(page, '关闭').tap()
      await expect(crewOption(page, '9,000')).toHaveAttribute('aria-pressed', 'true')
      await expect(verdict(page)).toContainText('返回汉中，余 221.6 吨')
      expect(
        await page
          .locator('.march-challenge')
          .evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
      ).toBe(true)
      await crewOption(page, '7,000').tap()
      await choice(page, '带入自由推演').tap()
      await expect(page.locator('.story-page')).toHaveAttribute('data-scene', '4')
      await expect(section(page).getByRole('slider', { name: '受阻天数' })).toHaveValue('3')
      await expect(section(page)).toContainText('口粮差 17.2 吨')
    })
  })

  test('fallback terrain, malformed input and blocked clipboard keep the question usable', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', { value: undefined })
    })
    await page.route('**/expedition-terrain.bin', (route) => route.abort())
    await page.goto(challengeUrl + '&crew=8&replay=16')
    await expect(map(page)).toHaveAttribute('data-render', 'plane')
    await expect(verdict(page)).toHaveCount(0)
    await crewOption(page, '10,000').click()
    await expect(page.getByRole('slider', { name: '回程日次' })).toHaveValue('16')
    await choice(page, '分享我的方案').click()
    await control(page, '复制链接').click()
    await expect(page.getByRole('dialog')).toContainText('长按')
    await expect(page.getByLabel('分享链接')).toBeFocused()
    await page.goto(challengeUrl + '&crew=7&replay=100')
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(page.getByRole('slider', { name: '驻营日次' })).toHaveValue('47')
    await expect(verdict(page)).toContainText('只能驻营 47 天')
  })

  test('a crew change stops the old replay and sharing freezes the new one', async ({ page }) => {
    await page.clock.install()
    await page.goto(challengeUrl + '&crew=20')
    await expect(map(page)).toHaveAttribute('data-render', 'relief')
    const camp = page.getByRole('slider', { name: '驻营日次' })
    const returning = page.getByRole('slider', { name: '回程日次' })
    await expect(camp).toHaveValue('100')
    await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now() + 1000)))
    await control(page, '逐日驻营').click()
    await expect(camp).toHaveValue('0')
    await page.clock.fastForward(710)
    await expect(camp).toHaveValue('1')
    await expect(map(page)).toContainText('到北口')
    await expect(map(page).locator('.march-convoy')).toBeVisible()
    await crewOption(page, '10,000').click()
    await expect(returning).toHaveValue('16')
    await page.clock.fastForward(3000)
    await expect(returning).toHaveValue('16')
    await control(page, '逐日回程').click()
    await expect(returning).toHaveValue('0')
    await page.clock.fastForward(710)
    await expect(returning).toHaveValue('1')
    await choice(page, '分享我的方案').click()
    await page.clock.fastForward(3000)
    const solution = await page.getByLabel('分享链接').inputValue()
    expect(new URL(solution).hash).toBe('#challenge=return&crew=10&replay=1&scene=5')
    await control(page, '关闭').click()
    await expect(returning).toHaveValue('1')
    await expect(control(page, '逐日回程')).toBeVisible()
  })
})
