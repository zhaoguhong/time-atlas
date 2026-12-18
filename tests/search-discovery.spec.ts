import { expect, test } from '@playwright/test'

for (const [width, height] of [
  [1440, 900],
  [390, 844],
]) {
  test(`discovers related events and summary terms with keyboard search at ${width}x${height}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/#visual=pillar&year=208&span=80')
    const search = page.getByRole('combobox', { name: '搜索历史事件、人物或地名' })
    const options = page.getByRole('listbox', { name: '历史搜索结果' }).getByRole('option')

    await search.fill('周瑜')
    await expect(options.first().locator('strong')).toHaveText('周瑜')
    const chibi = options.filter({ hasText: '赤壁之战' })
    await expect(chibi).toContainText('相关人物：周瑜')
    await expect(chibi).toBeInViewport()
    await search.press('ArrowDown')
    await expect(options.first()).toHaveAttribute('aria-selected', 'true')
    await search.press('Enter')
    await expect(page).toHaveURL('/people/zhou-yu/')
    await expect(page.locator('.person-hero h2')).toHaveText('周瑜字 公瑾')
    await expect(page.locator('.search-results')).toBeHidden()

    await search.fill('公瑾')
    await expect(options.first().locator('strong')).toHaveText('周瑜')
    await expect(chibi).toContainText('相关人物：周瑜')
    await chibi.click()
    await expect(page.locator('.event-detail h2')).toHaveText('赤壁之战')

    await search.fill('赋税')
    const tax = options.filter({ hasText: '鲁国初税亩' })
    await expect(tax).toContainText('介绍提及“赋税”')
    await tax.click()
    await expect(page.locator('.event-detail h2')).toHaveText('鲁国初税亩')
  })
}

test('a reloaded person article returns to its original pillar observation', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/#visual=pillar&year=1082&span=80')
  const input = page.getByRole('combobox', { name: '搜索历史事件、人物或地名' })
  await input.fill('苏东坡')
  await input.press('ArrowDown')
  await input.press('Enter')
  await expect(page.locator('.person-detail h2')).toContainText('苏轼')
  await page.reload()
  await expect(page.locator('.reader-body h1')).toHaveText('苏轼')
  await page.goBack()
  await expect(page.locator('.pillar-stage')).toHaveAttribute('data-year', '1082')
  await expect(page.locator('.pillar-stage')).toHaveAttribute('data-span', '80')
  await expect(page.locator('.reader-body')).toHaveCount(0)
  await page.goForward()
  await expect(page).toHaveURL('/people/su-shi/')
  await expect(page).toHaveTitle(/苏轼/)
  await expect(page.locator('.reader-body h1, .person-detail h2')).toContainText('苏轼')
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', /\/people\/su-shi\/$/)
})

for (const width of [390, 1440]) {
  test(`explores Qing rulers and verified journeys from search at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 860 })
    await page.goto('/#year=741')
    const input = page.getByRole('combobox', { name: '搜索历史事件、人物或地名' })
    const options = page.getByRole('listbox', { name: '历史搜索结果' }).getByRole('option')
    await input.click()
    await expect(options.first()).toContainText('清朝有哪些皇帝')
    await input.fill('清朝')
    await expect(options.first().locator('strong')).toHaveText('清朝')
    await expect(options.filter({ hasText: '查看清朝历代皇帝' })).toBeInViewport()
    await input.fill('清朝哪个皇帝最勤政')
    await expect(options.first()).toContainText('相关政权档案')
    await input.fill('大清历代皇帝？')
    await expect(options.first()).toContainText('查看清朝历代皇帝')
    await input.press('Enter')
    const roster = page.getByRole('region', { name: '清朝历代皇帝' })
    await expect(roster).toBeInViewport()
    await expect(roster.getByRole('listitem')).toHaveCount(12)
    await roster.getByRole('link', { name: /康熙/ }).click()
    await expect(page.locator('.person-hero')).toContainText('康熙帝')
    await page.getByRole('link', { name: /看康熙在位时的世界/ }).click()
    await expect(page.locator('.pillar-stage')).toHaveAttribute('data-year', '1692')
    expect(new URLSearchParams(new URL(page.url()).hash.slice(1)).get('range')).toBe('1661,1722')
    await input.fill('康熙第一次南巡去了哪里？')
    await options.first().click()
    await expect(page.locator('.atlas-app')).toHaveAttribute('data-mobile-view', 'split')
    await expect(page.locator('.journey-node-list [aria-current="step"]')).toContainText(
      '首次南巡至江宁',
    )
    await input.fill('苏东坡去过哪些地方？')
    await expect(options.first()).toContainText('在地图上看苏轼的行迹')
    await options.first().click()
    await expect(page.locator('.person-detail.journey-open')).toContainText('苏轼')
    await expect(page.locator('.atlas-app')).toHaveAttribute('data-visualization', 'map')
  })
}

for (const width of [390, 1440]) {
  test('catalog retry, variants and ambiguous years at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 860 })
    const catalog = /\/assets\/reading-catalog-[\w-]+\.json/
    const urls: string[] = []
    page.on('request', (req) => urls.push(req.url()))
    await page.goto('/people/su-shi/')
    await expect(page.locator('.reader-body h1')).toHaveText('苏轼')
    await page.getByRole('button', { name: '收藏', exact: true }).click()
    expect(urls.filter((url) => catalog.test(url))).toHaveLength(0)
    await page.route(catalog, (route) => route.abort())
    await page.getByRole('button', { name: '在地图中查看', exact: true }).click()
    await expect(page.locator('.reader-body h1')).toHaveText('苏轼')
    await expect(page.locator('[data-reader-status]')).toContainText('重试')
    await page.unroute(catalog)
    await page.getByRole('button', { name: '重新打开地图' }).click()
    const search = page.getByRole('combobox', { name: '搜索历史事件、人物或地名' })
    await expect(search).toBeVisible()
    await page.keyboard.press('/')
    await expect(search).toBeFocused()
    const options = page.getByRole('listbox').getByRole('option')
    for (const [query, name] of [
      ['蘇軾', '苏轼'],
      ['司馬遷', '司马迁'],
      ['simaqian', '司马迁'],
      ['smq', '司马迁'],
    ]) {
      await search.fill(query)
      await expect(
        options.filter({ has: page.locator('strong', { hasText: name }) }).first(),
      ).toBeVisible()
    }
    await search.fill('北宋 貨幣')
    await expect(options.first()).toBeVisible()
    await search.fill('貞觀元年')
    await expect(options.nth(0)).toContainText('627')
    await expect(options.nth(1)).toContainText('1102')
    await search.press('Escape')
    await page.keyboard.press('Control+k')
    await expect(search).toBeFocused()
  })
}

test('keyboard search resets virtual focus across history, composition and pagination', async ({
  page,
}) => {
  await page.goto('/#visual=pillar&year=1082&span=80')
  const input = page.getByRole('combobox', { name: '搜索历史事件、人物或地名' })
  const options = page.getByRole('listbox', { name: '历史搜索结果' }).getByRole('option')
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await input.fill('0年')
  await expect(page.locator('.search-empty')).toContainText('没有公元 0 年')
  await input.fill('公元0年发生了什么？')
  await expect(page.locator('.search-empty')).toContainText('没有公元 0 年')
  await input.press('ArrowDown')
  await expect(input).not.toHaveAttribute('aria-activedescendant', /.+/)
  await input.fill('周瑜')
  for (const key of ['ArrowDown', 'Enter', 'Escape'])
    await input.dispatchEvent('keydown', { key, isComposing: true })
  await expect(input).toBeFocused()
  await expect(input).toHaveAttribute('aria-expanded', 'true')
  await expect(input).not.toHaveAttribute('aria-activedescendant', /.+/)
  await input.press('Enter')
  await expect(page).toHaveURL('/people/zhou-yu/')
  await input.fill('李')
  await expect(options).toHaveCount(12)
  for (let i = 0; i < 14; i++) await input.press('ArrowDown')
  await expect(input).toHaveAttribute('aria-activedescendant', 'history-search-13')
  await expect(options.nth(13)).toBeInViewport({ ratio: 1 })
  await input.press('Enter')
  await expect(page).not.toHaveURL('/people/zhou-yu/')
  await page.goBack()
  await expect(page).toHaveURL('/people/zhou-yu/')
  await page.goBack()
  await expect(input).toHaveValue('周瑜')
  await input.click()
  await expect(input).not.toHaveAttribute('aria-activedescendant', /.+/)
  await input.press('Enter')
  await expect(page).toHaveURL('/people/zhou-yu/')
  expect(errors).toEqual([])
})

for (const width of [390, 1440]) {
  test(`global search opens verified visits and fleet routes separately at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const requests: string[] = []
    page.on('request', (request) => requests.push(request.url()))
    await page.goto('/#visual=pillar&year=1082&span=80')
    const input = page.getByRole('combobox', { name: '搜索历史事件、人物或地名' })
    const options = page.getByRole('listbox', { name: '历史搜索结果' }).getByRole('option')
    await input.fill('蘇東坡 黃州')
    await expect(options.first()).toContainText('抵达黄州贬所')
    await expect(options.nth(1)).toContainText('在黄州游赤壁')
    await options.nth(1).click()
    await expect(page.locator('.journey-active-card h4')).toContainText('在黄州游赤壁')
    await expect(page).toHaveURL(/point=sushi-red-cliff/)
    await page.goBack()
    await expect(page.locator('.pillar-stage')).toHaveAttribute('data-year', '1082')
    await input.fill('鄭和第七次下西洋')
    await expect(options.first()).toContainText('郑和船队第七次远航')
    expect(requests.filter((url) => /\/track-atlas[-.]/.test(url))).toEqual([])
    await input.press('Enter')
    await expect(page).toHaveURL('/tracks/zheng-he-voyages/?route=zheng-seventh')
    await expect(page.getByRole('button', { name: '从第一站开始' })).toBeVisible()
    const picker = page.getByRole('combobox', { name: '选择航次' })
    await expect(picker).toHaveValue('zheng-seventh')
    await input.fill('郑和第一次下西洋')
    await options.filter({ hasText: '历史轨迹' }).first().click()
    await expect(page).toHaveURL('/tracks/zheng-he-voyages/?route=zheng-first')
    await expect(picker).toHaveValue('zheng-first')
    await page.goBack()
    await expect(picker).toHaveValue('zheng-seventh')
    await page.goBack()
    await expect(page.locator('.pillar-stage')).toHaveAttribute('data-year', '1082')
    await expect(page.locator('.pillar-stage')).toHaveAttribute('data-span', '80')
  })
}

for (const [width, height] of [
  [1440, 900],
  [390, 844],
  [844, 390],
]) {
  test(`filters large results and opens a dated stop at ${width}x${height}`, async ({
    browser,
  }, info) => {
    const page = await browser.newPage({
      baseURL: info.project.use.baseURL,
      viewport: { width, height },
      hasTouch: width < 1000,
    })
    try {
      await page.goto('/#visual=pillar&year=1082&span=80')
      const search = page.getByRole('combobox', { name: '搜索历史事件、人物或地名' })
      const types = page.getByRole('group', { name: '按类型筛选搜索结果' })
      const options = page.getByRole('listbox', { name: '历史搜索结果' }).getByRole('option')
      await search.fill('长安')
      const visits = types.getByRole('button', { name: /人物行迹 \d+/ })
      const count = Number((await visits.innerText()).match(/\d+/)![0])
      expect(count).toBeGreaterThan(12)
      if (width < 1000) await visits.tap()
      else await visits.press('Enter')
      await expect(visits).toHaveAttribute('aria-pressed', 'true')
      await expect(options.first()).toContainText('人物行迹')
      await expect(options.first()).toHaveAttribute('aria-setsize', String(count))
      await page.screenshot({ path: info.outputPath('search-types.png') })
      await page.getByRole('button', { name: /继续显示/ }).click()
      await expect(options).toHaveCount(count)
      await search.click()
      await search.press('ArrowDown')
      await expect(options.first()).toBeInViewport({ ratio: 1 })
      await expect(options.first()).toHaveAttribute('aria-selected', 'true')
      await search.fill('长安 李白')
      await expect(types).toBeHidden()
      await expect(search).not.toHaveAttribute('aria-activedescendant', /.+/)
      await search.fill('长安')
      await expect(types.getByRole('button', { name: /全部/ })).toHaveAttribute(
        'aria-pressed',
        'true',
      )
      await search.fill('苏轼 黄州 1081')
      await expect(options).toHaveCount(0)
      await page.getByRole('button', { name: '只查“苏轼 黄州”' }).click()
      await expect(options.first()).toContainText('抵达黄州贬所')
      await search.fill('苏轼1081年在哪')
      await expect(options).toHaveCount(0)
      await expect(page.locator('.search-empty')).toContainText(
        '没有查到这位人物在这一年的行迹记录',
      )
      await page.getByRole('button', { name: '只查“苏轼年谱”' }).click()
      await expect(options.first()).toContainText('在地图上看苏轼的行迹')
      await search.fill('苏轼1080年在哪')
      await expect(options.first()).toContainText('抵达黄州贬所')
      await search.fill('蘇東坡 黃州 元豐三年')
      await expect(options).toHaveCount(1)
      await expect(options.first()).toContainText('1080年')
      await search.press('Enter')
      await expect(page).toHaveURL(/point=sushi-huangzhou/)
      await expect(page.locator('.journey-active-card')).toContainText('抵达黄州贬所')
      await page.goBack()
      await expect(page.locator('.pillar-stage')).toHaveAttribute('data-year', '1082')
    } finally {
      await page.close()
    }
  })
}

for (const width of [390, 1440]) {
  test(`opens a dynasty succession list directly and keeps its links on reload at ${width}`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width, height: 860 })
    await page.goto('/#visual=pillar&year=741')
    const search = page.getByRole('combobox', { name: '搜索历史事件、人物或地名' })
    await search.fill('唐朝有哪些皇帝？')
    await search.press('Enter')
    const roster = page.getByRole('region', { name: '唐朝历代皇帝' })
    await expect(roster.getByText('昭宗复位')).toBeVisible()
    await expect(roster.getByRole('link', { name: /太宗 李世民/ })).toBeInViewport()
    const labels = await roster
      .getByRole('listitem')
      .evaluateAll((nodes) => nodes.map((n) => n.textContent?.replace(/^\d+/, '').trim()))
    await page.screenshot({ path: info.outputPath('rulers.png') })
    await search.fill('李旦')
    await search.press('Enter')
    const entry = roster.getByRole('listitem').filter({ hasText: '睿宗 李旦' })
    await expect(entry).toBeFocused()
    await expect(entry).toBeInViewport({ ratio: 1 })
    await search.fill('唐哀帝')
    await search.press('Enter')
    const lastEntry = roster.getByRole('listitem').filter({ hasText: '哀帝 李柷' })
    await expect(lastEntry).toBeFocused()
    await expect(lastEntry).toBeInViewport({ ratio: 1 })
    await page.reload()
    await expect(page.locator('.reader-roster li')).toHaveText(labels.map((s) => s!))
    await page.locator('.reader-roster').getByRole('link', { name: '太宗 李世民' }).click()
    await expect(page.getByRole('heading', { name: '李世民', exact: true, level: 1 })).toBeVisible()
  })
}

for (const [width, height] of [
  [1440, 900],
  [390, 844],
  [844, 390],
]) {
  test(`a first visit leads to question paths, and dismissal keeps the menu entry at ${width}x${height}`, async ({
    browser,
    baseURL,
  }, info) => {
    const page = await browser.newPage({
      baseURL,
      viewport: { width, height },
      hasTouch: width < 1000,
      reducedMotion: 'reduce',
    })
    try {
      await page.goto('/')
      const hint = page.locator('.home-hint')
      const menu = page.getByRole('button', { name: '更多操作', exact: true })
      await expect(hint).toBeInViewport()
      await expect(page.locator('.map-canvas')).toHaveAttribute('data-rendered', 'true')
      const assertCredits = async () => {
        const annotation = page.locator('.map-annotation')
        const credit = page.locator('.maplibregl-ctrl-attrib')
        await expect(credit.getByRole('link', { name: 'CC BY 4.0' })).toBeVisible()
        await expect(annotation).toBeInViewport()
        await expect
          .poll(async () => {
            const a = (await annotation.boundingBox())!
            const b = (await credit.boundingBox())!
            return b.x - a.x - a.width
          })
          .toBeGreaterThanOrEqual(2)
      }
      await assertCredits()
      if (width === 390) {
        await page.setViewportSize({ width: 320, height: 650 })
        await assertCredits()
        await page.screenshot({ path: info.outputPath('small.png') })
        await page.setViewportSize({ width, height })
      }
      await page.screenshot({ path: info.outputPath('home.png') })
      const entry = hint.getByRole('link', { name: '从哪里读起' })
      if (width < 1000) await entry.tap()
      else await entry.press('Enter')
      await expect(page).toHaveURL(/directory\/#questions$/)
      await expect(page.locator('#questions h2')).toBeInViewport()
      await expect(page.locator('.reading-question')).toHaveCount(6)
      await expect(page.locator('.reading-question a')).toHaveCount(18)
      await page.screenshot({ path: info.outputPath('questions.png') })
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      )
      await page
        .locator('#question-qin')
        .getByRole('link', { name: /中外时空柱/ })
        .click()
      await expect(page.locator('.pillar-stage')).toHaveAttribute('data-year', '-221')
      await expect(page.locator('.pillar-card.world').filter({ hasText: '布匿战争' })).toBeVisible()
      await expect(
        page.locator('.pillar-card.china').filter({ hasText: '秦统一六国' }),
      ).toBeVisible()
      await expect(hint).toHaveCount(0)
      await page.goBack()
      await expect(page.locator('#question-qin')).toBeInViewport()
      await page.goBack()
      await expect(hint).toBeInViewport()
      await hint.getByRole('button', { name: '不再显示探索提示' }).click()
      await page.reload()
      await expect(menu).toBeVisible()
      await expect(hint).toHaveCount(0)
      await menu.click()
      await expect(page.getByRole('link', { name: '从哪里读起' })).toHaveAttribute(
        'href',
        '/directory/#questions',
      )
      await page.keyboard.press('Escape')
      const search = page.getByRole('combobox', { name: '搜索历史事件、人物或地名' })
      await search.fill('請問蘇軾為什麼被貶黃州？')
      await expect(page.getByRole('option').first()).toContainText('苏轼为什么去了黄州')
      await search.press('Enter')
      await expect(page.locator('#question-huangzhou h3')).toBeInViewport()
      await page
        .locator('#question-huangzhou')
        .getByRole('link', { name: /苏轼到黄州/ })
        .click()
      await expect(page.locator('.journey-active-card')).toContainText('1080')
      await expect(page).toHaveURL(/point=sushi-huangzhou/)
    } finally {
      await page.close()
    }
  })

  test(`question paths focus the relevant article sections at ${width}x${height}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height })
    for (const [question, label, text] of [
      ['huangzhou', '苏轼与赤壁', '元丰五年七月夜'],
      ['changan', '两种译法', '一部佛经的两种译法'],
      ['silver', '白银流向', '全球白银环流'],
      ['silver', '瓷器出海', '瓷器怎样翻山渡海'],
      ['road', '商人的信', '信任从哪里来'],
    ]) {
      await page.goto('/directory/#question-' + question)
      const link = page
        .locator('#question-' + question)
        .getByRole('link', { name: new RegExp(label) })
      await link.press('Enter')
      await expect(page).toHaveURL(/\/topics\/[^/]+\/#topic-paragraph-\d+$/)
      const target = page.locator('.topic-introduction ' + new URL(page.url()).hash)
      await expect(target).toContainText(text)
      await expect(target).toBeFocused()
      await expect(target).toBeInViewport({ ratio: 1 })
      await expect
        .poll(() =>
          target.evaluate((node) => {
            const { x, y, width, height } = node.getBoundingClientRect()
            return node.contains(document.elementFromPoint(x + width / 2, y + height / 2))
          }),
        )
        .toBe(true)
    }
  })
}
