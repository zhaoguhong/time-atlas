import { expect, test } from '@playwright/test'
import { flagshipFilms } from '../src/data/topic-films-flagship'

for (const [topicId, film] of Object.entries(flagshipFilms)) {
  for (const phone of [false, true]) {
    test.describe(`${topicId} film · ${phone ? 'touch' : 'keyboard'}`, () => {
      test.use({
        viewport: phone ? { width: 390, height: 844 } : { width: 1280, height: 800 },
        hasTouch: phone,
        colorScheme: phone ? 'dark' : 'light',
        reducedMotion: 'reduce',
      })

      test('watch the local film and pause on each piece of evidence', async ({ page }) => {
        await page.goto(
          `/topics/${topicId}/${topicId === 'porcelain-world' ? '#topic-activity' : ''}`,
        )
        const figure = page.getByRole('figure', { name: film.title, exact: true })
        await expect(figure).toBeVisible()
        await expect(figure.getByRole('img', { name: film.shots[0].alt })).toBeVisible()
        const start = figure.getByRole('button', { name: '播放短片', exact: true })
        if (phone) await start.tap()
        else await start.press('Space')
        const video = figure.locator('video')
        await expect(video).toHaveAttribute(
          'src',
          new RegExp(film.video!.replace('.', '\\.') + '$'),
        )
        await expect.poll(() => video.evaluate((el) => el.currentTime)).toBeGreaterThan(0)
        await expect(video).toHaveJSProperty('duration', 27)
        await expect(video).toHaveJSProperty('videoWidth', 1440)
        const shots = figure.getByRole('group', { name: '选择镜头' })
        for (const i of [2, 1, 0]) {
          const shot = film.shots[i]
          const freeze = shots.getByRole('button', { name: '定格：' + shot.label })
          if (phone) await freeze.tap()
          else await freeze.press('Space')
          await expect(freeze).toHaveAttribute('aria-pressed', 'true')
          await expect(figure.locator('.film-caption')).toContainText(shot.caption)
          await expect(video).toHaveJSProperty('paused', true)
          await expect.poll(() => video.evaluate((el) => el.currentTime)).toBe(i * 9)
        }
        if (topicId === 'porcelain-world') {
          await expect(figure.locator('#topic-activity')).toBeAttached()
          await expect(page.getByRole('button', { name: /旋转纹章/ })).toHaveCount(0)
        }
        const credit = figure.getByRole('link', { name: new RegExp(film.credit.slice(0, 5)) })
        const sources = new URL((await credit.getAttribute('href')) ?? '', page.url())
        expect(sources.pathname).toMatch(/\/images\/topic-films\/flagship\/sources\.html$/)
        expect(sources.hash).toBe('#' + topicId)
        await page.goto(sources.href)
        await expect(page.locator(sources.hash).getByRole('listitem')).toHaveCount(3)
      })
    })
  }
}
