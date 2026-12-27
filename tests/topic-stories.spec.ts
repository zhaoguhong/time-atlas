import { expect, test, type Page } from '@playwright/test'
import { civilizationSeries, storyLinks, storyPath, type StoryId } from '../src/data/topic-stories'
import { stories } from '../src/stories/chapters'
import { articleSlug } from '../src/data/article-slugs'

const editions = Object.keys(storyLinks) as StoryId[]
const url = (id: StoryId) => '/' + storyPath(id)
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const stage = (page: Page) => page.locator('.story-screen')
const panel = (page: Page) => page.locator('.story-section[data-current="true"]')

async function ready(page: Page, num: number) {
  await expect(page.locator('.story-page')).toHaveAttribute('data-scene', String(num))
  await expect
    .poll(() =>
      panel(page).evaluate((el) =>
        Math.abs(el.getBoundingClientRect().top - el.parentElement!.getBoundingClientRect().top),
      ),
    )
    .toBeLessThanOrEqual(1)
}
async function jump(page: Page, num: number) {
  await page
    .locator('.story-track button')
    .nth(num - 1)
    .click()
  await ready(page, num)
}

for (const viewport of [
  { width: 1360, height: 820 },
  { width: 390, height: 844 },
  { width: 844, height: 390 },
  { width: 320, height: 568 },
]) {
  test.describe('stories on ' + viewport.width, () => {
    test.use({ viewport, hasTouch: viewport.width < 900, reducedMotion: 'reduce' })
    test('chapter list switches episodes and browser Back restores the original choices', async ({
      page,
      browserName,
    }) => {
      await page.goto(url('sichuan') + '#contest=2&scene=6')
      await ready(page, 6)
      const opener = button(page, '章节目录 6 / 6')
      const keyboard = viewport.width > 900
      if (keyboard) await opener.press('Enter')
      else await opener.tap()
      const dialog = page.getByRole('dialog', { name: '章节目录' })
      const toggle = dialog.locator('summary')
      await expect(toggle).toContainText('第 3 / 7 篇')
      if (viewport.width === 320) {
        const lineHeights = await toggle.evaluate((summary) => {
          const title = document.createRange()
          title.selectNodeContents(summary.firstChild!)
          return [...title.getClientRects()].map((line) => line.top)
        })
        expect(new Set(lineHeights).size).toBe(1)
      }
      const series = dialog.getByRole('navigation', { name: civilizationSeries.name })
      await expect(series).toBeHidden()
      if (keyboard) await toggle.press('Enter')
      else await toggle.tap()
      await expect(series.getByRole('link')).toHaveCount(civilizationSeries.topics.length - 1)
      await expect(series.locator('[aria-current="page"]')).toContainText(storyLinks.sichuan.title)
      expect(await dialog.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0)
      const first = series.getByRole('link', { name: storyLinks.southward.title })
      if (keyboard) {
        await page.keyboard.press(
          browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab',
        )
        await expect(first).toBeFocused()
        await first.press('Enter')
      } else await first.tap()
      await ready(page, 1)
      await expect(page).toHaveURL(/\/topics\/southward\/explore\/#scene=1$/)
      await page.goBack()
      await ready(page, 6)
      await expect(page).toHaveURL(/#contest=2&scene=6$/)
      // Back may restore a cached document, including the open dialog.
      if (await dialog.isVisible()) await page.keyboard.press('Escape')
      await opener.click()
      await dialog.locator('.story-jump').first().click()
      await ready(page, 1)
    })
    test('caravan water, waiting and partial deliveries survive sharing, including a route without enough supplies', async ({
      page,
    }) => {
      await page.goto(url('silk-road'))
      await ready(page, 1)
      const map = stage(page).locator('[data-region="hexi"]')
      await expect(map).toHaveAttribute('data-render', /^(relief|plane)$/)
      await button(page, '张掖').click()
      await expect(stage(page)).toContainText('张掖至敦煌')
      await button(page, '武威').click()
      await button(page, '俯视路线').click()
      await jump(page, 2)
      await expect(stage(page)).toContainText('货物 420 公斤')
      await page.getByRole('slider', { name: '丝货' }).press('ArrowRight')
      await expect(stage(page)).toContainText('货物 425 公斤')
      await page.getByRole('slider', { name: '丝货' }).press('ArrowLeft')
      await jump(page, 3)
      await button(page, '一处缺水').click()
      await expect(stage(page)).toContainText('酒泉至敦煌')
      await expect(panel(page)).toContainText('即使卸完货')
      await jump(page, 5)
      await expect(stage(page)).toContainText('止步于酒泉')
      await button(page, '恢复沿途补给').click()
      await jump(page, 4)
      await button(page, '试试多等两天').click()
      await expect(panel(page)).toContainText('差 240 公斤')
      await button(page, '卸下 48 捆').click()
      await expect(panel(page)).toContainText('能走通')
      await jump(page, 5)
      await expect(stage(page)).toContainText('送达 36 捆')
      await button(page, '分享当前一幕').click()
      const share = await page.getByLabel('分享链接').inputValue()
      expect(new URL(share).hash).toContain('cargo=36')
      await page.goto(url('silk-road') + '#scene=6')
      await ready(page, 6)
      await button(page, '信文与外封').click()
      await expect(stage(page).locator('img')).toHaveAttribute('src', /silk-road-letter\.webp/)
      await page.goto(share)
      await ready(page, 5)
      await expect(stage(page)).toContainText('送达 36 捆')
      await expect(button(page, '俯视路线')).toHaveAttribute('aria-pressed', 'true')
    })
    test('the Tang war maps lead from the pass to the poem and the grain route', async ({
      page,
    }) => {
      await page.goto(url('tang-turning-point'))
      await ready(page, 1)
      const choose = (name: string) =>
        panel(page).getByRole('button', { name, exact: true }).click()
      await choose('河东')
      await expect(panel(page)).toContainText('太原')
      await jump(page, 3)
      await choose('灵宝')
      await expect(panel(page)).toContainText('伏兵')
      await button(page, '看灵宝以西的地形剖面').click()
      await expect(stage(page).getByRole('slider')).toBeVisible()
      await jump(page, 6)
      await choose('安阳河')
      await expect(stage(page)).toContainText('两军溃散')
      await expect(stage(page).locator('svg.story-cartography > g > path[transform]')).toHaveCount(
        2,
      )
      await choose('河阳')
      await expect(panel(page)).toContainText('五百骑兵')
      await choose('陕州')
      await expect(panel(page)).toContainText('急应河阳役')
      await expect(panel(page).getByRole('link', { name: /读这一段.*河阳/ })).toHaveAttribute(
        'href',
        /^\/topics\/tang-turning-point\/\?via=.+#topic-paragraph-\d+$/,
      )
      await jump(page, 8)
      await choose('长安')
      await expect(panel(page)).toContainText('渭水')
    })
    test('one loan has an independent cash and grain balance, with no terrain requests', async ({
      page,
    }) => {
      const requested: string[] = []
      page.on('request', (r) => requested.push(new URL(r.url()).pathname))
      await page.goto(url('tax-money-markets'))
      await ready(page, 1)
      await button(page, '借 1000 文补足').click()
      await ready(page, 2)
      await expect(panel(page)).toContainText('利息 200 文')
      await jump(page, 3)
      await expect(stage(page)).toContainText('可卖 40 斗')
      await jump(page, 4)
      await expect(stage(page).getByRole('img')).toHaveAccessibleName(/卖出30斗/)
      await button(page, '每斗20文').click()
      await expect(stage(page)).toContainText('还欠 400 文')
      await page.reload()
      await ready(page, 4)
      await expect(page.getByRole('slider', { name: '每斗粮价' })).toHaveValue('20')
      await jump(page, 5)
      await panel(page)
        .getByRole('button', { name: /再多领五百文/ })
        .click()
      await expect(panel(page)).toContainText('秋欠 500 文')
      await jump(page, 3)
      await page.getByRole('slider', { name: '秋后实得' }).press('Home')
      await expect(stage(page)).toContainText('留粮还差 60 斗')
      await jump(page, 4)
      await expect(panel(page).getByRole('status')).toContainText('缺粮 60 斗，秋欠 1300 文')
      expect(
        requested.filter((path) =>
          /terrain\.bin|\/images\/terrain\/|\/assets\/(?:Expedition|StoryMap|Caravan|Shihao)-/.test(
            path,
          ),
        ),
      ).toEqual([])
    })
    test('a full artwork clears its caption and the zoomed original can be panned by keyboard', async ({
      page,
    }) => {
      await page.goto(url('xinhai-revolution'))
      await ready(page, 1)
      const photo = page.locator('.story-photo img')
      await expect
        .poll(() => photo.evaluate((element: HTMLImageElement) => element.naturalWidth))
        .toBeGreaterThan(0)
      const assertFull = async () => {
        await button(page, '看全图').click()
        await expect
          .poll(() =>
            photo.evaluate((el) => {
              const frame = el.parentElement!
              const image = el.getBoundingClientRect()
              const area = frame.getBoundingClientRect()
              const title = frame.querySelector('.stage-caption')!.getBoundingClientRect()
              const tools = frame.querySelector('.stage-tools')!.getBoundingClientRect()
              const action = frame.querySelector('.photo-fit')!.getBoundingClientRect()
              return (
                image.top >= area.top &&
                image.left >= area.left &&
                image.bottom <= title.top + 1 &&
                image.right <= tools.left &&
                (action.right <= tools.left || action.top >= tools.bottom)
              )
            }),
          )
          .toBe(true)
      }
      await assertFull()
      await button(page, '复位图片').click()
      await expect(button(page, '看全图')).toBeVisible()
      const frame = page.locator('.story-photo')
      const coverWidth = await photo.evaluate((el: HTMLImageElement) => {
        const area = el.parentElement!
        return Math.max(area.clientWidth, (area.clientHeight * el.naturalWidth) / el.naturalHeight)
      })
      const rect = () =>
        photo.evaluate((el) => {
          const { x, width } = el.getBoundingClientRect()
          return { x, width }
        })
      await expect.poll(async () => (await rect()).width).toBeCloseTo(coverWidth, 1)
      await button(page, '放大细节').click()
      await expect(photo).toHaveAttribute('data-drag', 'on')
      await expect.poll(async () => (await rect()).width).toBeCloseTo(1.5 * coverWidth, 1)
      const { x } = await rect()
      await frame.press('ArrowRight')
      await expect.poll(async () => (await rect()).x).toBeCloseTo(x - 52, 1)
      await frame.press('ArrowLeft')
      await expect(page.locator('.story-page')).toHaveAttribute('data-scene', '1')
      await expect.poll(async () => (await rect()).x).toBeCloseTo(x, 1)
      expect(await stage(page).evaluate((el) => [el.scrollLeft, el.scrollTop])).toEqual([0, 0])
      await button(page, '复位图片').click()
      await page.goto(url('grand-canal') + '#scene=6')
      await ready(page, 6)
      await assertFull()
      await button(page, '放大画面').click()
      await expect(button(page, '铺满画面')).toBeVisible()
    })
    test('canal registers, gates, bottlenecks and shared state', async ({ page }) => {
      await page.goto(url('grand-canal'))
      await ready(page, 1)
      await jump(page, 2)
      await expect(stage(page).locator('polyline').first()).toBeVisible()
      await button(page, '1286').click()
      await expect(panel(page)).toContainText('144,615')
      await jump(page, 3)
      for (const name of ['驶入闸室', '关闭下闸', '从上游引水', '开启上闸', '驶出闸室'])
        await stage(page).getByRole('button', { name }).click()
      await expect(panel(page)).toContainText('已通过')
      await jump(page, 4)
      const stop = panel(page).getByRole('combobox', { name: '选择运河河段' })
      await stop.selectOption({ label: '清口 · 今淮安一带' })
      await expect(stage(page)).toContainText('清口')
      await jump(page, 5)
      await button(page, '运河停航').click()
      await expect(stage(page)).toContainText('京城还缺 7')
      const slider = page.getByRole('slider', { name: '海运配额' })
      await slider.press('End')
      await expect(stage(page)).toContainText('积在通州 3')
      await page.getByRole('slider', { name: '通州进京上限' }).press('End')
      await expect(stage(page)).toContainText('已满足需求')
      await button(page, '分享当前一幕').click()
      const share = await page.getByLabel('分享链接').inputValue()
      expect(share).toContain('sea=12')
      await page.goto(url('grand-canal') + '#scene=1')
      await ready(page, 1)
      await page.goto(share)
      await ready(page, 5)
      await expect(slider).toHaveValue('12')
      await expect(stage(page)).toContainText('已满足需求')
      await button(page, '恢复初始条件').click()
      await expect(stage(page)).toContainText('京城还缺 3')
      await button(page, '放大地图').click()
      await button(page, '复位地图').click()
      await jump(page, 6)
      await expect(page.locator('body')).toHaveCSS('margin', '0px')
    })
    test('vessel, artefacts and dating keep ambiguous material distinct', async ({ page }) => {
      await page.goto(url('nanhai-shipwreck'))
      await stage(page)
        .getByRole('button', { name: /^第11舱/ })
        .click()
      await expect(panel(page)).toContainText('银铤')
      await panel(page).getByRole('combobox').selectOption('10')
      await expect(panel(page)).toContainText('留白')
      await button(page, '放大画面').click()
      await expect(page.locator('.story-scroll')).toBeHidden()
      await stage(page)
        .getByRole('button', { name: /^第6舱/ })
        .click()
      await page.keyboard.press('Escape')
      await expect(panel(page)).toContainText('铁锅')
      await jump(page, 2)
      await button(page, '义窑瓷碗').click()
      await expect(stage(page).locator('img')).toHaveAttribute('src', /bowls.webp/)
      await button(page, '放大细节').click()
      await button(page, '复位图片').click()
      await jump(page, 3)
      await button(page, '德化').click()
      await expect(panel(page)).toContainText('内陆')
      await jump(page, 4)
      await button(page, '再看瓷碗').click()
      await expect(panel(page)).toContainText('推定为淳熙十年')
      await expect(stage(page).locator('.coin-start')).toBeVisible()
      await jump(page, 5)
      await button(page, '看扰动').click()
      await expect(panel(page)).toContainText('同一深度')
      await button(page, '资料与图源').click()
      await expect(page.getByRole('dialog')).toContainText('林唐欧')
      await button(page, '关闭').click()
      await expect(page.getByRole('dialog')).toBeHidden()
    })
    test('selected cities keep their map labels in dense areas and after zooming', async ({
      page,
    }) => {
      await page.goto(url('xinhai-revolution') + '#scene=4')
      await ready(page, 4)
      await expect(stage(page).locator('.story-pin[data-priority=true] span')).toHaveCount(2)
      await jump(page, 6)
      const cities = panel(page).getByRole('combobox', { name: '查看城市记录' })
      const names = await cities
        .locator('option')
        .evaluateAll((options) => options.slice(1).map((o) => (o as HTMLOptionElement).value))
      expect(names.length).toBeGreaterThan(20)
      async function checkPlace(city: string) {
        await cities.selectOption(city)
        const name = stage(page).locator('.story-pin[data-chosen=true] span')
        await expect(name).toHaveText(city === '武汉' ? '武汉三镇' : city)
        await expect(name).toBeInViewport()
        expect(
          await name.evaluate((el) => {
            const box = el.getBoundingClientRect()
            return el === document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)
          }),
        ).toBe(true)
      }
      for (const city of names) await checkPlace(city)
      for (let i = 0; i < 4; i++) await button(page, '放大地图').click()
      await checkPlace('广州')
      await checkPlace('北京')
      await expect(stage(page).locator('.story-cartography')).toHaveAttribute('data-drag', 'on')
      await expect(button(page, '查看广州')).toHaveCount(0)
      await button(page, '复位地图').click()
      await expect(button(page, '查看广州')).toBeVisible()
    })
    test('calendar jumps stay aligned through changing dispatch lists', async ({ page }) => {
      await page.goto(url('xinhai-revolution'))
      for (let i = 1; i <= 6; i++) {
        if (i > 1) await button(page, '下一幕').click()
        await ready(page, i)
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
          viewport.width,
        )
      }
      await button(page, '展开退位诏书').click()
      await expect(stage(page).locator('img')).toHaveAttribute('src', /edict.webp/)
      await button(page, '回到时间轴').click()
      const timeline = page.getByRole('slider', { name: '距武昌起义的天数' })
      await timeline.press('Home')
      await ready(page, 2)
      await expect(timeline).toHaveValue('0')
      await timeline.press('ArrowRight')
      await expect(timeline).toHaveValue('1')
      await expect(stage(page)).toContainText('1911年10月11日')
      await jump(page, 3)
      await expect(panel(page).locator('.revolution-list li')).toHaveCount(2)
      await jump(page, 4)
      await panel(page).locator('summary').click()
      await button(page, '山东宣布独立').click()
      await expect(timeline).toHaveValue('34')
      await button(page, '山东取消独立').click()
      await expect(timeline).toHaveValue('45')
      await panel(page).getByRole('combobox').selectOption('济南')
      await expect(panel(page).locator('.revolution-list')).toContainText('取消山东独立')
      await button(page, '清廷').click()
      await expect(panel(page).locator('.revolution-list')).toContainText('北京')
      await timeline.press('End')
      await ready(page, 6)
      await expect(timeline).toHaveValue('125')
      await expect(stage(page)).toContainText('1912年2月12日')
    })
  })
}

test('directory, reading edition, interactive chapters and search-engine fallback agree', async ({
  page,
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false })
  const staticPage = await context.newPage()
  try {
    await page.goto('/topics/')
    for (const id of editions) {
      await expect(page.locator('a.story-action[href="' + url(id) + '"]')).toHaveCount(1)
    }
    for (const id of editions) {
      await page.goto('/topics/' + articleSlug(id) + '/')
      await page.locator('.topic-story-link').click()
      await ready(page, 1)
      const title = storyLinks[id].title + ' · ' + storyLinks[id].format + ' · 山河纪'
      await expect(page).toHaveTitle(title)
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(storyLinks[id].title)
      await expect(page.getByRole('link', { name: '阅读原文' })).toHaveAttribute(
        'href',
        '/topics/' + articleSlug(id) + '/',
      )
      await staticPage.goto(page.url())
      await expect(staticPage).toHaveTitle(title)
      await expect(staticPage.locator('article h1')).toHaveText(storyLinks[id].title)
      await expect(staticPage.locator('article section h2')).toHaveCount(stories[id].scenes.length)
      const series = staticPage.locator('article nav[aria-label="' + civilizationSeries.name + '"]')
      const others = civilizationSeries.topics.filter((topic) => topic !== id)
      if (others.length < civilizationSeries.topics.length) {
        await staticPage.locator('article summary').click()
        await expect(series.locator('[aria-current="page"]')).toHaveText(storyLinks[id].title)
        expect(
          await series
            .locator('a')
            .evaluateAll((links) => links.map((link) => link.getAttribute('href'))),
        ).toEqual(others.map(url))
      } else await expect(series).toHaveCount(0)
      await expect(staticPage.locator('article a').first()).toHaveAttribute(
        'href',
        '/topics/' + articleSlug(id) + '/',
      )
    }
  } finally {
    await context.close()
  }
})

test('dialog titles are ready when keyboard focus enters, and Escape returns to the opener', async ({
  page,
}) => {
  await page.goto(url('grand-canal'))
  await ready(page, 1)
  for (const [label, title] of [
    ['资料与图源', '资料与图源'],
    ['分享当前一幕', '分享这一幕'],
    ['章节目录 1 / 6', '章节目录'],
  ]) {
    const opener = button(page, label)
    await expect(opener).toHaveAttribute('aria-haspopup', 'dialog')
    const firstFocus = await page.locator('.story-dialog').evaluateHandle((element) => {
      const entry = { title: '' }
      element.addEventListener(
        'focusin',
        () => {
          entry.title = element.querySelector('h2')?.textContent ?? ''
        },
        { once: true },
      )
      return entry
    })
    await opener.press('Enter')
    const dialog = page.getByRole('dialog', { name: title })
    await expect(dialog).toBeVisible()
    expect(await firstFocus.jsonValue()).toEqual({ title })
    await firstFocus.dispose()
    // Reopen immediately, before the browser necessarily fires its close event.
    await page.keyboard.press('Escape')
    await page.keyboard.press('Enter')
    await expect(dialog).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(opener).toBeFocused()
  }
})

test('space toggles playback from either pane and leaves buttons with native keyboard behavior', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(url('grand-canal') + '#scene=2')
  await ready(page, 2)
  for (const zone of ['.story-scroll', '.story-map']) {
    const pane = page.locator(zone)
    await pane.focus()
    await page.keyboard.down('Space')
    await expect(button(page, '暂停播放')).toBeVisible()
    await page.keyboard.down('Space')
    await page.keyboard.up('Space')
    await expect(button(page, '暂停播放')).toBeVisible()
    await pane.press('Space')
    await expect(button(page, '自动播放')).toBeVisible()
  }
  await button(page, '放大地图').press('Space')
  await expect(page.locator('.story-cartography')).toHaveAttribute('data-drag', 'on')
  await expect(button(page, '自动播放')).toBeVisible()
  await button(page, '自动播放').press('Space')
  await expect(button(page, '暂停播放')).toBeVisible()
  await page.locator('.story-map').press('ArrowRight')
  await expect(button(page, '自动播放')).toBeVisible()
  await ready(page, 2)
})
test('auto-advance uses the scene clock, manual exploration pauses, scrolling works both ways', async ({
  page,
}) => {
  await page.clock.install()
  await page.goto(url('grand-canal') + '#scene=-1&year=0')
  await ready(page, 1)
  const duration = await startClock(page)
  expect(duration).toBeGreaterThan(8000)
  await page.clock.fastForward(duration + 20)
  await ready(page, 2)
  await button(page, '放大地图').click()
  await expect(button(page, '自动播放')).toBeVisible()
  await page.clock.fastForward(50000)
  await ready(page, 2)
  await page.locator('.story-scroll').evaluate((el) => {
    el.scrollTop = (el.children[2] as HTMLElement).offsetTop
  })
  await ready(page, 3)
  await page.locator('.story-scroll').evaluate((el) => {
    el.scrollTop = 0
  })
  await ready(page, 1)
  await button(page, '章节目录 1 / 6').click()
  await page.locator('.story-jump').last().click()
  await ready(page, 6)
})

async function startClock(page: Page) {
  await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now() + 1000)))
  await button(page, '自动播放').click()
  await expect(button(page, '暂停播放')).toBeVisible()
  return page
    .locator('.story-track [aria-current] em')
    .evaluate(
      (el) =>
        parseFloat(el.style.animationDuration) *
        (el.style.animationDuration.endsWith('ms') ? 1 : 1000),
    )
}

test('playback operates the lock, resumes the same step, and yields to an inspection', async ({
  page,
}) => {
  await page.clock.install()
  await page.goto(url('grand-canal') + '#scene=3')
  await ready(page, 3)
  const duration = await startClock(page)
  await page.clock.fastForward(Math.floor(duration * 0.38))
  await expect(panel(page)).toContainText('引水')
  await expect(button(page, '从上游引水').first()).toBeVisible()
  await button(page, '暂停播放').click()
  await page.clock.fastForward(duration * 2)
  await ready(page, 3)
  await expect(panel(page)).toContainText('引水')
  await button(page, '自动播放').click()
  await page.clock.fastForward(Math.floor(duration * 0.17))
  await expect(panel(page)).toContainText('开启上闸')
  await button(page, '分享当前一幕').click()
  await expect(page.getByLabel('分享链接')).toHaveValue(/lock=3/)
  await page.clock.fastForward(duration)
  await expect(page.getByLabel('分享链接')).toHaveValue(/lock=3/)
  await page.keyboard.press('Escape')
  await stage(page).getByRole('button', { name: '开启上闸' }).click()
  await expect(button(page, '自动播放')).toBeVisible()
  await page.clock.fastForward(duration)
  await expect(panel(page)).toContainText('驶出闸室')
})

test('playback in the last chapter reaches the edict, then a new viewing starts at chapter one', async ({
  page,
}) => {
  await page.clock.install()
  await page.goto(url('xinhai-revolution') + '#scene=6')
  await ready(page, 6)
  const duration = await startClock(page)
  await expect(stage(page)).toContainText('1912年1月1日')
  await page.clock.fastForward(Math.floor(duration * 0.91))
  await expect(stage(page).getByRole('img')).toHaveAttribute('alt', /退位诏书/)
  await page.clock.fastForward(Math.ceil(duration * 0.1))
  await expect(button(page, '自动播放')).toBeVisible()
  await button(page, '自动播放').click()
  await ready(page, 1)
  await expect(stage(page)).toContainText('湖广铁路外债券')
})

test('the guided camera uses real cargo holds and manual selection takes control', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.clock.install()
  await page.goto(url('nanhai-shipwreck'))
  await ready(page, 1)
  const duration = await startClock(page)
  const hold = page.getByRole('combobox', { name: '选择船舱' })
  await expect(hold).toHaveValue('3')
  await page.clock.fastForward(Math.floor(duration * 0.8))
  await expect(hold).toHaveValue('11')
  await expect(panel(page)).toContainText('银铤')
  await hold.selectOption('6')
  await page.clock.fastForward(duration)
  await expect(hold).toHaveValue('6')
  await expect(panel(page)).toContainText('主桅')
})

test('the documentary follows a chosen army and stops for a manual day change', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.clock.install()
  await page.goto(url('marching-army') + '#scene=3&teams=0&troops=5')
  await ready(page, 3)
  const day = page.getByRole('slider', { name: '行军日次' })
  await expect(day).toHaveValue('10')
  const duration = await startClock(page)
  await expect(day).toHaveValue('0')
  await page.clock.fastForward(Math.floor(duration * 0.5))
  await expect(day).toHaveValue('5')
  await button(page, '前一天').click()
  await expect(button(page, '自动播放')).toBeVisible()
  await page.clock.fastForward(duration)
  await expect(day).toHaveValue('4')
  await expect(panel(page).getByRole('slider', { name: '士卒人数' })).toHaveValue('5')
})

test('the camp demonstration shows a full round trip and the last partial load before exhaustion', async ({
  page,
}) => {
  await page.clock.install()
  await page.goto(url('marching-army') + '#scene=5&supply=2&camp=25')
  await ready(page, 5)
  const day = page.getByRole('slider', { name: '驻营日次' })
  await expect(day).toHaveValue('25')
  const duration = await startClock(page)
  await expect(day).toHaveValue('0')
  let elapsed = 0
  for (const [i, [value, status]] of [
    ['1', '到北口'],
    ['2', '装粮'],
    ['3', '送到 600 吨'],
    ['42', '送到 536 吨'],
    ['100', '余 40 吨'],
  ].entries()) {
    const now = Math.ceil(((i + 1) * duration) / 6) + 10
    await page.clock.fastForward(now - elapsed)
    elapsed = now
    await expect(day).toHaveValue(value)
    await expect(stage(page)).toContainText(status)
  }
  await button(page, '前一天').click()
  await page.clock.fastForward(duration)
  await expect(day).toHaveValue('99')
})

test('resetting an account removes the stale debt but an untouched first scene preserves another story', async ({
  page,
}) => {
  await page.goto(url('tax-money-markets') + '#market=50&scene=5')
  await ready(page, 5)
  await page.goto(url('sichuan'))
  await ready(page, 1)
  await page.getByRole('link', { name: '返回历史专题' }).click()
  const resume = page.getByRole('region', { name: '上次的互动专题' })
  await resume.getByRole('link', { name: /继续推演.*第5幕/ }).click()
  await ready(page, 5)
  // Price was set before the loan, in the opposite order to the stored fields.
  await panel(page)
    .getByRole('button', { name: /再多领五百文/ })
    .click()
  await expect(panel(page)).toContainText('借 1500 文')
  await button(page, '重算一季').click()
  await ready(page, 1)
  await expect(page).toHaveURL(/#scene=1$/)
  await page.getByRole('link', { name: '返回历史专题' }).click()
  await expect(page.locator('.topic-directory')).toBeVisible()
  await expect(resume).toHaveCount(0)
})

test('replaying the railway bond after zooming the edict starts with a fresh photograph', async ({
  page,
}) => {
  await page.goto(url('xinhai-revolution') + '#day=125&edict=1&scene=6')
  await ready(page, 6)
  await button(page, '放大细节').click()
  await expect(button(page, '缩小细节')).toBeEnabled()
  await button(page, '重新观看').click()
  await ready(page, 1)
  await expect(stage(page).getByRole('img')).toHaveAttribute('src', /xinhai-bond/)
  await expect(button(page, '缩小细节')).toBeDisabled()
  await expect(button(page, '看全图')).toBeVisible()
})

test('directory resumes a saved scene without altering the original article or filters', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 })
  const directory = page.locator('.topic-directory')
  await page.goto(url('marching-army') + '#scene=3&march=5&teams=16&troops=4&irrelevant=skip')
  await expect(stage(page)).toContainText('日耗 44.8 吨 · 已用 224 吨')
  await page.getByRole('link', { name: '返回历史专题' }).click()
  const resume = directory.getByRole('region', { name: '上次的互动专题' })
  const link = resume.getByRole('link', { name: /继续推演.*第3幕/ })
  await expect(link).toHaveAttribute('href', /^\/topics\/marching-army\/explore\/#/)
  await expect(link).not.toHaveAttribute('href', /irrelevant/)
  await expect(directory).toBeVisible()
  expect(await directory.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true)
  await link.click()
  await ready(page, 3)
  await expect(page.getByRole('slider', { name: '行军日次' })).toHaveValue('5')
  await expect(panel(page).getByRole('slider', { name: '运夫人数' })).toHaveValue('16')
  await page.getByRole('link', { name: '返回历史专题' }).click()
  await resume.getByRole('button', { name: '清除上次的互动进度' }).click()
  await expect(resume).toHaveCount(0)
  await page.reload()
  await expect(directory).toBeVisible()
  await expect(resume).toHaveCount(0)
  await directory.getByRole('searchbox').fill('诸葛亮北伐')
  await expect(directory.locator('.tour-card')).toHaveCount(1)
  await expect(directory.locator('.story-action')).toHaveAttribute('href', url('marching-army'))
  await directory.locator('.story-action').click()
  await ready(page, 1)
  await page.getByRole('link', { name: '返回历史专题' }).click()
  await expect(directory.getByRole('searchbox')).toHaveValue('诸葛亮北伐')
})

test('a long drag across five chapters commits the final shared date without flooding history', async ({
  page,
}) => {
  await page.clock.install()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(url('xinhai-revolution') + '#scene=2')
  await ready(page, 2)
  await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now() + 1000)))
  const slider = page.getByRole('slider', { name: '距武昌起义的天数' })
  await slider.evaluate((el) => {
    let writes = 0
    let inputs = 0
    const original = history.replaceState.bind(history)
    history.replaceState = (...args) => {
      document.body.dataset.writes = String(++writes)
      return original(...args)
    }
    el.addEventListener('input', () => (document.body.dataset.inputs = String(++inputs)))
  })
  const box = (await slider.boundingBox())!
  const y = box.y + box.height / 2
  await page.mouse.move(box.x + 3, y)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width - 3, y, { steps: 135 })
  await page.mouse.up()
  await expect(slider).toHaveValue('125')
  await ready(page, 6)
  await expect(page).toHaveURL(/day=125&scene=6/)
  const metrics = await page.evaluate(() => document.body.dataset)
  expect(Number(metrics.inputs)).toBeGreaterThan(100)
  expect(Number(metrics.writes)).toBeLessThanOrEqual(3)
  await button(page, '分享当前一幕').click()
  await expect(page.getByLabel('分享链接')).toHaveValue(page.url())
  await page.reload()
  await ready(page, 6)
  await expect(slider).toHaveAttribute('aria-valuetext', '1912年2月12日')
})

test('blocked storage does not prevent a chapter link, controls or sharing', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('blocked')
      },
    }),
  )
  await page.goto(url('nanhai-shipwreck') + '#scene=1&hold=6')
  await expect(panel(page)).toContainText('主桅')
  await panel(page).getByRole('button', { name: '第11舱' }).click()
  await button(page, '分享当前一幕').click()
  await expect(page.getByLabel('分享链接')).toHaveValue(/hold=11/)
  await button(page, '关闭').click()
  await page.getByRole('link', { name: '返回历史专题' }).click()
  await expect(page.locator('.topic-directory')).toBeVisible()
})

test('a failed object photograph can reload in place while the reading remains available', async ({
  page,
}) => {
  const photo = '**/images/topic-films/world/nested-jar.webp'
  await page.route(photo, (route) => route.abort())
  await page.goto(url('nanhai-shipwreck') + '#scene=2')
  await ready(page, 2)
  await expect(stage(page)).toContainText('凝结物保留着罐子的轮廓')
  await expect(panel(page)).toContainText('大罐里，还有一摞小件')
  await page.unroute(photo)
  await button(page, '重新载入图片').click()
  await expect
    .poll(() =>
      stage(page)
        .locator('img')
        .evaluate((el: HTMLImageElement) => el.naturalWidth),
    )
    .toBeGreaterThan(0)
  await expect(button(page, '放大细节')).toBeEnabled()
})

for (const [width, height] of [
  [1280, 820],
  [320, 568],
  [390, 844],
  [844, 390],
]) {
  test(
    'cargo numbers stay distinct from the left and right stern compartments at ' + width,
    async ({ page }) => {
      await page.setViewportSize({ width, height })
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.goto(url('nanhai-shipwreck') + '#scene=1&hold=14')
      await ready(page, 1)
      const vessel = stage(page).locator('.vessel')
      const port = vessel.getByRole('button', { name: /^左艉尖舱/ })
      const starboard = vessel.getByRole('button', { name: /^右艉尖舱/ })
      await expect(vessel.getByRole('button')).toHaveCount(15)
      await expect(vessel.getByRole('button', { name: /^第\d+舱/ })).toHaveCount(15)
      const last = vessel.getByRole('button', { name: /^第15舱/ })
      const prior = vessel.getByRole('button', { name: /^第14舱/ })
      await expect(prior).toHaveAttribute('aria-pressed', 'true')
      await expect(port).toHaveCount(0)
      await expect(starboard).toHaveCount(0)
      const targets = await vessel
        .locator('button')
        .evaluateAll((buttons) => buttons.map((b) => b.getBoundingClientRect().toJSON()))
      expect(targets.every(({ x }, i) => !i || targets[i - 1].x < x)).toBe(true)
      expect(targets.every(({ width, height }) => width >= 24 && height >= 24)).toBe(true)
      // On narrow screens each number sits above or below its compartment.
      // Check the center of the cargo as well as the visible number.
      const sixth = (await vessel.locator('.vessel-bay').nth(5).boundingBox())!
      await page.mouse.click(sixth.x + sixth.width / 2, sixth.y + sixth.height / 2)
      await expect(panel(page).getByRole('combobox')).toHaveValue('6')
      await expect(panel(page)).toContainText('主桅旁的铁锅')
      await last.click()
      await expect(panel(page).getByRole('combobox')).toHaveValue('15')
      await expect(panel(page)).toContainText('留白')
      await button(page, '看船尾结构').click()
      await expect(vessel.getByRole('button')).toHaveCount(2)
      await expect(prior).toHaveCount(0)
      await expect(last).toHaveCount(0)
      await expect(starboard).toHaveAttribute('aria-pressed', 'true')
      const checkSides = async () => {
        // Observe both boxes in a single layout. Spanning two frames could
        // otherwise compare the compact port side to the expanded starboard.
        await expect
          .poll(() =>
            vessel.evaluate((el) => {
              const area = el.parentElement!
              const vertical = area.clientHeight > area.clientWidth * 1.12
              if (el.dataset.vertical !== String(vertical)) return false
              const [b, a] = [...el.querySelectorAll('[data-stern]')].map((e) =>
                e.getBoundingClientRect(),
              )
              if (!a || !b || !a.width || !b.height) return false
              return vertical
                ? Math.abs(a.y - b.y) < 1 && Math.abs(a.right - b.left) < 1
                : Math.abs(a.x - b.x) < 1 && Math.abs(b.bottom - a.top) < 1
            }),
          )
          .toBe(true)
      }
      await checkSides()
      await port.click()
      await expect(panel(page)).toContainText('左艉尖舱')
      await expect(panel(page)).toContainText('货物留白')
      await expect(page).toHaveURL(/hold=15/)
      await expect(page).toHaveURL(/stern=port/)
      await page.reload()
      await expect(port).toHaveAttribute('aria-pressed', 'true')
      await button(page, '放大画面').click()
      await checkSides()
      await starboard.click()
      await button(page, '退出大图').click()
      await expect(page).toHaveURL(/stern=starboard/)
      await expect(panel(page)).toContainText('右艉尖舱')
      await button(page, '回到第15舱查船货').click()
      await expect(page).not.toHaveURL(/stern=/)
      await expect(last).toHaveAttribute('aria-pressed', 'true')
      await button(page, '看船尾结构').click()
      await button(page, '按舱查货').click()
      await expect(panel(page).getByRole('combobox')).toHaveValue('15')
      await button(page, '资料与图源').click()
      await expect(
        page.getByRole('dialog').getByRole('link', { name: /Metal Trade/ }),
      ).toHaveAttribute(
        'href',
        'https://link.springer.com/content/pdf/10.1007/s11457-024-09400-y.pdf#page=5',
      )
      await expect(
        page.getByRole('dialog').getByRole('link', { name: /文史广东/ }),
      ).toHaveAttribute('href', 'https://www.gdwsw.gov.cn/wsgdxxyt/content/post_28342.html')
    },
  )
}

test.describe('short maps', () => {
  test.use({ viewport: { width: 320, height: 420 }, hasTouch: true, reducedMotion: 'reduce' })
  test('expanded maps offer the same cities and canal reaches as the reading pane', async ({
    page,
  }) => {
    for (const [id, scene, label, name] of [
      ['xinhai-revolution', 6, '城市', '广州'],
      ['grand-canal', 4, '河段', '清口'],
    ] as const) {
      await page.goto(url(id) + '#scene=' + scene)
      await ready(page, scene)
      const select = panel(page).getByRole('combobox')
      const names = await select.evaluate((el: HTMLSelectElement) =>
        Array.from(el.options)
          .filter((o) => o.value)
          .map((o) => o.text.split(' · ')[0].replace('嘉兴—杭州段', '江南')),
      )
      expect(names).toContain(name)
      const open = stage(page).getByRole('button', { name: new RegExp(label + '$') })
      await open.tap()
      const dialog = page.getByRole('dialog', { name: '选择' + label })
      const buttons = dialog.locator('form button')
      await expect(buttons).toHaveText(names)
      expect(
        await buttons.evaluateAll((els) =>
          els.every((el) => {
            const r = el.getBoundingClientRect()
            return r.height >= 44 && r.width >= 44
          }),
        ),
      ).toBe(true)
      await page.keyboard.press('Escape')
      await expect(dialog).toBeHidden()
      await button(page, '放大画面').tap()
      await open.press('Enter')
      await dialog.getByRole('button', { name, exact: true }).tap()
      await expect(dialog).toBeHidden()
      await expect(stage(page).locator('.story-pin[data-chosen=true] span')).toHaveText(name)
      await open.tap()
      await expect(dialog.getByRole('button', { name, exact: true })).toHaveAttribute(
        'aria-pressed',
        'true',
      )
      await button(page, '关闭').click()
      await button(page, '退出大图').tap()
      await expect(select.locator('option:checked')).toContainText(name)
      await page.reload()
      await expect(select.locator('option:checked')).toContainText(name)
    }
  })

  test('the calendar leaves room to reset and choose between nearby cities', async ({ page }) => {
    await page.goto(url('xinhai-revolution') + '#scene=5')
    await ready(page, 5)
    const map = stage(page)
    const priority = map.locator('.story-pin[data-priority=true] span')
    await expect(priority).toHaveCount(2)
    await button(page, '放大地图').tap()
    await expect(map.locator('.story-cartography')).toHaveAttribute('data-drag', 'on')
    await button(page, '复位地图').tap()
    await expect(map.locator('.story-cartography')).not.toHaveAttribute('data-drag', 'on')
    const city = panel(page).getByRole('combobox', { name: '查看城市记录' })
    const point = button(page, '查看苏州')
    const box = (await point.boundingBox())!
    const tap = () => page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2)
    await tap()
    const options = page.getByRole('dialog', { name: '选择地图上的地点' })
    await expect(options.getByRole('button', { name: '上海' })).toBeInViewport()
    await expect(options.getByRole('button', { name: '苏州' })).toBeInViewport()
    await page.keyboard.press('Escape')
    await expect(options).toBeHidden()
    await expect(city).toHaveValue('')
    await tap()
    await options.getByRole('button', { name: '苏州' }).tap()
    await expect(options).toBeHidden()
    await expect(city).toHaveValue('苏州')
    await expect(priority).toHaveText('苏州')
    await priority.tap()
    await expect(city).toHaveValue('')
    await point.press('Enter')
    await expect(city).toHaveValue('苏州')
    await expect(options).toBeHidden()
    await page.reload()
    await expect(city).toHaveValue('苏州')
  })
})

test.describe('small touch screen with dark controls', () => {
  test.use({
    viewport: { width: 320, height: 568 },
    hasTouch: true,
    reducedMotion: 'reduce',
    colorScheme: 'dark',
  })
  test('range controls and lock gates respond after closing successive relief maps', async ({
    page,
    context,
  }) => {
    for (const carrier of [0, 1, 2]) {
      const march = await context.newPage()
      await march.goto(url('marching-army') + '#scene=3&carrier=' + carrier)
      await ready(march, 3)
      await expect(march.locator('.march-map')).toHaveAttribute('data-render', 'relief')
      const troops = panel(march).getByRole('slider', { name: '士卒人数' })
      await expect(troops).toHaveValue('10')
      // Avoid WebKit's platform thumb painter while retaining native input behaviour.
      if (await march.evaluate(() => CSS.supports('selector(input::-webkit-slider-thumb)')))
        await expect(troops).toHaveCSS('appearance', 'none')
      await troops.press('Home')
      await expect(troops).toHaveValue('1')
      await expect(troops).toHaveCSS('--range-progress', '0%')
      await march.close()
    }

    await page.goto(url('grand-canal') + '#scene=3&lock=1')
    await ready(page, 3)
    for (const name of ['关闭下闸', '从上游引水', '开启上闸', '驶出闸室'])
      await stage(page).getByRole('button', { name }).tap()
    await expect(panel(page)).toContainText('已通过')
    await jump(page, 5)
    const quota = panel(page).getByRole('slider', { name: '海运配额' })
    await quota.press('End')
    await expect(quota).toHaveValue('12')
    await expect(quota).toHaveCSS('--range-progress', '100%')
    await expect(stage(page)).toContainText('积在通州 3')
  })
})

test('forced colours distinguish the active layout, chapter and transport choice', async ({
  page,
}) => {
  await page.emulateMedia({ forcedColors: 'active', colorScheme: 'dark', reducedMotion: 'reduce' })
  await page.goto('/topics/')
  const palette = await page.evaluate(() => {
    const probe = document.createElement('span')
    probe.style.cssText = 'forced-color-adjust:none; color:Canvas; background-color:CanvasText'
    document.body.append(probe)
    const { color, backgroundColor } = getComputedStyle(probe)
    probe.remove()
    return { color, backgroundColor }
  })
  const layout = page
    .getByRole('group', { name: '专题展示方式' })
    .getByRole('button', { pressed: true })
  await expect(layout).toHaveCSS('background-color', palette.backgroundColor)
  await expect(layout).toHaveCSS('color', palette.color)

  await page.goto(url('marching-army') + '#scene=3')
  await ready(page, 3)
  const steps = page.locator('.story-track button')
  const current = page.locator('.story-track [aria-current="step"] i')
  await expect(steps.first().locator('i')).toHaveCSS('background-color', palette.backgroundColor)
  await expect(steps.last().locator('i')).toHaveCSS('background-color', palette.color)
  await expect(current).toHaveCSS('border-top-width', '2px')
  const choices = panel(page).getByRole('group', { name: '运输方式' })
  const animal = choices.getByRole('button', { name: '驮畜' })
  await animal.click()
  await expect(animal).toHaveAttribute('aria-pressed', 'true')
  await expect(animal).toHaveCSS('background-color', palette.backgroundColor)
  await expect(animal).toHaveCSS('color', palette.color)
  await expect(choices.getByRole('button', { name: '人背' })).not.toHaveCSS(
    'background-color',
    palette.backgroundColor,
  )
})
