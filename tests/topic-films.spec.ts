import { expect, test } from '@playwright/test'
import { articleSlugs } from '../src/data/article-slugs'
import { topicFilms } from '../src/data/topic-films'

const entries = Object.entries(articleSlugs)
for (const width of [1366, 320]) {
  test.describe('topic films ' + width, () => {
    test.use({
      viewport: { width, height: 830 },
      hasTouch: width < 500,
      colorScheme: width < 500 ? 'dark' : 'light',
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
            const frame = figure.locator('.film-frame').last()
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
                name: '定格：' + shot.label,
                exact: true,
              })
              if (width < 500) await button.tap()
              else await button.press('Enter')
              await expect(figure).toHaveAttribute('data-playing', 'false')
              await expect(figure).toHaveAttribute('data-shot', String(i))
              await expect(figure.locator('.film-caption p')).toHaveText(shot.caption)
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
            const source = figure.locator('.film-credit a')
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

test('still-image clock pauses, seeks, finishes and replays', async ({ page }) => {
  const [id, film] = Object.entries(topicFilms).find(
    ([, f]) => !f.video && f.shots.every((s) => !s.clip),
  )!
  await page.goto('/topics/' + articleSlugs[id] + '/#topic-film')
  const figure = page.locator('.topic-film')
  await expect(figure).toBeFocused()
  await page.clock.install()
  await figure.getByRole('button', { name: '播放短片', exact: true }).click()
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
      await poster.locator('summary').click()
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
