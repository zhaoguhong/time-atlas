import { expect, test } from '@playwright/test'
import { legacyCSS } from '../scripts/check-compat.mjs'

test.describe('丝路地图加载中的首次操作', () => {
  test.use({ hasTouch: true, reducedMotion: 'reduce' })

  for (const { title, button, map, touch } of [
    {
      title: '点北线图例进入逐站阅读',
      button: '.topic-route-legend button[data-route-id="silk-north"]',
      map: '.topic-route-map',
      touch: false,
    },
    {
      title: '轻触河西走廊的放大按钮',
      button: '[data-article-block="map-hexi-corridor"] .topic-map-enlarge',
      map: '.topic-inline-map',
      touch: true,
    },
  ]) {
    test(title, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 })
      // Production requests a shared stylesheet. Vite serves the component
      // itself in development. Hold the first map load across the input.
      const resource =
        /\/(?:assets\/silk-road-terrain-[^/]+\.css|src\/components\/(?:RouteOverviewMap|TopicInlineMap)\.tsx)(?:\?.*)?$/
      let release
      const pending = new Promise((resolve) => {
        release = resolve
      })
      await page.route(resource, async (route) => {
        await pending
        await route.continue()
      })
      await page.goto('/topics/silk-road/')
      const target = page.locator(button)
      await expect(target).toBeVisible()
      const status = await target.evaluateHandle((el) =>
        el.closest('figure').querySelector('[role="status"]'),
      )
      try {
        const loading = page.waitForRequest(resource)
        // Record the position before the observer replaces any part of the
        // figure. Locator clicks would scroll again and could hide a miss.
        const { x, y } = await target.evaluate(
          (el, block) => {
            el.scrollIntoView({ block })
            const box = el.getBoundingClientRect()
            return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
          },
          touch ? 'end' : 'center',
        )
        await loading
        // Let the browser paint once with the request outstanding. Remounting
        // the status here also removes the space above the pointer in WebKit.
        const reserved = await status.evaluate(
          (el) =>
            new Promise((resolve) =>
              requestAnimationFrame(() => requestAnimationFrame(() => resolve(el.isConnected))),
            ),
        )
        expect(reserved).toBe(true)
        if (touch) await page.touchscreen.tap(x, y)
        else await page.mouse.click(x, y)
      } finally {
        release()
        await status.dispose()
      }
      const dialog = page.getByRole('dialog')
      await expect(dialog.locator(map)).toHaveAttribute('data-ready', 'true')
      await page.keyboard.press('Escape')
      await expect(target).toBeFocused()
    })
  }
})

// Exercise individual missing capabilities on real built pages. The article
// mounts its maps lazily, after the reader has scrolled away from the header.
for (const [width, height] of [
  [1440, 900],
  [376, 710],
  [844, 390],
]) {
  test(`文中疆域、放大插图和站点在缺少动态视口单位和取消辅助方法时仍可使用 ${width}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.addInitScript(() => {
      Reflect.deleteProperty(AbortSignal.prototype, 'throwIfAborted')
      Reflect.deleteProperty(AbortSignal.prototype, 'reason')
    })
    await page.route('**/*.css', async (route) => {
      const response = await route.fetch()
      await route.fulfill({ response, body: legacyCSS(await response.text()) })
    })
    await page.goto('/topics/silk-road/')
    const figure = page.locator('[data-article-block="map-hexi-corridor"]')
    await figure.scrollIntoViewIfNeeded()
    const inline = figure.locator('.topic-inline-map')
    await expect(inline).toHaveAttribute('data-territory-coverage', 'historical')
    await expect(inline).toHaveAttribute('data-ready', 'true')
    await figure.locator('.topic-map-enlarge').click()
    const dialog = page.getByRole('dialog')
    const enlarged = dialog.locator('.topic-inline-map-stage')
    await expect(enlarged).toBeVisible()
    expect((await enlarged.boundingBox()).height).toBeGreaterThan(height * 0.5)
    await dialog.getByRole('button', { name: '关闭地图，返回文章' }).click()
    await expect(inline).toHaveAttribute('data-ready', 'true')

    await page.locator('.topic-route-legend button[data-route-id="silk-north"]').click()
    const route = dialog.locator('.topic-route-map')
    await expect(route).toHaveAttribute('data-ready', 'true')
    expect((await route.boundingBox()).height).toBeGreaterThanOrEqual(190)
    await route.getByRole('button', { name: '地图站点 2：武威 · 河西东部' }).click()
    await expect(dialog.locator('.route-current-stop h3')).toHaveText('武威 · 河西东部')
  })
}
