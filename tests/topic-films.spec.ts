import { expect, test } from '@playwright/test'
import { articleSlugs } from '../src/data/article-slugs'
import { topicFilms } from '../src/data/topic-films'

const entries = Object.entries(articleSlugs).filter(([id]) => Object.hasOwn(topicFilms, id))
for (const width of [1366, 320]) {
  test.describe('topic films ' + width, () => {
    test.use({
      viewport: { width, height: 830 },
      hasTouch: width < 500,
      colorScheme: width < 500 ? 'dark' : 'light',
    })
    test('gallery navigation, original image and return to the article', async ({ page }) => {
      const film = topicFilms['opium-wars']
      await page.goto('/topics/' + articleSlugs['opium-wars'] + '/#topic-film')
      const gallery = page.locator('#topic-film.topic-gallery')
      await expect(gallery).toBeFocused()
      await gallery.press('ArrowRight')
      await expect(gallery).toHaveAttribute('data-shot', '1')
      await gallery.press('ArrowLeft')
      await expect(gallery).toHaveAttribute('data-shot', '0')

      const next = gallery.getByRole('button', { name: '下一张' })
      const previous = gallery.getByRole('button', { name: '上一张' })
      const open = gallery.locator('button:has(.gallery-image)')
      if (width < 500) await next.tap()
      else await next.click()
      await expect(gallery).toHaveAttribute('data-shot', '1')
      await expect(gallery.locator('.gallery-caption p')).toHaveText(film.shots[1].caption)
      if (width < 500) await open.tap()
      else await open.press('Enter')
      const dialog = page.getByRole('dialog')
      const image = dialog.locator('img')
      await expect(image).toHaveAttribute('alt', film.shots[1].alt)
      await expect.poll(() => image.evaluate((img) => img.naturalWidth)).toBe(1280)
      await dialog.getByRole('button', { name: '查看原尺寸' }).click()
      await expect.poll(() => image.evaluate((img) => img.clientWidth)).toBe(1280)
      await dialog.getByRole('button', { name: '适应窗口' }).click()
      await expect.poll(() => image.evaluate((img) => img.clientWidth)).toBeLessThanOrEqual(width)
      if (width < 500) {
        await page.setViewportSize({ width: 740, height: 360 })
        await dialog.getByRole('button', { name: '下一张' }).tap()
        await expect(image).toHaveAttribute('alt', film.shots[2].alt)
        await expect(dialog.locator('.topic-image-dialog-caption')).toBeInViewport({ ratio: 1 })
        await expect(dialog.getByRole('button', { name: /关闭/ })).toBeInViewport({ ratio: 1 })
        await dialog.getByRole('button', { name: '上一张' }).tap()
        await page.setViewportSize({ width, height: 830 })
        await dialog.getByRole('button', { name: /关闭/ }).tap()
      } else {
        await page.keyboard.press('Escape')
        await expect(open).toBeFocused()
      }
      await expect(dialog).not.toBeVisible()
      await expect(gallery).toHaveAttribute('data-shot', '1')
      if (width < 500) await previous.tap()
      else await previous.click()
      await expect(gallery).toHaveAttribute('data-shot', '0')
      const expand = gallery.getByRole('button', { name: '放大图集' })
      expect((await expand.boundingBox())!.height).toBeGreaterThanOrEqual(44)
      if (width < 500) await expand.tap()
      else await expand.press('Enter')
      await expect(dialog).toBeVisible()
      await page.keyboard.press('Escape')
      await expect(expand).toBeFocused()
    })

    for (let first = 0; first < entries.length; first += 5) {
      test(
        'read the poster and inspect each shot, titles ' + (first + 1) + ' onward',
        async ({ page }, info) => {
          test.setTimeout(90000)
          const scripts: string[] = []
          page.on('pageerror', (error) => scripts.push(error.message))
          for (const [id, slug] of entries.slice(first, first + 5)) {
            const film = topicFilms[id]
            await page.goto('/topics/' + slug + '/#topic-film')
            const figure = page.locator('.topic-reader-layout #topic-film')
            await expect(figure).toBeFocused()
            const playable = film.video || film.shots.some((shot) => shot.clip)
            if (playable) {
              await expect(
                figure.getByRole('button', { name: '播放短片', exact: true }),
              ).toBeVisible()
              await expect(figure.getByRole('slider')).toBeVisible()
            } else {
              await expect(figure).toHaveClass(/topic-gallery/)
              await expect(figure.getByRole('button', { name: /播放/ })).toHaveCount(0)
              await expect(figure.getByRole('slider')).toHaveCount(0)
              await expect(figure.locator('.film-time')).toHaveCount(0)
            }
            const frame = figure.locator(playable ? '.film-frame' : '.gallery-image').last()
            const caption = figure.locator(playable ? '.film-caption' : '.gallery-caption')
            await expect(frame).toHaveAttribute('alt', film.shots[0].alt)
            await expect
              .poll(() => frame.evaluate((el: HTMLImageElement) => el.naturalWidth))
              .toBeGreaterThan(0)
            const shotBox = (await figure.boundingBox())!
            if (width < 500) {
              const toolbar = (await page.locator('.topic-reader-tools').boundingBox())!
              expect(shotBox.y).toBeGreaterThanOrEqual(toolbar.y + toolbar.height)
            }
            // Capture the visible panel without asking WebKit to re-center a focused element.
            await page.screenshot({
              path: info.outputPath(id + '-' + width + '.png'),
              clip: { ...shotBox, height: Math.min(shotBox.height, 830 - shotBox.y) },
            })
            for (const [i, shot] of film.shots.entries()) {
              const button = figure.getByRole('button', {
                name: (playable ? '定格：' : '查看图片：') + shot.label,
                exact: true,
              })
              if (width < 500) await button.tap()
              else await button.press('Enter')
              if (playable) await expect(figure).toHaveAttribute('data-playing', 'false')
              await expect(figure).toHaveAttribute('data-shot', String(i))
              await expect(caption.locator('p')).toHaveText(shot.caption)
              if (shot.material) await expect(caption).toContainText(shot.material)
              await expect(frame).toHaveAttribute('alt', shot.alt)
              await expect
                .poll(() =>
                  frame.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0),
                )
                .toBe(true)
              await expect(button).toHaveAttribute('aria-pressed', 'true')
              expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44)
            }
            await expect(figure.locator('video')).toHaveCount(0)
            const source = figure.locator(playable ? '.film-credit a' : '.gallery-credit a')
            await expect(source).toHaveAttribute('href', /sources\.html#|^https?:/)
            expect(
              await page.evaluate(() => document.documentElement.scrollWidth),
            ).toBeLessThanOrEqual(width)
          }
          expect(scripts).toEqual([])
        },
      )
    }
  })
}

test.describe('mobile gallery gestures', () => {
  test.use({ viewport: { width: 375, height: 812 }, hasTouch: true })
  test('horizontal swipes flip the page while vertical swipes scroll the article', async ({
    browserName,
    page,
  }) => {
    test.skip(browserName !== 'chromium', 'Native multi-step touch input requires CDP')
    await page.goto('/topics/' + articleSlugs['opium-wars'] + '/#topic-film')
    const gallery = page.locator('#topic-film.topic-gallery')
    await expect(gallery).toBeFocused()
    const image = gallery.locator('.gallery-image')
    const session = await page.context().newCDPSession(page)
    const nextFrame = () =>
      page.evaluate(() => new Promise<void>((done) => requestAnimationFrame(() => done())))
    const swipe = async (dx: number, dy: number, surface = image) => {
      const box = (await surface.boundingBox())!
      // Decelerate before lifting the finger. A fling can consume the next
      // tap as a request to stop scrolling instead of activating the image.
      const steps = 20
      for (let step = 0; step <= steps; step++) {
        const progress = 0.5 - (1 - step / steps) ** 3
        const x = box.x + box.width / 2 + dx * progress
        const y = box.y + box.height / 2 + dy * progress
        await session.send('Input.dispatchTouchEvent', {
          type: step ? 'touchMove' : 'touchStart',
          touchPoints: [{ x, y }],
        })
        await nextFrame()
      }
      await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    }
    await swipe(-130, 8)
    await expect(gallery).toHaveAttribute('data-shot', '1')
    await swipe(130, -8)
    await expect(gallery).toHaveAttribute('data-shot', '0')
    const dialog = page.getByRole('dialog')
    await expect(dialog).toHaveCount(0)
    await expect(image).toHaveAttribute('alt', topicFilms['opium-wars'].shots[0].alt)
    await image.evaluate((picture: HTMLImageElement) => picture.decode())
    // Check actionability, then use the same CDP touch stream for the tap.
    await image.tap({ trial: true })
    const events = await gallery.locator('.gallery-preview').evaluateHandle((button) => {
      const seen: string[] = []
      for (const type of ['pointerdown', 'pointerup', 'click']) {
        button.addEventListener(
          type,
          (event) => {
            if (event.isTrusted) seen.push(type)
          },
          { once: true, capture: true },
        )
      }
      return seen
    })
    const box = (await image.boundingBox())!
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: box.x + box.width / 2, y: box.y + box.height / 2 }],
    })
    await nextFrame()
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await expect.poll(() => events.jsonValue()).toEqual(['pointerdown', 'pointerup', 'click'])
    await expect(dialog).toBeVisible()
    const canvas = dialog.locator('.topic-image-canvas')
    await expect(canvas).toBeVisible()
    await swipe(-130, 4, canvas)
    await expect(gallery).toHaveAttribute('data-shot', '1')
    await expect(canvas).toHaveAttribute('data-zoomed', 'false')
    await dialog.getByRole('button', { name: '查看原尺寸' }).tap()
    await expect.poll(() => canvas.evaluate((node) => node.scrollLeft)).toBeGreaterThan(0)
    const left = await canvas.evaluate((node) => node.scrollLeft)
    await swipe(-130, 4, canvas)
    await expect.poll(() => canvas.evaluate((node) => node.scrollLeft)).toBeGreaterThan(left + 30)
    await expect(gallery).toHaveAttribute('data-shot', '1')
    await dialog.getByRole('button', { name: '上一张' }).tap()
    await expect(canvas).toHaveAttribute('data-zoomed', 'false')
    await dialog.getByRole('button', { name: /关闭/ }).tap()
    await expect(dialog).not.toBeVisible()
    const before = (await image.boundingBox())!.y
    await swipe(-12, -100)
    await expect.poll(async () => (await image.boundingBox())!.y).toBeLessThan(before - 30)
    await expect(gallery).toHaveAttribute('data-shot', '0')
    await expect(page.getByRole('dialog')).toHaveCount(0)
  })
})

test('opening a film link preserves keyboard focus on a player control', async ({ page }) => {
  await page.goto('/topics/porcelain-world/')
  const play = page.locator('.film-toggle')
  await play.evaluate(async (button) => {
    // The reader enters the player between resolving the fragment and laying out the article.
    history.replaceState(history.state, '', '#topic-activity')
    window.dispatchEvent(new HashChangeEvent('hashchange'))
    button.focus()
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
  })
  await expect(play).toBeFocused()
  await page.keyboard.press('Space')
  await expect(page.locator('.topic-film')).toHaveAttribute('data-playing', 'true')
})

for (const [slug, control] of [
  [articleSlugs['qin-unification'], '.film-toggle'],
  [articleSlugs['nanhai-shipwreck'], '.film-surface'],
] as const) {
  test('an early frame cannot rewind a film on play or resume: ' + slug, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    await page.goto('/topics/' + slug + '/#topic-film')
    const player = page.locator('.topic-film')
    await expect(player).toBeFocused()
    await page.clock.install()
    await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now() + 1000)))
    await page.evaluate(() => {
      // The browser can stamp a frame before the click handler starts the clock.
      const schedule = window.requestAnimationFrame.bind(window)
      window.requestAnimationFrame = (callback) => schedule((time) => callback(time - 24))
    })
    for (const shot of [0, 1]) {
      if (shot) await player.locator('.film-shots button').nth(shot).click()
      const progress = player.getByRole('slider')
      const at = Number(await progress.inputValue())
      await player.locator(control).click()
      await expect(player).toHaveAttribute('data-playing', 'true')
      await page.clock.runFor(16)
      await expect(player).toHaveAttribute('data-shot', String(shot))
      await page.clock.runFor(500)
      expect(Number(await progress.inputValue())).toBeGreaterThan(at)
      await player.locator('.film-toggle').click()
      await expect(player).toHaveAttribute('data-playing', 'false')
    }
    expect(errors).toEqual([])
  })
}

test('failed video falls back to a clock that pauses, seeks, finishes and replays', async ({
  page,
}) => {
  const id = 'silk-road'
  const film = topicFilms[id]
  await page.route('**/silk-road.mp4', (route) => route.abort())
  await page.goto('/topics/' + articleSlugs[id] + '/#topic-film')
  const figure = page.locator('.topic-film')
  await expect(figure).toBeFocused()
  await page.clock.install()
  await figure.getByRole('button', { name: '播放短片', exact: true }).click()
  await expect(figure.getByRole('status')).toHaveText(/正在使用分镜/)
  await page.clock.runFor(film.shots[0].seconds * 1000 + 250)
  await expect(figure).toHaveAttribute('data-shot', '1')
  await figure.getByRole('button', { name: '暂停', exact: true }).click()
  const progress = figure.getByRole('slider')
  const at = await progress.inputValue()
  await page.clock.runFor(3000)
  expect(await progress.inputValue()).toBe(at)
  await progress.press('End')
  await expect(figure.getByRole('button', { name: '重播', exact: true })).toBeVisible()
  await progress.press('ArrowLeft')
  await figure.getByRole('button', { name: '继续播放', exact: true }).click()
  await page.clock.runFor(400)
  await expect(figure).toHaveAttribute('data-playing', 'false')
  await figure.getByRole('button', { name: '重播', exact: true }).click()
  await expect(figure).toHaveAttribute('data-shot', '0')
})

test('motion footage follows the actual media clock and remains readable after a failed request', async ({
  page,
}) => {
  const film = topicFilms['silk-road']
  await page.goto('/topics/silk-road/#topic-film')
  const figure = page.locator('.topic-film')
  await figure.getByRole('button', { name: '播放短片', exact: true }).click()
  const video = figure.locator('video')
  await expect.poll(() => video.evaluate((el) => el.currentTime)).toBeGreaterThan(0)
  await video.evaluate((el, time) => {
    el.currentTime = time
  }, film.shots[0].seconds + 0.6)
  await expect(figure).toHaveAttribute('data-shot', '1')
  await figure.getByRole('button', { name: '暂停', exact: true }).click()
  await expect.poll(() => video.evaluate((el) => el.paused)).toBe(true)
  await page.route('**/silk-road.mp4', (route) => route.abort())
  await page.reload()
  await figure.getByRole('button', { name: '播放短片', exact: true }).click()
  await expect(figure.getByRole('status')).toHaveText(/正在使用分镜/)
  await expect(figure.locator('video')).toHaveCount(0)
  await figure.getByRole('button', { name: '定格：' + film.shots[2].label }).click()
  await expect(figure.locator('.film-caption')).toContainText(film.shots[2].caption)
})

test('porcelain detail opens on demand at its registered resolution and returns focus', async ({
  page,
}) => {
  await page.goto('/topics/porcelain-world/')
  const figure = page.locator('[data-article-block="media-met-202581"]')
  const open = figure.getByRole('button', { name: /^放大查看/ })
  await open.click()
  const dialog = page.getByRole('dialog', { name: /^图片详情/ })
  const image = dialog.locator('img')
  await expect.poll(() => image.evaluate((el) => el.naturalHeight)).toBe(1920)
  await dialog.getByRole('button', { name: '查看原尺寸' }).click()
  expect(await image.evaluate((el) => el.clientHeight)).toBe(1920)
  await dialog.getByRole('button', { name: '适应窗口' }).click()
  await expect(dialog.locator('.topic-image-canvas')).toHaveAttribute('data-zoomed', 'false')
  await page.keyboard.press('Escape')
  await expect(open).toBeFocused()
})

test('static edition serves film sources and individual stills without JavaScript', async ({
  browser,
  baseURL,
}) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false, baseURL })
  const page = await ctx.newPage()
  try {
    for (const [id, slug] of entries) {
      await page.goto('/topics/' + slug + '/')
      const film = topicFilms[id]
      const poster = page.locator('#topic-film')
      if (film.video || film.shots.some((shot) => shot.clip))
        await poster.locator('summary').click()
      else {
        await expect(poster.locator('summary, video')).toHaveCount(0)
        await expect(poster.locator('li').last()).toBeVisible()
      }
      await expect(poster.locator('li')).toHaveCount(film.shots.length)
      await expect(poster.locator('li').last()).toContainText(film.shots.at(-1)!.caption)
      if (film.video)
        await expect(poster.locator('video[controls]')).toHaveAttribute('preload', 'none')
    }
  } finally {
    await ctx.close()
  }
})

for (const [id, slug] of entries) {
  const film = topicFilms[id]
  const index = film.shots.findIndex((shot) => !!shot.clip)
  if (index < 0) continue
  test(id + ' process clip plays in the article timeline', async ({ page }) => {
    const start = film.shots.slice(0, index).reduce((t, s) => t + s.seconds, 0)
    await page.goto('/topics/' + slug + '/#topic-film')
    const figure = page.locator('.topic-film')
    await figure.getByRole('button', { name: '定格：' + film.shots[index].label }).click()
    await expect(figure.locator('video')).toHaveCount(0)
    await figure.getByRole('button', { name: '继续播放', exact: true }).click()
    const clip = figure.locator('video')
    await expect(clip).toHaveAttribute('src', '/' + film.shots[index].clip)
    await expect.poll(() => clip.evaluate((el) => el.currentTime)).toBeGreaterThan(0)
    await clip.evaluate((el) => {
      el.currentTime = 3.25
    })
    await expect
      .poll(async () => Number(await figure.getByRole('slider').inputValue()))
      .toBeGreaterThan(start + 3)
    await clip.evaluate((el) => {
      el.currentTime = el.duration - 0.2
    })
    if (index === film.shots.length - 1) {
      await expect(figure.getByRole('button', { name: '重播', exact: true })).toBeVisible()
    } else {
      await expect(figure).toHaveAttribute('data-shot', String(index + 1))
      await expect(figure).toHaveAttribute('data-playing', 'true')
    }
  })
}
