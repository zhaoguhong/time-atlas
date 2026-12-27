import { expect, test } from '@playwright/test'
import { articleSlugs } from '../src/data/article-slugs'
import { setSheet } from './mobile-sheet-helpers'
import { featureGroups, topicSeries } from '../src/data/topic-highlights'
import { storyLinks } from '../src/data/topic-stories'

const articleCount = Object.keys(articleSlugs).length

for (const width of [320, 1366]) {
  test('系列在三种布局和直接搜索时按导读顺序排列 ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 320 ? 568 : 852 })
    await page.goto('/topics/')
    const dir = page.locator('.topic-directory')
    const selected = dir.getByLabel('专题系列')
    const query = dir.getByRole('searchbox')
    const cards = dir.locator('.tour-card')
    const links = () => cards.evaluateAll((els) => els.map((el) => el.getAttribute('href')))
    for (const layout of ['图文卡片', '紧凑列表', '分类目录']) {
      await dir.getByRole('button', { name: layout }).click()
      for (const { name, topics } of topicSeries.slice(0, 2)) {
        const expected = topics.map((id) => '/topics/' + articleSlugs[id] + '/')
        await selected.selectOption(name)
        await expect.poll(links).toEqual(expected)
        await selected.selectOption({ value: '' })
        await query.fill(name)
        await expect.poll(links).toEqual(expected)
        await query.clear()
      }
    }
  })
  test('全站检索能在已打开的专题里换章节并再次定位同一节 ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 320 ? 568 : 852 })
    await page.goto('/topics/')
    const dir = page.locator('.topic-directory')
    await dir.locator('.tour-card[href="/topics/age-of-exploration/"]').click()
    await page.locator('.topic-reader-layout').waitFor()
    const top = page.getByRole('combobox', { name: '搜索历史事件、人物或地名' })
    for (const [word, n] of [
      ['哥伦布', 6],
      ['航海钟', 9],
      ['航海钟', 9],
    ] as const) {
      await page.locator('#topic-start').scrollIntoViewIfNeeded()
      await top.fill(word)
      await page.getByRole('option', { name: /章节 · (算错地球|三条跨洋航线)/ }).click()
      await expect(page.locator('#topic-paragraph-' + n)).toBeInViewport()
    }
    await page.getByRole('button', { name: '全部专题', exact: true }).click()
    await expect(dir).toBeVisible()
    await page.goto('/topics/age-of-exploration/#sea-clock')
    await page.locator('#sea-clock a').click()
    await expect(page).toHaveURL('/topics/age-of-exploration/longitude/')
    await expect(page.getByRole('slider', { name: '同一瞬间的港口时间' })).toBeVisible()
  })
  test('切换精选封面，目录和全站分别直达章节和互动场景 ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 320 ? 568 : 850 })
    await page.goto('/topics/')
    const library = page.locator('.topic-directory')
    const shelf = library.getByRole('region', { name: '精选专题' })
    const next = shelf.getByRole('button', { name: '换一组精选专题' })
    const editions = new Set<string>()
    for (let group = 0; group < featureGroups.length; group++) {
      const cards = shelf.getByRole('link')
      await expect(cards).toHaveCount(3)
      const ids = await cards.evaluateAll((list) =>
        list.map((card) => card.getAttribute('data-topic')!),
      )
      expect(new Set(ids).size).toBe(3)
      for (const id of ids) editions.add(id)
      for (const cover of await shelf.locator('img').all()) {
        await expect
          .poll(() => cover.evaluate((img) => (img as HTMLImageElement).naturalWidth))
          .toBeGreaterThan(0)
      }
      expect(await library.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0)
      await next.press('Enter')
      await expect(shelf.getByRole('status')).toContainText(
        '第 ' + (((group + 1) % featureGroups.length) + 1) + ' 组',
      )
    }
    expect([...editions]).toEqual(expect.arrayContaining(Object.keys(storyLinks)))
    expect(editions.size).toBe(featureGroups.length * 3)
    const query = library.getByRole('searchbox')
    await query.fill('龙尾洲')
    const target = '#topic-paragraph-17'
    await expect(library.locator('.topic-directory-section-link')).toHaveAttribute(
      'href',
      '/topics/xiangyang/' + target,
    )
    const fifth = library.getByRole('link', { name: /第5幕/ })
    await expect(fifth).toHaveAttribute('href', '/topics/xiangyang/explore/#scene=5')
    await fifth.click()
    await expect(page.locator('.story-page')).toHaveAttribute('data-scene', '5')
    await page.goBack()
    await expect(query).toHaveValue('龙尾洲')
    await library.locator('.topic-directory-section-link').click()
    await expect(page.locator(target)).toBeInViewport()
    const top = page.getByRole('combobox', { name: '搜索历史事件、人物或地名' })
    await top.fill('多等两天')
    await page.getByRole('option', { name: /多等两天/ }).click()
    await expect(page).toHaveURL(/\/topics\/silk-road\/explore\/#scene=4/)
    await expect(page.locator('.story-page')).toHaveAttribute('data-scene', '4')
  })

  test('同篇阅读与观看各续原处，系列能接着看，精选能返回原组 ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 320 ? 568 : 850 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/topics/southward/#topic-activity')
    const lab = page.locator('#topic-activity')
    await lab.getByRole('button', { name: '280年 · 灭吴' }).click()
    await lab.getByRole('link', { name: /280年/ }).click()
    await expect(page.locator('.story-page')).toHaveAttribute('data-scene', '5')
    await page.getByRole('link', { name: '返回历史专题' }).click()
    const dir = page.locator('.topic-directory')
    const rows = dir.locator('.topic-directory-resume')
    await expect(rows).toHaveCount(1)
    const read = rows.getByRole('button', { name: '继续阅读' })
    const view = rows.getByRole('link', { name: /继续观看.*第5幕/ })
    await expect(view).toHaveAttribute('href', /campaign=1/)
    await expect(read).toBeVisible()
    const v = await view.boundingBox(),
      r = await read.boundingBox()
    expect(v!.x + v!.width).toBeLessThanOrEqual(r!.x)
    await read.click()
    await expect(page.locator('.topic-introduction h1')).toContainText('南下统一')
    await page.getByRole('button', { name: '全部专题', exact: true }).click()
    await expect(rows).toHaveCount(1)
    await view.click()
    await expect(page.locator('.story-page')).toHaveAttribute('data-scene', '5')
    await page.getByRole('button', { name: '280年 · 灭吴' }).waitFor()
    await page.locator('.story-track button').last().click()
    const onward = page.getByRole('link', { name: /接着看.*襄阳/ })
    await expect(onward).toHaveAttribute('href', '/topics/xiangyang/explore/')
    await onward.click()
    await expect(page.locator('.story-page')).toHaveAttribute('data-scene', '1')
    await page.getByRole('link', { name: '返回历史专题' }).click()
    const series = dir.getByLabel('专题系列')
    await series.selectOption('中国文明的底层逻辑')
    await expect(dir.locator('.topic-pair-guide')).toContainText('中国文明的底层逻辑')
    const first = dir.locator('.tour-card').first()
    await expect(first).toContainText('为什么北方政权常能南下统一？')
    await dir.getByRole('button', { name: '清除全部筛选' }).click()
    const group = dir.getByRole('region', { name: '精选专题' })
    const more = group.getByRole('button', { name: '换一组精选专题' })
    for (let i = 1; i < featureGroups.length; i++) await more.click()
    await group.getByRole('link', { name: /借着风，绕过半个地球/ }).click()
    await expect(page.locator('#topic-activity')).toBeInViewport()
    await page.getByRole('button', { name: '全部专题', exact: true }).click()
    await expect(group.getByRole('link', { name: /借着风，绕过半个地球/ })).toBeVisible()
    await page.reload()
    await expect(group.getByRole('link', { name: /借着风，绕过半个地球/ })).toBeVisible()
    const porcelain = group.getByRole('link', { name: /瓷器上的订货人/ })
    await expect(porcelain).toHaveAttribute('href', '/topics/porcelain-world/#topic-porcelain-lab')
    await porcelain.press('Enter')
    await expect(page.locator('#topic-porcelain-lab')).toBeInViewport()
    await page.getByRole('button', { name: '全部专题', exact: true }).click()
    await expect(porcelain).toBeFocused()
    const lower = dir.getByRole('link', { name: '辨认瓷上纹章', exact: true })
    await lower.press('Enter')
    await expect(page.locator('#topic-porcelain-lab')).toBeInViewport()
    await page.getByRole('button', { name: '全部专题', exact: true }).click()
    await expect(lower).toBeFocused()
    await expect(lower).toBeInViewport()
  })

  test('专题检索直达原文和选读，保留独立互动筛选 ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 320 ? 620 : 850 })
    await page.goto('/topics/')
    const library = page.locator('.topic-directory')
    const query = library.getByRole('searchbox')
    await library.getByRole('button', { name: /独立互动/ }).click()
    const editions = Object.keys(storyLinks)
    await expect(library.locator('.story-action')).toHaveCount(editions.length)
    for (const id of editions)
      await expect(
        library.locator('a.story-action[href="/topics/' + articleSlugs[id] + '/explore/"]'),
      ).toHaveCount(1)
    await page.reload()
    await expect(library.getByLabel('体验形式')).toHaveValue('独立互动')
    await library.getByRole('button', { name: '清除全部筛选' }).click()
    await query.fill('馬匹')
    await expect(library.locator('.tour-card[href="/topics/industrial-revolution/"]')).toHaveCount(
      0,
    )
    await expect(library.locator('.tour-card[href="/topics/mongol-conquests/"]')).toHaveCount(1)
    for (const [word, slug, n] of [
      ['敦煌', 'translating-buddhist-texts', 0],
      ['王玠', 'translating-buddhist-texts', 17],
      ['玄奘', 'translating-buddhist-texts', 6],
      ['航海鐘', 'age-of-exploration', 9],
      ['水下七刻', 'chinese-statecraft', 3],
      ['秦始皇', 'chinese-statecraft', 0],
      ['三国', 'chinese-statecraft', 9],
    ] as const) {
      await query.fill(word)
      const target = '#topic-paragraph-' + n
      const link = library.locator('a[href="/topics/' + slug + '/' + target + '"]')
      await expect(link).toBeVisible()
      expect(await library.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0)
      await link.press('Enter')
      await expect(page.locator(target)).toBeInViewport()
      if (slug === 'chinese-statecraft' && n === 9) {
        const opt = page.locator('.topic-supplement').first()
        await expect(opt).toHaveAttribute('open', '')
        await expect(opt.locator('p').first()).toContainText('208年')
        await opt.locator('summary').click()
        await expect(opt).not.toHaveAttribute('open', '')
        await page.goto('/topics/chinese-statecraft/#topic-paragraph-12')
        await expect(page.locator('.topic-supplement').last()).toHaveAttribute('open', '')
      }
      await page.getByRole('button', { name: '全部专题', exact: true }).click()
      await expect(query).toHaveValue(word)
    }
  })
}
const creditTitle = '青苗钱与王安石变法：北宋国家为什么给农户放贷'
const creditQuestion = '王安石为什么要在青黄不接时借钱给农户？'
const creditLink = { name: `阅读专题：${creditTitle} · ${creditQuestion}`, exact: true }

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
  { width: 844, height: 390 },
  { width: 320, height: 568 },
]) {
  const touch = viewport.width < 900
  test.describe('目录直达互动 ' + viewport.width, () => {
    test.use({ viewport, hasTouch: touch })
    test('标题保留全文入口，操作链接在原页面打开对应互动', async ({ page }) => {
      await page.goto('/topics/')
      const library = page.locator('.topic-directory')
      await expect(library.locator('a.story-action')).toHaveCount(articleCount)
      const requests: string[] = []
      page.on('request', (req) => {
        if (req.isNavigationRequest() && req.frame() === page.mainFrame()) requests.push(req.url())
      })
      for (const [layout, label, slug, anchor] of [
        ['图文卡片', '比较远航路线', 'age-of-exploration', 'topic-activity'],
        ['紧凑列表', '辨认瓷上纹章', 'porcelain-world', 'topic-porcelain-lab'],
        ['分类目录', '沿丝路读信', 'silk-road', 'topic-activity'],
      ]) {
        const mode = library.getByRole('button', { name: layout, exact: true })
        await mode.click()
        const path = '/topics/' + slug + '/'
        const link = library.getByRole('link', { name: label, exact: true })
        await expect(link).toHaveAttribute('href', path + '#' + anchor)
        await expect(library.locator('a.tour-card[href="' + path + '"]')).toHaveCount(1)
        if (touch) await link.tap()
        else await link.press('Enter')
        await expect(page).toHaveURL(path)
        const section = page.locator('#' + anchor)
        await expect(section).toBeFocused()
        await expect(page.locator('#' + anchor + '-toggle')).toBeInViewport()
        if (slug === 'age-of-exploration') {
          await expect(section.getByRole('button', { name: /麦哲伦/ })).toBeVisible()
          await expect(page.locator('#sea-clock a')).toHaveAttribute(
            'href',
            '/topics/age-of-exploration/longitude/',
          )
        }
        if (slug === 'porcelain-world')
          await expect(section.getByRole('group', { name: '选择外销定制案例' })).toBeVisible()
        if (slug === 'silk-road')
          await expect(section.getByRole('group', { name: '粟特古信札地名图' })).toBeVisible()
        await page.getByRole('button', { name: '全部专题', exact: true }).click()
        await expect(mode).toHaveAttribute('aria-pressed', 'true')
        await expect(link).toBeInViewport()
        if (!touch) await expect(link).toBeFocused()
      }
      expect(requests).toEqual([])
    })
  })
}
test('键盘先于滚动打开专题，返回仍能找到原入口', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/topics/')
  const library = page.locator('.topic-directory')
  await library.getByRole('button', { name: '紧凑列表' }).click()
  const link = library.getByRole('link', { name: '辨认瓷上纹章', exact: true })
  // Reproduce activation before the browser scrolls the focused link into view.
  await link.evaluate((el) => el.focus({ preventScroll: true }))
  await expect(link).not.toBeInViewport()
  await page.keyboard.press('Enter')
  await expect(page.locator('#topic-porcelain-lab')).toBeFocused()
  await page.goBack()
  await expect(link).toBeFocused()
  await expect(link).toBeInViewport({ ratio: 1 })
  await page.keyboard.press('Enter')
  await expect(page.locator('#topic-porcelain-lab')).toBeFocused()
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByRole('button', { name: '全部专题', exact: true }).click()
  await expect(link).toBeFocused()
  await expect(link).toBeInViewport({ ratio: 1 })
})
test('外销瓷旧链接停在短片，纹章对照使用独立链接', async ({ page }) => {
  await page.goto('/topics/porcelain-world/#topic-activity')
  await expect(page.locator('#topic-film')).toBeFocused()
  await page.reload()
  await expect(page.locator('#topic-film')).toBeFocused()
  await page.goto('/topics/porcelain-world/#topic-porcelain-lab')
  await expect(page.locator('#topic-porcelain-lab')).toBeFocused()
  await expect(page.locator('#topic-porcelain-lab-toggle')).toBeInViewport()
  await page.reload()
  await expect(page.locator('#topic-porcelain-lab')).toBeFocused()
})

for (const [width, height] of [
  [1440, 900],
  [390, 844],
  [844, 390],
]) {
  test(`专题连续阅读、地图入口与分类 ${width}x${height}`, async ({ page }, info) => {
    await page.setViewportSize({ width, height })
    const compact = width <= 700 || height <= 540
    await page.goto('/#tour=grand-canal&step=-1')
    if (compact) await setSheet(page, 'reading')
    await page.getByRole('button', { name: '返回专题文章', exact: true }).click()
    const article = page.getByRole('region', { name: '专题讲解' })
    await expect(article).toContainText('元代大都为什么同时需要海运和内河')
    await expect(article).toContainText('永乐迁都与南旺分水：运河如何成为帝国命脉')
    const mapStop = article.locator('.topic-event-link[data-event-id="huitong-canal"]')
    await mapStop.scrollIntoViewIfNeeded()
    await expect(mapStop).toBeInViewport()
    await page.screenshot({ path: info.outputPath(`topic-article-${width}.png`) })
    await mapStop.click()
    if (compact) await setSheet(page, 'reading')
    await expect(page.locator('.event-detail h2')).toHaveText('元开凿会通河')
    await expect(page.locator('.topic-chapter-context')).toContainText('第 12 / 17 章')
    await page.getByRole('button', { name: '专题导读与目录', exact: true }).click()
    await expect(article).toContainText('元代大都为什么同时需要海运和内河')
    await page.goto('/topics/state-and-markets/')
    if (compact) await setSheet(page, 'reading')
    await expect(page.locator('.topic-introduction h1')).toHaveText(creditTitle)
    await expect(article).toContainText('抑配摊派与朝堂大辩论：为什么好心办成恶政')
    await expect(page.locator('.topic-chapter-list li')).toHaveCount(0)
    await expect(page.getByRole('button', { name: '查看专题地点', exact: true })).toHaveCount(0)
    await expect(page.getByRole('button', { name: '开始地图学习', exact: true })).toHaveCount(0)
    await page.screenshot({ path: info.outputPath(`new-topic-${width}.png`) })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    )
    // Explicitly leave the topic; directory classification does not alter event categories.
    await page.goto('/')
    const direct = page.locator('.main-nav').getByRole('button', { name: '历史专题', exact: true })
    if (await direct.isVisible()) await direct.click()
    else {
      await page.getByRole('button', { name: '更多操作', exact: true }).click()
      await page.getByRole('button', { name: '历史专题', exact: true }).last().click()
    }
    if (compact) await setSheet(page, 'reading')
    const chooseSubject = (name: string) =>
      width <= 700
        ? page.getByLabel('专题分类').selectOption(name)
        : page
            .getByRole('group', { name: '按分类浏览专题' })
            .getByRole('button', { name: name === '全部' ? '全部专题' : name, exact: true })
            .click()
    await chooseSubject('制度与社会')
    await expect(page.locator('.tour-card')).toHaveCount(3)
    const card = page.locator('.tours-panel').getByRole('link', creditLink)
    await expect(card).toHaveAttribute('href', '/topics/state-and-markets/')
    await expect(card.locator('.topic-directory-title')).toHaveText(creditQuestion)
    await chooseSubject('全部')
    await expect(page.locator('.tour-card')).toHaveCount(articleCount)
  })
}

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
  { width: 844, height: 390 },
]) {
  test(`文章目录切换、筛选保持与空结果 ${viewport.width}`, async ({ page }, info) => {
    await page.setViewportSize(viewport)
    await page.goto('/#view=tours')
    const library = page.locator('.topic-directory')
    await expect(library).toBeVisible()
    await expect(page.locator('.atlas-app')).toHaveAttribute('data-topic-reading', 'true')
    if (viewport.width <= 700) await expect(page.getByLabel('专题分类')).toBeVisible()
    if (viewport.width > 700)
      await expect(page.getByRole('group', { name: '按分类浏览专题' })).toBeVisible()
    const filters = library.locator('select:visible')
    await expect(filters).toHaveCount(viewport.width <= 700 ? 3 : 2)
    for (const field of await filters.all()) {
      const height = await field.evaluate((element) => element.getBoundingClientRect().height)
      expect(height).toBeGreaterThanOrEqual(40)
    }
    const search = page.getByRole('searchbox', { name: '搜索历史专题' })
    await search.fill('纸币')
    await expect(page.locator('.tour-card')).toHaveCount(1)
    for (const [label, layout] of [
      ['紧凑列表', 'list'],
      ['分类目录', 'directory'],
      ['图文卡片', 'cards'],
    ]) {
      await page.getByRole('button', { name: label, exact: true }).click()
      await expect(library).toHaveAttribute('data-topic-layout', layout)
      await expect(search).toHaveValue('纸币')
      await expect(page.locator('.tour-card')).toHaveCount(1)
    }
    await page.getByRole('button', { name: '紧凑列表', exact: true }).click()
    await page.reload()
    await expect(library).toHaveAttribute('data-topic-layout', 'list')
    await expect(search).toHaveValue('纸币')
    await page.screenshot({
      path: info.outputPath(`article-library-${viewport.width}.png`),
      fullPage: true,
    })
    await library.getByRole('link', creditLink).click()
    await expect(page).toHaveURL('/topics/state-and-markets/')
    await expect(page.locator('.topic-introduction h1')).toHaveText(creditTitle)
    await page.getByRole('button', { name: '全部专题', exact: true }).click()
    await expect(search).toHaveValue('纸币')
    await search.fill('这里没有匹配的专题名称')
    await expect(page.locator('.tour-card')).toHaveCount(0)
    await expect(library).toContainText('没有找到')
    await search.fill('')
    await expect(page.locator('.tour-card')).toHaveCount(articleCount)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      viewport.width,
    )
  })

  test(`文章段落恢复、地图返回与收藏 ${viewport.width}`, async ({ page }, info) => {
    await page.setViewportSize(viewport)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/topics/state-and-markets/')
    const panel = page.locator('#history-reading-content')
    const article = page.getByRole('region', { name: '专题讲解' })
    await expect(article).toContainText('抑配摊派与朝堂大辩论：为什么好心办成恶政')
    const contents = page.getByRole('navigation', { name: '文章目录', exact: true })
    if (viewport.width <= 900)
      await contents.getByRole('button', { name: '文章目录', exact: true }).click()
    await contents
      .getByRole('button', { name: '抑配摊派与朝堂大辩论：为什么好心办成恶政', exact: true })
      .click()
    await expect(
      article.getByRole('heading', { name: '抑配摊派与朝堂大辩论：为什么好心办成恶政' }),
    ).toBeInViewport()
    if (viewport.width <= 900) {
      const heading = article.getByRole('heading', {
        name: '抑配摊派与朝堂大辩论：为什么好心办成恶政',
      })
      await expect
        .poll(async () => {
          const titleBox = await heading.boundingBox()
          const menuBox = await contents.boundingBox()
          return titleBox!.y - (menuBox!.y + menuBox!.height)
        })
        .toBeGreaterThanOrEqual(0)
    }
    const before = await panel.evaluate((element) => element.scrollTop)
    expect(before).toBeGreaterThan(200)
    await expect
      .poll(() =>
        page.evaluate(
          () =>
            JSON.parse(
              localStorage.getItem('time-atlas:topic-article:v8:tax-money-markets') ?? 'null',
            )?.block,
        ),
      )
      .toBeTruthy()
    await page.reload()
    await expect
      .poll(() => panel.evaluate((element) => element.scrollTop))
      .toBeGreaterThan(before - 5)
    await page.getByRole('button', { name: '收藏专题', exact: true }).click()
    await expect(page.getByRole('button', { name: '取消收藏专题', exact: true })).toBeVisible()
    await page.reload()
    await expect(page.getByRole('button', { name: '取消收藏专题', exact: true })).toBeVisible()
    await page.goto('/#view=saved')
    if (viewport.width <= 700 || viewport.height <= 540) await setSheet(page, 'reading')
    await page
      .getByRole('button', { name: /青苗钱与王安石变法：北宋国家为什么给农户放贷.*制度与社会/ })
      .click()
    await expect(page.locator('.topic-introduction h1')).toContainText('青苗钱')
    await page.goto('/topics/silk-road/#year=741')
    const mapStop = article.locator('.topic-event-link[data-event-id="hexi"]')
    const figure = article.locator('[data-article-block="map-hexi-corridor"]')
    const mount = figure.locator('.topic-map-inline-mount')
    const inlineMap = figure.locator('.topic-inline-map')
    await mapStop.scrollIntoViewIfNeeded()
    const mapPosition = await panel.evaluate((element) => element.scrollTop)
    const linkTop = await mapStop.evaluate((element) => element.getBoundingClientRect().top)
    // Check the first load as well as the return. The button below a map
    // should stay under the pointer while the placeholder is replaced.
    await expect(mapStop).toBeInViewport()
    if (viewport.height > 540) {
      await expect(inlineMap).toHaveAttribute('data-ready', 'true')
      expect(
        Math.abs((await mapStop.evaluate((el) => el.getBoundingClientRect().top)) - linkTop),
      ).toBeLessThan(2)
    }
    expect(
      Math.abs((await panel.evaluate((element) => element.scrollTop)) - mapPosition),
    ).toBeLessThan(5)
    await mapStop.click()
    await expect(page.locator('.event-detail h2')).toContainText('河西')
    await expect(page.locator('.map-canvas')).toHaveCount(0)
    await page.locator('.main-nav').getByRole('button', { name: '地图', exact: true }).click()
    await expect(page.locator('.atlas-app')).toHaveAttribute('data-topic-reading', 'false')
    await expect(page.locator('.map-canvas')).toHaveAttribute('data-map-year', '-121')
    await page.getByRole('button', { name: '专题导读与目录', exact: true }).click()
    await expect(page.locator('.atlas-app')).toHaveAttribute('data-topic-reading', 'true')
    // In landscape the restored link leaves only the bottom edge of the
    // preceding map in view. Check the restored position before scrolling.
    if (viewport.height > 540) await expect(inlineMap).toBeVisible()
    await expect
      .poll(async () =>
        Math.abs((await panel.evaluate((element) => element.scrollTop)) - mapPosition),
      )
      .toBeLessThan(5)
    await expect(mapStop).toBeInViewport()
    if (viewport.height <= 540) await mount.scrollIntoViewIfNeeded()
    await expect(mount).toBeInViewport({ ratio: 0.2 })
    await expect(inlineMap).toBeVisible()
    await expect(inlineMap).toHaveAttribute('data-ready', 'true')
    await page.screenshot({
      path: info.outputPath(`article-reader-${viewport.width}.png`),
      fullPage: true,
    })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      viewport.width,
    )
  })
}

test('新增文章具备独立正文、小节、相关史事与来源', async ({ page }) => {
  for (const [id, title] of [
    ['rivers-and-cities', '大运河与北京城：江南漕粮怎样走完进京路'],
    ['translating-buddhist-texts', '从译场到刻版：一卷《金刚经》怎样传下来？'],
  ]) {
    await page.goto(`/topics/${id}/`)
    await expect(page.locator('.topic-introduction h1')).toHaveText(title)
    await expect(page.getByRole('region', { name: '专题讲解' })).toBeVisible()
    expect(await page.locator('.topic-article h2').count()).toBeGreaterThan(1)
    await expect(page.locator('.topic-chapter-list li')).toHaveCount(
      id === 'translating-buddhist-texts' ? 9 : 17,
    )
    await expect(page.locator('#topic-sources a').first()).toHaveAttribute('href', /^https:/)
  }
})

test('手机长文旋转保留正文，切回地图后恢复画布', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/topics/translating-buddhist-texts/')
  const panel = page.locator('#history-reading-content')
  await expect(page.locator('#diamond-scroll .hlab')).toBeVisible()
  const paragraph = page.locator('.topic-article > div > p').nth(7)
  await paragraph.scrollIntoViewIfNeeded()
  // A sliver of the preceding paragraph can remain below the sticky menu.
  // Synchronize the actual scroll event before rotating the viewport.
  await paragraph.evaluate(async (element) => {
    const container = element.closest('.panel-scroll')!
    const delta = element.getBoundingClientRect().top - container.getBoundingClientRect().top - 72
    if (Math.abs(delta) < 1) return
    await new Promise<void>((resolve) => {
      container.addEventListener('scroll', () => resolve(), { once: true })
      container.scrollTop += delta
    })
  })
  await expect.poll(() => panel.evaluate((element) => element.scrollTop)).toBeGreaterThan(300)
  const before = await paragraph.boundingBox()
  await page.setViewportSize({ width: 844, height: 390 })
  await expect
    .poll(async () => {
      const contents = (await page.locator('.topic-contents').boundingBox())!
      return (await paragraph.boundingBox())!.y - contents.y - contents.height
    })
    .toBeGreaterThanOrEqual(0)
  await expect
    .poll(async () => Math.abs((await paragraph.boundingBox())!.y - before!.y))
    .toBeLessThan(30)
  await page.locator('.main-nav').getByRole('button', { name: '地图', exact: true }).click()
  await expect(page.locator('.atlas-app')).toHaveAttribute('data-topic-reading', 'false')
  await expect(page.locator('.map-canvas')).toBeVisible()
  await expect(page.locator('.topic-reader-layout')).toHaveCount(0)
  await page.locator('.main-nav').getByRole('button', { name: '历史专题', exact: true }).click()
  await expect(page.locator('.topic-directory')).toBeVisible()
})

test('桌面文章切回地图不把文章挤进侧栏', async ({ page }) => {
  await page.goto('/topics/silk-road/')
  await expect(page.locator('.topic-introduction h1')).toContainText('丝绸之路')
  await page.locator('.main-nav').getByRole('button', { name: '地图', exact: true }).click()
  await expect(page.locator('.map-canvas')).toBeVisible()
  await expect(page.locator('.topic-reader-layout')).toHaveCount(0)
  await page.locator('.main-nav').getByRole('button', { name: '历史专题', exact: true }).click()
  await expect(page.locator('.topic-directory')).toBeVisible()
})

test('从目录进入文章后返回原列表位置', async ({ page }) => {
  await page.goto('/#view=tours')
  const card = page.locator('.tour-card').last()
  await card.scrollIntoViewIfNeeded()
  const title = await card.getAttribute('aria-label')
  const panel = page.locator('#history-reading-content')
  const before = await panel.evaluate((element) => element.scrollTop)
  await card.click()
  await expect(page.locator('.topic-reader-layout')).toBeVisible()
  await page.getByRole('button', { name: '全部专题', exact: true }).click()
  await expect(page.locator('.topic-directory')).toBeVisible()
  await expect
    .poll(async () => Math.abs((await panel.evaluate((element) => element.scrollTop)) - before))
    .toBeLessThan(5)
  await expect(page.getByRole('link', { name: title!, exact: true })).toBeInViewport()
})

for (const width of [1360, 320]) {
  test(`专题系列、形式、旧分类和旧问题的组合检索 ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 810 })
    await page.addInitScript(() => {
      if (!localStorage.getItem('time-atlas:topic-directory:v1'))
        localStorage.setItem(
          'time-atlas:topic-directory:v1',
          JSON.stringify({ subject: '国家与社会', query: '', layout: 'cards' }),
        )
    })
    await page.goto('/topics/')
    const library = page.locator('.topic-directory')
    const cards = library.locator('.tour-card')
    await expect(cards).toHaveCount(3)
    await library.getByRole('button', { name: '清除全部筛选' }).click()
    const featured = library.getByRole('region', { name: '精选专题' })
    await expect(featured.getByRole('link')).toHaveCount(3)
    for (const image of await featured.locator('img').all())
      await expect
        .poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth))
        .toBeGreaterThan(0)
    const series = library.getByLabel('专题系列')
    const format = library.getByLabel('体验形式')
    await series.selectOption('改变世界的技术')
    await format.selectOption('文物探索')
    await expect(cards).toHaveCount(1)
    await expect(cards).toHaveAttribute('href', '/topics/translating-buddhist-texts/')
    await page.reload()
    await expect(series).toHaveValue('改变世界的技术')
    await expect(format).toHaveValue('文物探索')
    await library.getByRole('searchbox').fill('一本书刻成印版以后')
    await expect(cards).toHaveCount(1)
    await expect(library.getByRole('link', { name: '比较两代译文', exact: true })).toHaveAttribute(
      'href',
      '/topics/translating-buddhist-texts/#topic-activity',
    )
    await expect(cards.first()).toHaveAttribute('href', '/topics/translating-buddhist-texts/')
    await expect(library.locator('.topic-directory-item .topic-directory-meta')).toContainText(
      '文物探索',
    )
    await format.selectOption('深度阅读')
    await library.getByRole('searchbox').fill('怎样用船上的正午')
    await expect(cards).toHaveCount(1)
    await expect(cards).toHaveAttribute('href', '/topics/age-of-exploration/')
    await expect(library.locator('.topic-directory-section-link')).toHaveAttribute(
      'href',
      '/topics/age-of-exploration/#topic-paragraph-9',
    )
    const scroller = page.locator('#history-reading-content')
    expect(await scroller.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0)
    await library.getByRole('button', { name: '清除全部筛选' }).click()
    await expect(cards).toHaveCount(articleCount)
    await expect(featured).toBeVisible()
  })
}
test('筛选保留时，只为仍在结果中的互动专题显示继续入口', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/topics/')
  const library = page.locator('.topic-directory')
  const query = library.getByRole('searchbox')
  const subject = library.getByLabel('专题分类', { exact: true })
  const format = library.getByLabel('体验形式', { exact: true })
  await query.fill('诸葛亮北伐')
  await subject.selectOption('战争与变局')
  await library.locator('.story-action').click()
  await page.locator('.story-track button').nth(3).click()
  await expect(page.locator('.story-page')).toHaveAttribute('data-scene', '4')
  await page.getByRole('link', { name: '返回历史专题' }).click()
  await expect(query).toHaveValue('诸葛亮北伐')
  await expect(subject).toHaveValue('战争与变局')
  const resume = library.getByRole('link', { name: /继续推演.*第4幕/ })
  await expect(resume).toBeVisible()
  await format.selectOption('文物探索')
  await expect(resume).toHaveCount(0)
  await expect(library.locator('.tour-card')).toHaveCount(0)
  await format.selectOption('互动推演')
  await expect(resume).toBeVisible()
  await subject.selectOption('制度与社会')
  await expect(resume).toHaveCount(0)
  await subject.selectOption('全部')
  await expect(library.locator('.story-action')).toHaveAttribute(
    'href',
    '/topics/marching-army/explore/',
  )
  await resume.click()
  await expect(page.locator('.story-page')).toHaveAttribute('data-scene', '4')
})

test('专题目录兼容数字写法、出发地和地图地名', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 740 })
  await page.goto('/topics/')
  const shelf = page.locator('.topic-directory')
  for (const [query, slug] of [
    ['１０萬大軍', 'marching-army'],
    ['《十万大军能走多远》', 'marching-army'],
    ['10万大军能走多远', 'marching-army'],
    ['城固 驮畜', 'marching-army'],
    ['五里坡', 'marching-army'],
    ['南海一号', 'nanhai-shipwreck'],
    ['南海1号', 'nanhai-shipwreck'],
    ['南海1号的船舱', 'nanhai-shipwreck'],
    ['京杭大運河', 'rivers-and-cities'],
    ['一船粮几程水', 'rivers-and-cities'],
    ['一百二十五天', 'xinhai-revolution'],
  ]) {
    await shelf.getByRole('searchbox').fill(query)
    await expect(shelf.locator('.story-action')).toHaveAttribute(
      'href',
      '/topics/' + slug + '/explore/',
    )
  }
  await shelf.getByRole('searchbox').fill('山河之间')
  await expect(shelf.locator('.tour-card')).toHaveCount(7)
  await expect(shelf.locator('.tour-card[href="/topics/guanzhong/"]')).toHaveCount(1)
})

test('目录封面和标题打开同一篇全文，顶栏还能找到带年份的旧标题', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/topics/')
  const shelf = page.locator('.topic-directory')
  await expect(shelf.getByRole('heading', { name: '历史专题', level: 1 })).toBeVisible()
  const first = shelf.locator('.topic-directory-item').first()
  const cover = first.locator('.topic-directory-cover')
  const title = first.locator('.tour-card')
  await expect(title).toHaveAccessibleDescription(/跟着诸葛亮/)
  const path = await title.getAttribute('href')
  await cover.scrollIntoViewIfNeeded()
  const r = (await cover.boundingBox())!
  await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2)
  await expect(page).toHaveURL(path!)
  await expect(page.getByRole('heading', { level: 1, name: '十万大军，能走多远？' })).toBeVisible()
  const input = page.getByRole('combobox', { name: '搜索历史事件、人物或地名' })
  await input.fill('868年的金刚经是怎样印成的')
  await page.getByRole('option', { name: /从译场到刻版.*旧题.*868年/ }).click()
  await expect(page).toHaveURL('/topics/translating-buddhist-texts/')
})
