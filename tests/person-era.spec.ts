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
    const picker = era.getByRole('combobox')
    const stage = page.locator('.pillar-stage')
    await expect(era).toContainText('1037—1101年')
    await expect(page.locator('.home-resume')).toHaveCount(0)
    await expect(stage).toHaveAttribute('data-span', '64')
    await expect(page.locator('.pillar-card.world').first()).toBeVisible()
    await expect(page.locator('.pillar-card.china').first()).toBeVisible()
    await era.getByRole('button', { name: '下一个人物节点' }).click()
    await expect(picker.locator('option:checked')).toContainText('出生于眉山')
    await picker.selectOption({ label: '1082年 · 在黄州游赤壁、写赤壁赋' })
    await expect(stage).toHaveAttribute('data-year', '1082')
    await expect(era.getByRole('link', { name: '年谱出处' })).toHaveAttribute('href', /^https:/)
    await expect(era.getByRole('link', { name: /阅读史事/ })).toHaveCount(0)
    await page.reload()
    await expect(picker.locator('option:checked')).toContainText('写赤壁赋')
    await picker.selectOption('event:wutai-poetry')
    await expect(stage).toHaveAttribute('data-year', '1079')
    await page.screenshot({ path: testInfo.outputPath('life.png') })
    await era.getByRole('link', { name: /阅读史事/ }).click()
    await expect(page.locator('h1')).toHaveText('乌台诗案')
    await page.goBack()
    await expect(picker).toHaveValue('event:wutai-poetry')
    await era.getByRole('button', { name: '纵览全段' }).click()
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
  await bar.getByRole('combobox').selectOption('event:sushi-red-cliff')
  await expect(bar.getByRole('link', { name: /阅读史事 · 苏轼在黄州写前后赤壁赋/ })).toBeVisible()
  await expect(bar.getByRole('link', { name: '年谱出处' })).toHaveCount(0)
  await bar.getByRole('button', { name: '上一个人物节点' }).click()
  await expect(bar.getByRole('combobox')).toHaveValue('node:sushi-red-cliff')
  await bar.getByRole('button', { name: '下一个人物节点' }).click()
  await expect(bar.getByRole('combobox')).toHaveValue('event:sushi-red-cliff')
  await expect(stage).toHaveAttribute('data-motion', 'false')
  await stage.getByRole('button', { name: /苏轼在黄州写前后赤壁赋/ }).click()
  await expect(page.locator('.event-detail h2')).toContainText('赤壁赋')
  await bar.getByRole('button', { name: '下一个人物节点' }).click()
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
  await expect(page.locator('.person-era-heading')).toContainText('苏轼的时代')
  await page.goBack()
  await expect(page.locator('.reader-body h1,.person-hero h2')).toContainText('苏轼')
})

test('a BCE life without an activity itinerary has documented lifespan endpoints', async ({
  page,
}) => {
  await page.goto('/people/qin-shi-huang/')
  await page.getByRole('link', { name: /看人物生活的时代/ }).click()
  const bar = page.locator('.person-era-bar'),
    picker = bar.getByRole('combobox')
  await expect(bar).toContainText('前259—前210年')
  await picker.selectOption('birth')
  await expect(page.locator('.pillar-stage')).toHaveAttribute('data-year', '-259')
  await picker.selectOption('death')
  await expect(page.locator('.pillar-stage')).toHaveAttribute('data-year', '-210')
  await expect(bar.getByRole('link', { name: '查看人物档案与出处' })).toHaveAttribute(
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
    const directory = nav.getByRole('link', { name: '浏览目录' })
    await expect(directory).toBeInViewport({ ratio: 1 })
    const controls = await page
      .locator(
        '.topbar .brand,.main-nav button,.main-nav .header-directory,.top-search,.header-more',
      )
      .evaluateAll((nodes) =>
        nodes
          .map((n) => n.getBoundingClientRect())
          .filter((r) => r.width > 0)
          .sort((a, b) => a.left - b.left)
          .map((r) => [r.left, r.right]),
      )
    for (let i = 1; i < controls.length; i++)
      expect(controls[i][0]).toBeGreaterThanOrEqual(controls[i - 1][1] - 0.5)
    await directory.click()
    await expect(page.getByRole('heading', { name: '山河纪浏览目录' })).toBeVisible()
    const groups = page.getByRole('navigation', { name: '分类索引' })
    await expect(groups.getByRole('link')).toHaveCount(6)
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
    await page.locator('.archive-city-guide').click()
    await expect(page.locator('#city-guide h2')).toBeInViewport()
    await expect(page.locator('#city-guide li')).toHaveCount(3)
    await page.goBack()
    await page.goBack()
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
    await expect(bar).toContainText('苏轼的时代')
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
    await bar.getByRole('button', { name: '只看此人' }).click()
    await expect(page).toHaveURL(/lifeView=person/)
    await expect(stage.locator('.pillar-card:not(.person)')).toHaveCount(0)
    await expect(stage.locator('.pillar-card.person').first()).toBeVisible()
    await bar.getByRole('combobox').selectOption('node:sushi-red-cliff')
    await expect(bar.getByRole('link', { name: '年谱出处' })).toBeVisible()
    await page.reload()
    await expect(bar.getByRole('button', { name: '只看此人' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await expect(bar.getByRole('combobox')).toHaveValue('node:sushi-red-cliff')
    await expect(stage.locator('.pillar-card[data-event-id="node:sushi-red-cliff"]')).toBeVisible()
    await stage.getByRole('button', { name: /当前范围事件/ }).click()
    const dialog = page.getByRole('dialog')
    await dialog.getByRole('textbox', { name: '搜索聚合事件' }).fill('赤壁')
    await expect(dialog.locator('.pillar-cluster-list button')).toHaveCount(2)
    await dialog.getByRole('button', { name: '关闭时空柱面板' }).click()
    await page.screenshot({ path: info.outputPath('only.png') })
    await choose('秦始皇', '秦始皇')
    await expect(stage.locator('.pillar-card.person').first()).toBeVisible()
    await bar.getByRole('combobox').selectOption('birth')
    await expect(stage).toHaveAttribute('data-year', '-259')
    await bar.getByRole('button', { name: '同看时代' }).click()
    await expect(stage.locator('.pillar-card.person')).toHaveCount(0)
    await page.goBack()
    await expect(bar.getByRole('button', { name: '只看此人' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await bar.getByRole('button', { name: '退出人物时空柱' }).click()
    await expect(page).not.toHaveURL(/life=/)
  })
}
