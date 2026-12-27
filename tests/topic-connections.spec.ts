import { readFile } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'
import { storyLinks, storyPath, type StoryId } from '../src/data/topic-stories'
import { topicSeries, seriesPath } from '../src/data/topic-highlights'
import { topicDirectoryStorageKey } from '../src/lib/topic-directory'
import { storyPositionKey } from '../src/lib/story-position'
import { articleSlug } from '../src/data/article-slugs'
import paths from '../src/data/generated/question-routes.json' with { type: 'json' }

const story = (id: StoryId) => '/' + storyPath(id)
const article = (id: string) => '/topics/' + articleSlug(id) + '/'
const scene = (page: Page, n: number) => page.locator('.story-page[data-scene="' + n + '"]')
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const question = (page: Page) => page.getByRole('searchbox', { name: '搜索历史专题' })
const inPage = async (page: Page) =>
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy()

for (const width of [1366, 360]) {
  const touch = width < 700
  test.describe('专题之间 ' + width, () => {
    test.use({
      viewport: { width, height: touch ? 780 : 850 },
      hasTouch: touch,
      colorScheme: touch ? 'dark' : 'light',
      reducedMotion: 'reduce',
    })
    test('襄阳第六幕可查证、读正文、前往时空柱并携原选择返回', async ({ page }) => {
      await page.goto(story('xiangyang') + '#fall=1&scene=6')
      await expect(scene(page, 6)).toBeVisible()
      await expect(button(page, '元军断桥')).toHaveAttribute('aria-pressed', 'true')
      await button(page, '资料与图源').click()
      const lead = page.getByRole('region', { name: '本幕依据' })
      await expect(lead.getByRole('link').first()).toContainText('《阿术传》')
      await expect(lead).toContainText('浮桥及攻樊')
      await lead.getByRole('link', { name: /读这一段 · 先拆掉汉水上的浮桥/ }).click()
      const heading = page.locator('#topic-paragraph-22')
      await expect(heading).toBeFocused()
      await expect(heading).toBeInViewport({ ratio: 1 })
      await expect(page).toHaveURL(article('xiangyang') + '#topic-paragraph-22')
      const back = page.getByRole('link', { name: /返回第6幕 · 桥断了/ })
      await expect(back).toBeInViewport()
      await expect(back).toHaveAttribute('href', story('xiangyang') + '#fall=1&scene=6')
      await expect(page.locator('.pillar-stage,.map-canvas')).toHaveCount(0)
      // The focused heading will be off screen after the implicit scroll.
      // Mouse down must not move it back in between pointer down and up.
      await page.locator('.topic-event-link').filter({ hasText: '襄阳、樊城相继陷落' }).click()
      await button(page, '在时空柱中对照').click()
      await expect(page.locator('.pillar-stage')).toHaveAttribute('data-year', '1273')
      await button(page, '返回事件').click()
      await button(page, '返回专题').click()
      await expect(back).toBeVisible()
      if (touch) await back.tap()
      else await back.press('Enter')
      await expect(scene(page, 6)).toBeVisible()
      await expect(button(page, '元军断桥')).toHaveAttribute('aria-pressed', 'true')
      await inPage(page)
    })

    test('选中年份决定读哪一段和哪一条史料', async ({ page }) => {
      await page.goto(story('xiangyang') + '#scene=3')
      const link = page.getByRole('link', { name: '阅读原文', exact: true })
      await expect(link).toHaveAttribute('href', /#topic-paragraph-4$/)
      await button(page, '1134年 · 岳飞').click()
      await expect(link).toHaveAttribute('href', /#topic-paragraph-9$/)
      await button(page, '资料与图源').click()
      await expect(page.locator('.story-source')).toContainText('《岳飞传》')
      await page.keyboard.press('Escape')
      await link.click()
      await expect(page.locator('#topic-paragraph-9')).toBeFocused()
      await page.reload()
      await expect(page.locator('.topic-story-return')).toHaveAttribute(
        'href',
        story('xiangyang') + '#campaign=1&scene=3',
      )
      await page.goto(story('southward') + '#campaign=1&scene=5')
      await button(page, '资料与图源').click()
      await expect(page.locator('.story-source')).toContainText('《晋书》卷四十二《王濬传》')
      await expect(page.locator('.story-source')).toContainText('蜀中造船')
      await expect(page.locator('.story-source a').last()).toHaveAttribute(
        'href',
        /#topic-paragraph-16$/,
      )
      await page.goto(article('xiangyang') + '?via=https%3A%2F%2Fexample.org%2F#topic-paragraph-9')
      await expect(page.locator('#topic-paragraph-9')).toBeFocused()
      await expect(page.locator('.topic-story-return')).toHaveCount(0)
    })

    test('从整句问题到军粮、运河与青苗钱，海岸线说明资料边界', async ({ page }) => {
      await page.goto('/topics/')
      const input = question(page)
      await input.fill('古代十万大军每天需要消耗多少粮食？')
      const results = page.locator('.topic-directory-item')
      await expect(results).toHaveCount(1)
      await expect(results.locator('.story-action')).toHaveAttribute(
        'href',
        story('marching-army') + '#scene=3',
      )
      await input.fill('五丈原雨天挑战')
      await expect(results.locator('.story-action')).toHaveAttribute(
        'href',
        story('marching-army') + '#challenge=rain&scene=5',
      )
      await input.fill('襄樊浮桥断了会怎样')
      await expect(results.locator('.story-action')).toHaveAttribute(
        'href',
        story('xiangyang') + '#fall=1&scene=6',
      )
      await input.fill('如果没有京杭大运河，北京能否长期成为都城？')
      await expect(page.locator('.topic-answer')).toContainText('相关案例')
      await expect(results.locator('.story-action')).toHaveAttribute(
        'href',
        story('grand-canal') + '#closure=2&transfer=12&months=3&month=3&scene=5',
      )
      await input.fill('海岸线的变化如何改变中国历史？')
      await expect(results).toHaveCount(1)
      await expect(page.locator('.topic-answer')).toContainText('范公堤')
      await expect(results.locator('.topic-directory-section-link')).toContainText('盐城的灶户')
      await input.fill('哪里能看历代海岸线对比图？')
      await expect(results).toHaveCount(0)
      await expect(page.locator('.topic-directory-empty')).toContainText('现代岸线')
      await page
        .locator('.topic-directory-empty')
        .getByRole('button', { name: '只查“海运”' })
        .click()
      await expect(results.first()).toBeVisible()
      await button(page, '清除全部筛选').click()
      await page.locator('.topic-ask summary').click()
      await page
        .locator('.topic-ask')
        .getByRole('button', { name: /北宋农户遇到灾年/ })
        .click()
      await expect(results.locator('.story-action')).toHaveAttribute(
        'href',
        story('tax-money-markets') + '#harvest=75&market=20&debate=2&defer=1&scene=5',
      )
      await inPage(page)
      await input.fill('古代十万大军每天需要消耗多少粮食？')
      await page.locator('#topic-action-marching-army').click()
      await expect(scene(page, 3)).toBeVisible()
      await expect(page.locator('.story-section[data-current=true]')).toContainText(
        '士卒 80 吨，运输队 16 吨',
      )
    })

    test('系列直达优先于旧筛选，可以复制整组并按顺序阅读', async ({ page }) => {
      await page.addInitScript((key) => {
        if (!localStorage.getItem(key))
          localStorage.setItem(
            key,
            JSON.stringify({
              query: '襄阳',
              subject: '知识与文化',
              format: '文物探索',
              series: '中国文明的底层逻辑',
            }),
          )
        Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true })
      }, topicDirectoryStorageKey)
      const series = topicSeries.find((s) => s.slug === 'civilization')!
      const url = '/' + seriesPath(series)
      await page.goto(url)
      await expect(question(page)).toHaveValue('')
      await expect(page.locator('.topic-directory-item')).toHaveCount(7)
      await expect(page.getByRole('combobox', { name: '专题系列' })).toHaveValue(series.name)
      await expect(page.locator('.topic-directory-item .story-action')).toHaveCount(7)
      expect(
        await page
          .locator('.topic-directory-item .story-action')
          .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('href'))),
      ).toEqual(series.topics.map((id) => story(id as StoryId)))
      await button(page, '分享系列').click()
      const copy = page.getByRole('textbox', { name: '复制系列链接' })
      await expect(copy).toBeFocused()
      await expect(copy).toHaveValue(new URL(url, page.url()).href)
      await inPage(page)
      await page.getByRole('combobox', { name: '专题系列' }).selectOption({ label: '全部系列' })
      await expect(page).toHaveURL('/topics/')
      await expect(page.locator('.topic-directory-item')).toHaveCount(22)
      await page.getByRole('combobox', { name: '专题系列' }).selectOption(series.name)
      await expect(page).toHaveURL(url)
      await page.locator('.topic-directory-item .tour-card').nth(1).click()
      await expect(page.locator('.topic-introduction h1')).toBeVisible()
      await button(page, '全部专题').click()
      await expect(page).toHaveURL(url)
      await expect(page.locator('.topic-directory-item')).toHaveCount(7)
    })

    test('跨系列搜索保留原问题、布局和键盘位置', async ({ page }) => {
      await page.goto('/topics/series/civilization/')
      await button(page, '紧凑列表').click()
      const query = question(page)
      const full = button(page, '在全部专题中搜索')
      const results = page.locator('.topic-directory-item')
      const text = '为什么关中曾经如此重要，后来政治中心却东移了？'
      await query.fill(text)
      await expect(results).toHaveCount(0)
      await expect(page.locator('.topic-directory-empty')).toContainText('全部专题中有 1 篇')
      if (touch) await full.tap()
      else await full.press('Enter')
      await expect(page).toHaveURL('/topics/')
      await expect(query).toHaveValue(text)
      await expect(page.locator('.topic-directory')).toHaveAttribute('data-topic-layout', 'list')
      await expect(page.locator('.topic-answer')).toBeFocused()
      await expect(results).toHaveCount(1)
      await expect(results.locator('.tour-card')).toHaveAttribute('href', article('guanzhong'))
      await page.getByRole('combobox', { name: '专题系列' }).selectOption('中国文明的底层逻辑')
      await query.fill('水下七刻')
      await full.press('Enter')
      await expect(results.first().locator('.tour-card')).toBeFocused()
      await expect(query).toHaveValue('水下七刻')
      await results.first().locator('.topic-directory-section-link').press('Enter')
      await expect(page).toHaveURL(article('qin-unification') + '#topic-paragraph-3')
      await expect(page.locator('#topic-paragraph-3')).toBeFocused()
      await inPage(page)
    })
  })
}

test('六条问题路线都能到下一站，退出后不影响独立阅读', async ({ page }) => {
  test.setTimeout(120_000)
  await page.setViewportSize({ width: 390, height: 844 })
  const trail = page.getByRole('navigation', { name: '问题连读' })
  for (const [id, route] of Object.entries(paths)) {
    await page.goto('/directory/#question-' + id)
    await page
      .locator('#question-' + id + ' a')
      .first()
      .click()
    for (const [i, step] of route.steps.entries()) {
      await expect(trail).toBeVisible()
      await expect(trail).toContainText(route.title)
      await expect(trail).toContainText(`${i + 1} / ${route.steps.length}`)
      await expect(page).not.toHaveURL(/guide=/)
      expect(new URL(page.url()).pathname).toBe('/' + step.href.split(/[?#]/)[0])
      await inPage(page)
      if (i + 1 < route.steps.length)
        await trail.getByRole('link', { name: '下一站 · ' + route.steps[i + 1].label }).click()
    }
    await trail.getByRole('button', { name: '退出连读' }).click()
    await expect(trail).toHaveCount(0)
    await page.reload()
    await expect(trail).toHaveCount(0)
  }
})

test('敦煌地点直接打开商队补给、商人的信和经卷', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  const links = page.getByRole('navigation', { name: '相关专题' })
  for (const [name, destination] of [
    ['跟商队找水', story('silk-road') + '#water=1&station=3&scene=3'],
    ['读商人的信', article('silk-road') + '#topic-activity'],
    ['展开一卷《金刚经》', article('buddhist-texts-and-networks') + '#diamond-scroll'],
  ]) {
    await page.goto('/places/dunhuang/')
    await expect(page.locator('#city-guide li')).toHaveCount(3)
    await expect(links.getByRole('link')).toHaveCount(3)
    await expect(page.locator('.question-trail')).toHaveCount(0)
    await inPage(page)
    await links.getByRole('link', { name }).press('Enter')
    await expect(page).toHaveURL(destination)
    if (name === '跟商队找水') await expect(scene(page, 3)).toBeVisible()
    else await expect(page.locator(new URL(page.url()).hash)).toBeFocused()
  }
})

test('不用脚本也能看完整系列顺序、打开地点和题目的文字版', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL })
  try {
    for (const series of topicSeries) {
      await page.goto('/' + seriesPath(series))
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(series.name)
      const entries = page.getByRole('list', { name: '系列阅读顺序' }).locator('li > a:first-child')
      await expect(entries).toHaveCount(series.topics.length)
      expect(
        await entries.evaluateAll((nodes) => nodes.map((n) => n.getAttribute('href'))),
      ).toEqual(series.topics.map(article))
    }
    await page.goto('/places/dunhuang/')
    await page.getByRole('link', { name: '跟商队找水' }).click()
    await expect(page.locator('article h1')).toHaveText(storyLinks['silk-road'].title)
    await expect(page.locator('[id="water=1&station=3&scene=3"] + h2')).toContainText('两次补给')
    for (const [topic, preset, title] of [
      ['marching-army', 'challenge=return&scene=5', '在五丈原等一百天'],
      ['marching-army', 'challenge=rain&scene=5', '在五丈原等一百天'],
      ['xiangyang', 'fall=1&scene=6', '桥断了，城还在对岸'],
    ] as const) {
      await page.goto(story(topic) + '#' + preset)
      await expect(page.locator('[id="' + preset + '"] ~ h2')).toHaveText(title)
    }
  } finally {
    await page.close()
  }
})

test('顶栏的整句搜索直达所选场景，不将缺资料的问题导向现代海岸', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 860 })
  await page.goto('/topics/')
  const input = page.getByRole('combobox', { name: '搜索历史事件、人物或地名' })
  await input.fill('哪里能看历代海岸线对比图？')
  await expect(page.getByText(/目前缺少可对照的历代海岸线地图/)).toBeVisible()
  await expect(page.locator('#history-search-options').getByRole('option')).toHaveCount(0)
  await input.fill('古代十万大军每天需要消耗多少粮食？')
  const first = page.locator('#history-search-options').getByRole('option').first()
  await expect(first).toContainText('十万大军')
  await input.press('Enter')
  await expect(page).toHaveURL(story('marching-army') + '#scene=3')
  await expect(scene(page, 3)).toBeVisible()
  await page.goto('/topics/')
  await input.fill('五丈原驻守百日，还能全军返回吗？')
  await expect(first).toContainText('十万大军')
  await input.press('Enter')
  await expect(page).toHaveURL(story('marching-army') + '#challenge=return&scene=5')
  const fifth = scene(page, 5)
  await expect(fifth).toBeVisible()
  const life = fifth.getByRole('link', { name: '诸葛亮年谱 · 五丈原' })
  await life.click()
  await expect(page).toHaveURL(/point=zhugeliang-wuzhang/)
  await expect(page.locator('.journey-active-card')).toContainText('五丈原')
})

test('从全站搜索直达盐城选读，选读展开并可直接刷新', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 860 })
  await page.goto('/topics/')
  const input = page.getByRole('combobox', { name: '搜索历史事件、人物或地名' })
  await input.fill('海岸线的变化如何改变中国历史？')
  await expect(page.locator('#history-search-options').getByRole('option').first()).toContainText(
    '盐城',
  )
  await input.press('Enter')
  const heading = page.getByRole('heading', { name: '海岸线移了，盐城的灶户怎么办？' })
  await expect(heading).toBeInViewport()
  await expect(page).toHaveURL(/\/topics\/rivers-and-cities\/#topic-paragraph-\d+$/)
  await page.setViewportSize({ width: 360, height: 760 })
  await page.reload()
  await expect(heading).toBeInViewport()
  await expect(page.getByText(/旧河口少了从上游来的泥沙/)).toBeVisible()
  await inPage(page)
})

test('从目录直接开挑战，刷新和分享均不带原方案，退出后仍可继续驻营', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const army = story('marching-army')
  const plan =
    army + '#origin=1&season=3&carrier=1&troops=8&teams=15&supply=2&camp=20&view=top&scene=5'
  const camp = page.getByRole('slider', { name: '驻营日次' })
  await page.goto(plan)
  await expect(camp).toHaveValue('20')
  await page.getByRole('link', { name: '返回历史专题' }).click()
  await page.locator('.topic-directory-item').getByRole('link', { name: '挑战百日撤军' }).click()
  await expect(page).toHaveURL(army + '#challenge=return&scene=5')
  await page.getByRole('group', { name: '选择运夫人数' }).getByRole('button').nth(1).click()
  await expect(page).toHaveURL(army + '#challenge=return&crew=10&scene=5')
  await page.reload()
  await button(page, '分享这道题').click()
  await expect(page.getByLabel('分享链接')).toHaveValue(
    new URL(army + '#challenge=return&scene=5', page.url()).href,
  )
  await page.keyboard.press('Escape')
  await button(page, '退出挑战').click()
  await expect(camp).toHaveValue('20')
  await expect(page).toHaveURL(plan)
  await inPage(page)
})

test('分篇续读能单独清除、导出和合并，导入时保留本机方案', async ({ page }, info) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const saved = page.locator('.topic-saved-scene')
  const army = story('marching-army') + '#challenge=return&crew=10&replay=1&scene=5'
  const river = story('southward') + '#campaign=1&scene=5'
  await page.goto(army)
  await expect(scene(page, 5)).toBeVisible()
  await page.goto(river)
  await expect(scene(page, 5)).toBeVisible()
  await page.getByRole('link', { name: '返回历史专题' }).click()
  await expect(saved).toHaveCount(2)
  const last = page.getByRole('region', { name: '上次的互动专题' })
  await expect(last.getByRole('link')).toHaveAttribute('href', river)
  const plan = saved.filter({ hasText: '在五丈原等一百天' })
  await expect(plan.getByRole('link')).toHaveAttribute('href', army)
  async function openLibrary() {
    await page.goto('/')
    const open = button(page, '我的阅读')
    await page.getByRole('combobox', { name: '搜索历史事件、人物或地名' }).waitFor()
    if (!(await open.isVisible())) await button(page, '更多操作').click()
    await open.click()
    return page.getByRole('region', { name: '阅读备份' })
  }
  const library = await openLibrary()
  const download = page.waitForEvent('download')
  await library.getByRole('button', { name: '导出阅读备份' }).click()
  const file = info.outputPath('stories.json')
  await (await download).saveAs(file)
  const data = JSON.parse(await readFile(file, 'utf8'))
  expect(data.stories).toEqual([
    { id: 'southward', hash: river.split('#')[1] },
    { id: 'marching-army', hash: army.split('#')[1] },
  ])
  await page.goto('/topics/')
  await plan.getByRole('button').click()
  await expect(saved).toHaveCount(1)
  await expect(last.getByRole('link')).toHaveAttribute('href', river)
  const replacement = story('southward') + '#campaign=2&scene=5'
  await page.goto(replacement)
  await expect(scene(page, 5)).toBeVisible()
  await expect
    .poll(() =>
      page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).hash, storyPositionKey),
    )
    .toBe('campaign=2&scene=5')
  const shelf = await openLibrary()
  await shelf.locator('input[type=file]').setInputFiles(file)
  await expect(shelf.getByRole('status')).toContainText('互动进度')
  await page.goto('/topics/')
  await expect(last.getByRole('link')).toHaveAttribute('href', replacement)
  await expect(saved).toHaveCount(2)
  await plan.getByRole('link').click()
  await expect(page).toHaveURL(army)
  await expect(scene(page, 5)).toBeVisible()
})

for (const width of [320, 1240]) {
  test('图表可复核船只数量、放大器物、对照古城和棉业 ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: width < 400 ? 640 : 850 })
    await page.emulateMedia({
      colorScheme: width < 400 ? 'dark' : 'light',
      reducedMotion: 'reduce',
    })
    const lab = page.locator('.hlab')
    const marks = lab.locator('.hlab-vessels')
    await page.goto(article('opium-wars') + '#topic-activity')
    await lab.getByRole('button', { name: /马尾海战/ }).click()
    await expect(marks.nth(0).locator('svg')).toHaveCount(11)
    await expect(marks.nth(1).locator('svg')).toHaveCount(8)
    await expect(lab.locator('.hlab-key')).toContainText('另有两艘鱼雷艇')
    await expect(lab.locator('.hlab-stat-bar')).toHaveCount(0)
    await inPage(page)
    await page.goto(article('age-of-exploration') + '#topic-activity')
    await lab.getByRole('button', { name: /麦哲伦/ }).click()
    await expect(marks.locator('svg')).toHaveCount(5)
    await expect(marks.locator('svg[fill="currentColor"]')).toHaveCount(1)
    await expect(lab.locator('.hlab-card')).toContainText('1 艘 / 共 5 艘')
    await page.goto(article('porcelain-world') + '#topic-porcelain-lab')
    const photo = lab.locator('.hlab-object-photo')
    await expect(photo.locator('img')).toBeVisible()
    await button(page, '放大细看').press('Enter')
    await expect(photo).toHaveAttribute('data-zoomed', 'true')
    await button(page, '旋转半圈').click()
    await expect(photo).toHaveAttribute('data-turned', 'true')
    await expect(lab.locator('.hlab-object')).toContainText('王冠')
    await button(page, '有田青花盘').click()
    await expect(photo).toHaveAttribute('data-zoomed', 'false')
    await expect(photo).toHaveAttribute('data-turned', 'false')
    await expect(button(page, '旋转半圈')).toHaveCount(0)
    await inPage(page)
    await page.goto(article('west-asian-urban-worlds') + '#topic-activity')
    await lab.getByText('把三座古城放在一起看').click()
    const tabs = lab.getByRole('group', { name: '选择对照项目' }).getByRole('button')
    await tabs.nth(2).click()
    await expect(tabs.nth(2)).toHaveAttribute('aria-pressed', 'true')
    await inPage(page)
    await page.goto(article('industry-transport-and-life') + '#topic-activity')
    await lab.getByRole('button', { name: /兰开夏棉荒/ }).click()
    await expect(lab.getByRole('table')).toHaveAttribute('data-interrupted', 'true')
    await expect(lab.locator('tbody tr')).toHaveCount(3)
    expect(await lab.evaluate((node) => node.scrollWidth <= node.clientWidth + 1)).toBe(true)
    await inPage(page)
  })
}
