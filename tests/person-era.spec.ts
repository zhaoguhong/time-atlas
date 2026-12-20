import { expect, test } from '@playwright/test'

for (const [width, height] of [
  [1440, 900],
  [390, 844],
]) {
  test(`follow a life through contemporary events at ${width}px`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height })
    await page.goto('/people/su-shi/')
    await page.getByRole('link', { name: /看人物生活的时代/ }).click()
    const era = page.getByRole('region', { name: '人物与同时代史事' })
    const nodes = page.getByRole('dialog', { name: '查找人物记录' })
    const picker = nodes.getByRole('combobox')
    const openNodes = () => era.getByRole('button', { name: '查找人物记录' }).click()
    const stage = page.locator('.pillar-stage')
    await expect(era).toContainText('1037—1101年')
    await expect(page.locator('.home-resume')).toHaveCount(0)
    await expect(stage).toHaveAttribute('data-span', '64')
    await expect(page.locator('.pillar-card.world').first()).toBeVisible()
    await expect(page.locator('.pillar-card.china').first()).toBeVisible()
    await openNodes()
    await nodes.getByRole('button', { name: '下一个人物节点' }).click()
    await expect(picker.locator('option:checked')).toContainText('出生于眉山')
    await picker.selectOption({ label: '1082年 · 在黄州游赤壁、写赤壁赋' })
    await expect(stage).toHaveAttribute('data-year', '1082')
    await expect(nodes.getByRole('link', { name: '年谱出处' })).toHaveAttribute('href', /^https:/)
    await expect(nodes.getByRole('link', { name: /阅读史事/ })).toHaveCount(0)
    await page.reload()
    await openNodes()
    await expect(picker.locator('option:checked')).toContainText('写赤壁赋')
    await picker.selectOption('event:wutai-poetry')
    await expect(stage).toHaveAttribute('data-year', '1079')
    await page.screenshot({ path: testInfo.outputPath('life.png') })
    await nodes.getByRole('link', { name: /阅读史事/ }).click()
    await expect(page.locator('h1')).toHaveText('乌台诗案')
    await page.goBack()
    await openNodes()
    await expect(picker).toHaveValue('event:wutai-poetry')
    await nodes.getByRole('button', { name: '恢复完整生平时段' }).click()
    await expect(stage).toHaveAttribute('data-span', '64')
    await era.getByRole('button', { name: '退出人物时空柱' }).click()
    await expect(era).toHaveCount(0)
    await expect(page).not.toHaveURL(/life=/)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  })
  test(`search civil and reign years and read Kaifeng at ${width}px`, async ({
    page,
  }, testInfo) => {
    await page.setViewportSize({ width, height })
    await page.goto('/#visual=pillar&year=230')
    const search = page.getByRole('combobox', { name: '搜索历史事件、人物或地名' })
    await search.fill('前221年')
    await page.getByRole('option', { name: /前往公元前 221 年/ }).click()
    await expect(page.locator('.pillar-stage')).toHaveAttribute('data-year', '-221')
    await search.fill('元丰五年')
    await expect(page.getByRole('option').first()).toContainText('前往公元 1082 年')
    await page.getByRole('option', { name: /苏轼在黄州写前后赤壁赋/ }).click()
    await expect(page).toHaveURL(/events\/sushi-red-cliff\//)
    await page.goto('/places/kaifeng/')
    const guide = page.locator('.city-guide')
    await expect(guide.locator('li')).toHaveCount(3)
    await guide.scrollIntoViewIfNeeded()
    await page.screenshot({ path: testInfo.outputPath('kaifeng.png') })
    await guide.getByRole('link', { name: '靖康之变' }).click()
    await expect(page.locator('h1')).toContainText('靖康之变')
    await page.goBack()
    await guide.getByRole('link', { name: '1127年开封地图' }).click()
    await expect(page.locator('.map-canvas')).toHaveAttribute('data-rendered', 'true')
    await expect(page.locator('.year-title')).toContainText('1127')
    await expect(page).toHaveURL(/lng=114/)
  })
}

test('a shared person view opens their era and returns from a canvas card', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/#visual=pillar&life=sushi')
  const stage = page.locator('.pillar-stage'),
    bar = page.locator('.person-era-bar')
  await expect(stage).toHaveAttribute('data-year', '1069')
  await expect(stage).toHaveAttribute('data-span', '64')
  const openNodes = () => bar.getByRole('button', { name: '查找人物记录' }).click()
  const nodes = page.getByRole('dialog', { name: '查找人物记录' })
  await openNodes()
  await nodes.getByRole('combobox').selectOption('event:sushi-red-cliff')
  await expect(nodes.getByRole('link', { name: /阅读史事 · 苏轼在黄州写前后赤壁赋/ })).toBeVisible()
  await expect(nodes.getByRole('link', { name: '年谱出处' })).toHaveCount(0)
  await nodes.getByRole('button', { name: '上一个人物节点' }).click()
  await expect(nodes.getByRole('combobox')).toHaveValue('node:sushi-red-cliff')
  await nodes.getByRole('button', { name: '下一个人物节点' }).click()
  await expect(nodes.getByRole('combobox')).toHaveValue('event:sushi-red-cliff')
  await nodes.getByRole('button', { name: '返回时间轴' }).click()
  await expect(stage).toHaveAttribute('data-motion', 'false')
  await stage.getByRole('button', { name: /苏轼在黄州写前后赤壁赋/ }).click()
  await expect(page.locator('.event-detail h2')).toContainText('赤壁赋')
  await openNodes()
  await nodes.getByRole('button', { name: '下一个人物节点' }).click()
  await expect(page).toHaveURL(/\/#.*life=sushi/)
  await expect(page.locator('.event-detail')).toHaveCount(0)
  await page.goBack()
  await expect(page.locator('.event-detail h2')).toContainText('赤壁赋')
})

test('place guide and person-era links are available in the atlas reading panel', async ({
  page,
}) => {
  await page.goto('/#visual=pillar&year=1069')
  const search = page.getByRole('combobox', { name: '搜索历史事件、人物或地名' })
  await search.fill('汴京')
  await page.getByRole('option').filter({ hasText: '开封一带' }).first().click()
  await expect(page.locator('.place-detail .city-guide li')).toHaveCount(3)
  await page.locator('.city-guide').getByRole('link', { name: '靖康之变' }).click()
  await expect(page.locator('.event-detail h2')).toHaveText('靖康之变')
  await search.fill('苏东坡')
  await page.getByRole('option').first().click()
  await page.locator('.person-detail .person-era-action').click()
  await expect(page.locator('.person-era-heading')).toContainText('苏轼')
  await page.goBack()
  await expect(page.locator('.reader-body h1,.person-hero h2')).toContainText('苏轼')
})

for (const width of [320, 390, 1440]) {
  test(`keeps disputed dates visible from the original Zeng Shen URL at ${width}px`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width, height: width === 320 ? 640 : 844 })
    await page.goto('/people/ceng-can/')
    const article = page.locator('.reader-body')
    await expect(article.locator('h1')).toHaveText('曾参')
    await expect(article).toContainText('前505 — 前435（纪年有异说）')
    await expect(article).toContainText('前507年')
    await expect(article).toContainText('前436年')
    await expect(article.locator('a[href*="2657032.html"]')).toBeVisible()
    await article.getByRole('link', { name: /看人物生活的时代/ }).click()
    const bar = page.locator('.person-era-bar')
    const years = bar.locator('.person-era-identity span')
    await expect(years).toContainText('有异说')
    await expect(years).toBeInViewport({ ratio: 1 })
    const button = bar.getByRole('button', { name: '换人' })
    const dateBox = await years.boundingBox()
    const buttonBox = await button.boundingBox()
    await page.screenshot({ path: info.outputPath('alternative-years.png') })
    expect(dateBox!.x + dateBox!.width).toBeLessThanOrEqual(buttonBox!.x + 1)
    await bar.getByRole('button', { name: '查找人物记录' }).click()
    const nodes = page.getByRole('dialog', { name: '查找人物记录' })
    for (const [key, year] of [
      ['birth', '-505'],
      ['death', '-435'],
    ]) {
      await nodes.getByRole('combobox').selectOption(key)
      await expect(page.locator('.pillar-stage')).toHaveAttribute('data-year', year)
      await expect(nodes.locator('option:checked')).toContainText('有异说')
      await expect(nodes.locator('.person-era-detail')).toContainText('前436年')
    }
    await nodes.getByRole('link', { name: '查看人物档案与出处' }).click()
    await expect(page).toHaveURL('/people/ceng-can/')
  })
}

test('a BCE life without an activity itinerary has documented lifespan endpoints', async ({
  page,
}) => {
  await page.goto('/people/qin-shi-huang/')
  await page.getByRole('link', { name: /看人物生活的时代/ }).click()
  const bar = page.locator('.person-era-bar')
  await expect(bar).toContainText('前259—前210年')
  await bar.getByRole('button', { name: '查找人物记录' }).click()
  const nodes = page.getByRole('dialog', { name: '查找人物记录' })
  const picker = nodes.getByRole('combobox')
  await picker.selectOption('birth')
  await expect(page.locator('.pillar-stage')).toHaveAttribute('data-year', '-259')
  await picker.selectOption('death')
  await expect(page.locator('.pillar-stage')).toHaveAttribute('data-year', '-210')
  await expect(nodes.getByRole('link', { name: '查看人物档案与出处' })).toHaveAttribute(
    'href',
    '/people/qin-shi-huang/',
  )
})

for (const width of [320, 390, 1440]) {
  test(`enter the reading directory from home and reach Kaifeng at ${width}px`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width, height: 850 })
    await page.goto('/')
    const nav = page.getByRole('navigation', { name: '主导航' })
    await expect(nav.getByRole('link', { name: '全站目录' })).toHaveCount(0)
    const controls = await page
      .locator('.topbar .brand,.main-nav button,.main-nav .header-tracks,.top-search,.header-more')
      .evaluateAll((nodes) =>
        nodes
          .map((n) => n.getBoundingClientRect())
          .filter((r) => r.width > 0)
          .sort((a, b) => a.left - b.left)
          .map((r) => [r.left, r.right]),
      )
    for (let i = 1; i < controls.length; i++)
      expect(controls[i][0]).toBeGreaterThanOrEqual(controls[i - 1][1] - 0.5)
    const header = page.getByRole('banner')
    const more = header.getByRole('button', { name: '更多操作' })
    const directory = header.getByRole('link', { name: '全站目录' })
    await more.click()
    await directory.click()
    await expect(page.getByRole('heading', { name: '山河纪全站目录' })).toBeVisible()
    const groups = page.getByRole('navigation', { name: '分类索引' })
    await expect(groups.getByRole('link')).toHaveCount(7)
    await expect(groups.getByRole('link', { name: /历史轨迹/ })).toHaveAttribute('href', '/tracks/')
    expect(
      await page.evaluate(() =>
        performance.getEntriesByType('resource').some((r) => /maplibre|app-entry/.test(r.name)),
      ),
    ).toBe(false)
    await page.screenshot({ path: info.outputPath('directory.png') })
    await groups.getByRole('link', { name: /历史地点/ }).click()
    await page.getByRole('searchbox').fill('开封')
    await expect(page.locator('.reader-body > ul > li:visible')).toHaveCount(1)
    await page.goBack()
    await page
      .getByRole('navigation', { name: '城市导读' })
      .getByRole('link', { name: /开封/ })
      .click()
    await expect(page.locator('#city-guide h2')).toBeInViewport()
    await expect(page.locator('#city-guide li')).toHaveCount(3)
    await page.goBack()
    await page.goBack()
    await expect(directory).toBeHidden()
    await more.click()
    await expect(directory).toBeVisible()
  })
}

for (const [width, colorScheme] of [
  [390, 'dark'],
  [1440, 'light'],
] as const) {
  test(`choose a person in settings and change the event scope at ${width}px`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width, height: 880 })
    await page.emulateMedia({ colorScheme })
    await page.goto('/#visual=pillar')
    const settings = page.getByRole('button', { name: '时空柱筛选与设置' })
    const choose = async (name: string, query: string) => {
      await settings.click()
      const dialog = page.getByRole('dialog')
      await dialog.getByRole('button', { name: /选择人物|更换人物/ }).click()
      const search = dialog.getByRole('searchbox', { name: '查找时空柱人物' })
      await search.fill('xxxxx')
      await expect(dialog.getByRole('status').filter({ hasText: '没有找到' })).toBeVisible()
      await search.fill(query)
      await dialog
        .getByRole('button', { name: new RegExp(name) })
        .last()
        .click()
    }
    await choose('苏轼', '苏东坡')
    const bar = page.locator('.person-era-bar')
    const stage = page.locator('.pillar-stage')
    await expect(bar).toContainText('苏轼')
    const featured = stage.locator('.pillar-card[data-life-event=true]').first()
    await expect(featured.locator('.life-card-name')).toHaveText('苏轼')
    const regular = stage.locator('.pillar-card:not([data-life-event])').first()
    expect(await featured.evaluate((n) => getComputedStyle(n).backgroundColor)).not.toEqual(
      await regular.evaluate((n) => getComputedStyle(n).backgroundColor),
    )
    for (const label of [
      featured.locator('.life-card-name'),
      bar.getByRole('button', { name: '同看时代' }),
    ]) {
      const contrast = await label.evaluate((element) => {
        const luminance = (rgb: string) => {
          const [r, g, b] = rgb
            .match(/[\d.]+/g)!
            .slice(0, 3)
            .map((channel) => {
              const c = Number(channel) / 255
              return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
            })
          return 0.2126 * r + 0.7152 * g + 0.0722 * b
        }
        const style = getComputedStyle(element)
        const ink = luminance(style.color),
          paper = luminance(style.backgroundColor)
        return (Math.max(ink, paper) + 0.05) / (Math.min(ink, paper) + 0.05)
      })
      expect(contrast).toBeGreaterThanOrEqual(4.5)
    }
    await page.screenshot({ path: info.outputPath('mixed.png') })
    const nodes = page.getByRole('dialog', { name: '查找人物记录' })
    const openNodes = () => bar.getByRole('button', { name: '查找人物记录' }).click()
    const tabs = bar.getByRole('group', { name: '人物视图' })
    const before = await tabs
      .getByRole('button')
      .evaluateAll((buttons) => buttons.map((button) => button.getBoundingClientRect().toJSON()))
    await openNodes()
    const expectedTitles = await nodes.locator('optgroup option').allTextContents()
    await nodes.getByRole('button', { name: '返回时间轴' }).click()
    await bar.getByRole('button', { name: '人物年表' }).click()
    await expect(page).toHaveURL(/lifeView=chronology/)
    expect(
      await tabs
        .getByRole('button')
        .evaluateAll((buttons) => buttons.map((button) => button.getBoundingClientRect().toJSON())),
    ).toEqual(before)
    const chronology = page.getByRole('region', { name: '按年份逐条看事件' })
    const titles = await chronology.locator('strong').allTextContents()
    expect(titles.sort()).toEqual(expectedTitles.map((text) => text.split('年 · ')[1]).sort())
    const redCliffYear = chronology.locator('.chronology-year').filter({
      has: page.getByRole('heading', { name: '1082年', exact: true }),
    })
    await expect(redCliffYear.getByRole('button')).toHaveCount(2)
    await chronology.getByRole('button').last().scrollIntoViewIfNeeded()
    await expect(chronology.getByRole('button').last()).toBeInViewport()
    expect(await chronology.evaluate((element) => element.scrollTop)).toBeGreaterThan(0)
    await redCliffYear.getByRole('button', { name: /已核对的年谱/ }).click()
    await expect(redCliffYear.getByRole('link', { name: '年谱出处' })).toBeVisible()
    await page.reload()
    await expect(redCliffYear.getByRole('button', { name: /已核对的年谱/ })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
    await expect(redCliffYear.getByRole('button', { name: /已核对的年谱/ })).toBeInViewport()
    await page.screenshot({ path: info.outputPath('chronology.png') })
    await bar.getByRole('button', { name: '生平时间轴' }).click()
    await expect(page).toHaveURL(/lifeView=person/)
    await expect(stage).toHaveAttribute('data-span', '64')
    await bar.getByRole('button', { name: '人物年表' }).click()
    await expect(redCliffYear.getByRole('button', { name: /已核对的年谱/ })).toBeInViewport()
    await bar.getByRole('button', { name: '生平时间轴' }).click()
    await expect(stage.locator('.pillar-card:not(.person)')).toHaveCount(0)
    await expect(stage.locator('.pillar-card.person').first()).toBeVisible()
    await openNodes()
    const picker = nodes.getByRole('combobox')
    await expect(picker).toHaveValue('node:sushi-red-cliff')
    await picker.selectOption('node:sushi-birth')
    await picker.selectOption('node:sushi-red-cliff')
    await expect(nodes.getByRole('link', { name: '年谱出处' })).toBeVisible()
    await page.reload()
    await expect(tabs.getByRole('button', { name: '生平时间轴' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await openNodes()
    await expect(picker).toHaveValue('node:sushi-red-cliff')
    await nodes.getByRole('button', { name: '返回时间轴' }).click()
    await expect(stage.locator('.pillar-card[data-event-id="node:sushi-red-cliff"]')).toBeVisible()
    await stage.getByRole('button', { name: /当前范围事件/ }).click()
    const dialog = page.getByRole('dialog')
    await dialog.getByRole('textbox', { name: '搜索聚合事件' }).fill('赤壁')
    await expect(dialog.locator('.pillar-cluster-list button')).toHaveCount(2)
    await dialog.getByRole('button', { name: '关闭时空柱面板' }).click()
    await page.screenshot({ path: info.outputPath('only.png') })
    await tabs.getByRole('button', { name: '人物年表' }).click()
    await bar.getByRole('button', { name: '换人' }).click()
    const people = page.getByRole('dialog', { name: '选择人物' })
    await expect(people.getByRole('searchbox')).toBeFocused()
    await people.getByRole('searchbox').fill('秦始皇')
    await people.getByRole('button', { name: /秦始皇/ }).click()
    await expect(chronology.getByRole('heading', { name: '前259年' })).toBeInViewport()
    await tabs.getByRole('button', { name: '生平时间轴' }).click()
    await expect(stage.locator('.pillar-card.person').first()).toBeVisible()
    await openNodes()
    await picker.selectOption('birth')
    await nodes.getByRole('button', { name: '返回时间轴' }).click()
    await expect(stage).toHaveAttribute('data-year', '-259')
    await bar.getByRole('button', { name: '同看时代' }).click()
    await expect(stage.locator('.pillar-card.person')).toHaveCount(0)
    await page.goBack()
    await expect(tabs.getByRole('button', { name: '生平时间轴' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await bar.getByRole('button', { name: '退出人物时空柱' }).click()
    await expect(page).not.toHaveURL(/life=/)
  })
}

for (const [width, height] of [
  [1440, 900],
  [390, 844],
  [844, 390],
]) {
  test(`city guide links, dated maps and visits stay connected at ${width}x${height}`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width, height })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/directory/#city-guides')
    const cities = page.getByRole('navigation', { name: '城市导读' })
    await expect(cities.getByRole('link')).toHaveCount(8)
    await page.screenshot({ path: info.outputPath('cities.png') })
    await cities.getByRole('link', { name: /长安/ }).click()
    const guide = page.locator('.city-guide')
    await expect(guide.locator('h2')).toBeInViewport()
    await expect(guide.getByRole('link', { name: '582年大兴城地图' })).toHaveAttribute(
      'href',
      /year=582&lng=108/,
    )
    await expect(guide.getByRole('link', { name: '645年长安地图' })).toHaveAttribute(
      'href',
      /year=645&lng=108/,
    )
    await expect(guide).not.toContainText('开封')
    await page.screenshot({ path: info.outputPath('changan.png') })
    const visit = page.getByRole('link', { name: /在地图上看苏轼这一站/ }).first()
    await visit.click()
    await expect(page).toHaveURL(/point=sushi-changan-1064/)
    await expect(page.locator('.journey-active-card')).toContainText('1064')
    await page.goBack()
    await expect(visit).toBeInViewport()
    await page.goto('/#view=places&year=645')
    const find = page.getByRole('searchbox', { name: '查找地点档案' })
    await find.fill('長安')
    await expect(page.locator('.place-directory a')).toHaveCount(1)
    await page.locator('.place-directory a').first().click()
    const jump = page.getByRole('navigation', { name: '跳到地点档案章节' })
    await jump.getByRole('button', { name: /人物行迹/ }).click()
    await expect(page.locator('#place-visits')).toBeFocused()
    await expect(page.locator('#place-visits')).toBeInViewport()
    await page
      .locator('.place-visits')
      .getByRole('link', { name: /在地图上看苏轼这一站/ })
      .first()
      .click()
    await expect(page.locator('.journey-active-card')).toContainText('1064')
    await page.goBack()
    await expect(page.locator('.place-detail h2')).toContainText('长安')
    await jump.getByRole('button', { name: '城市导读' }).click()
    await expect(guide.locator('h3')).toBeInViewport()
    await guide.getByRole('link', { name: '645年长安地图' }).click()
    await expect(page.locator('.map-canvas')).toHaveAttribute('data-rendered', 'true')
    await expect(page).toHaveURL(/year=645/)
  })
}

for (const [width, height] of [
  [1440, 900],
  [390, 844],
  [844, 390],
]) {
  test(`paired profiles preserve evidence and shared events at ${width}x${height}`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width, height })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const pair = page.getByRole('region', { name: '人物对读' })
    await page.goto('/people/han-xi-zai/')
    await expect(pair.getByRole('link')).toHaveCount(1)
    await expect(page.locator('.reader-body')).toContainText('不同说法')
    await pair.getByRole('link', { name: '读顾闳中的档案' }).click()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('顾闳中')
    await expect(page.locator('.reader-body')).toContainText('宋代摹本')
    await expect(pair.getByRole('link', { name: '读韩熙载的档案' })).toHaveAttribute(
      'href',
      '/people/han-xi-zai/',
    )
    await expect(page.getByRole('heading', { name: '相关事件', exact: true })).toHaveCount(0)
    await pair.scrollIntoViewIfNeeded()
    await page.screenshot({ path: info.outputPath('pair.png') })
    await page.goto('/#year=744')
    const search = page.getByRole('combobox', { name: '搜索历史事件、人物或地名' })
    await search.fill('杜甫')
    await search.press('Enter')
    await expect(pair).toContainText('李白和杜甫')
    await pair.getByRole('link', { name: '读李白的档案' }).click()
    await expect(page.locator('.person-hero h2')).toContainText('李白')
    await expect(pair.getByRole('link', { name: '读杜甫的档案' })).toHaveAttribute(
      'href',
      '/people/du-fu/',
    )
    await pair.getByRole('link', { name: '李白与杜甫在洛阳相会' }).click()
    await expect(page.locator('.event-detail h2')).toHaveText('李白与杜甫在洛阳相会')
    await page.goBack()
    await expect(page.locator('.person-hero h2')).toContainText('李白')
    await page.goBack()
    await expect(page.locator('.person-hero h2')).toContainText('杜甫')
  })
}
