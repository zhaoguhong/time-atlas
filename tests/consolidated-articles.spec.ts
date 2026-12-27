import { articleSlugs } from '../src/data/article-slugs'
import { readingArticles } from './reading-url-helpers'
import { highlights } from '../src/data/topic-highlights'
import { expect, test } from '@playwright/test'

test('专题目录搜索与独立网址', async ({ page }) => {
  await page.goto('/#view=tours')
  await expect(page.locator('.tour-card')).toHaveCount(Object.keys(articleSlugs).length)
  const search = page.getByRole('searchbox', { name: '搜索历史专题' })
  await search.fill('赤壁之后，孙刘为什么还会交战')
  await expect(page.locator('.tour-card')).toHaveCount(1)
  await page.locator('.tour-card').click()
  await expect(page.locator('.topic-introduction h1')).toHaveText(
    '从里耶秦简到大一统：秦汉如何运转辽阔帝国',
  )
  await expect(page).toHaveURL(/\/topics\/chinese-statecraft\//)
  for (const [oldId, id, title] of [
    ['hexi-and-oases', 'silk-road', '丝绸之路：陆海之间的商队、信札与文明网络'],
    ['paper-money-and-trust', 'tax-money-markets', '青苗钱与王安石变法：北宋国家为什么给农户放贷'],
    ['ganjin-crossing', 'buddhist-texts-and-networks', '从译场到刻版：一卷《金刚经》怎样传下来？'],
    [
      'american-urban-traditions',
      'west-asian-urban-worlds',
      '五千年前的城市密码：乌鲁克、摩亨佐达罗与卡拉尔',
    ],
    [
      'south-asian-societies',
      'west-asian-urban-worlds',
      '五千年前的城市密码：乌鲁克、摩亨佐达罗与卡拉尔',
    ],
  ]) {
    await page.goto(`/#article=${oldId}`)
    await expect(page.locator('.topic-introduction h1')).toHaveText(title)
    await expect(page).toHaveURL(new RegExp(`/topics/${articleSlugs[id]}/`))
  }
})

test('旧专题导言和文章收藏打开主文，指定章次仍打开原事件', async ({ page }) => {
  for (const hash of [
    'tour=capital-moves-and-city-life&step=-1',
    'article=capital-moves-and-city-life',
  ]) {
    await page.goto('/#' + hash)
    await expect(page.locator('.topic-introduction h1')).toHaveText(
      '大运河与北京城：江南漕粮怎样走完进京路',
    )
    await expect(page).toHaveURL(/\/topics\/rivers-and-cities\/$/)
  }
  await page.goto('/#tour=capital-moves-and-city-life&step=1')
  await expect(page).toHaveURL(/\/events\/sui-east-capital\/$/)
})

test('旧收藏和子题事件已读合并到主文章', async ({ page }) => {
  await page.addInitScript(() => {
    if (localStorage.getItem('consolidation-fixture')) return
    localStorage.setItem('consolidation-fixture', 'set')
    const preferences = JSON.parse(localStorage.getItem('time-atlas:v1') ?? '{}')
    preferences.bookmarks = ['topic:paper-money-and-trust', 'topic:tax-money-markets']
    localStorage.setItem('time-atlas:v1', JSON.stringify(preferences))
    localStorage.setItem(
      'time-atlas:reading:v2',
      JSON.stringify({
        topics: {
          'chibi-and-alliance': { lastEventId: 'yiling', readEventIds: ['chibi', 'yiling'] },
          'three-kingdoms': { lastEventId: 'guandu', readEventIds: ['guandu'] },
          'song-learning': {
            lastEventId: 'shaosheng-policy-reversal',
            readEventIds: ['shaosheng-policy-reversal'],
          },
        },
        recent: [
          {
            key: 'topic:chibi-and-alliance',
            title: '旧子题',
            hash: '#tour=chibi-and-alliance&event=yiling&step=3',
          },
        ],
      }),
    )
  })
  await page.goto('/topics/chinese-statecraft/')
  await expect(page.locator('.topic-related-events')).toContainText('已读 3 /')
  await expect(page).toHaveURL(/\/topics\/chinese-statecraft\//)
  await expect
    .poll(() =>
      page.evaluate(() => {
        const saved = JSON.parse(localStorage.getItem('time-atlas:reading:v2') ?? '{}')
        return saved.topics?.['qin-unification']?.readEventIds
      }),
    )
    .toEqual(['guandu', 'chibi', 'yiling'])
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          JSON.parse(localStorage.getItem('time-atlas:reading:v2') ?? '{}').topics?.[
            'tax-money-markets'
          ]?.readEventIds,
      ),
    )
    .toEqual(['shaosheng-policy-reversal'])
  await expect
    .poll(() =>
      page.evaluate(() => JSON.parse(localStorage.getItem('time-atlas:v1') ?? '{}').bookmarks),
    )
    .toEqual(['topic:tax-money-markets'])
})

for (const width of [1440, 390]) {
  test(`新增重大事件文章可以独立阅读 ${width}`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/#view=tours')
    await expect(page.locator('.tour-card')).toHaveCount(Object.keys(articleSlugs).length)
    await page.screenshot({ path: info.outputPath(`article-directory-${width}.png`) })
    for (const [id, title] of [
      ['xinhai-revolution', '四川保路'],
      ['mongol-conquests', '蒙古'],
      ['constitutions-rights-and-participation', '海地独立'],
      ['world-wars', '山东权益'],
    ]) {
      await page.goto(`/topics/${articleSlugs[id]}/`)
      await expect(page.locator('.topic-introduction h1')).toContainText(title)
      await expect(page.locator('.topic-article h2').first()).toBeVisible()
      await expect(page.locator('.topic-related-events li').first()).toBeAttached()
      await expect(page.locator('#topic-sources a').first()).toHaveAttribute('href', /^https:/)
      await expect(page.locator('.map-canvas')).toHaveCount(0)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        width,
      )
    }
    await page.screenshot({ path: info.outputPath(`world-wars-${width}.png`) })
  })

  test(`长文配图正常加载并可放大 ${width}`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 900 })
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    for (const [id, figureId] of [
      ['grand-canal', 'met-41493'],
      ['tax-money-markets', 'song-rice-harvest'],
      ['buddhist-texts-and-networks', 'wei-stele'],
      ['buddhist-texts-and-networks', 'diamond-scroll'],
      ['age-of-exploration', 'met-338712'],
    ]) {
      await page.goto(`/topics/${articleSlugs[id]}/`)
      const figure = page.locator(`[data-article-block="media-${figureId}"]`)
      await figure.scrollIntoViewIfNeeded()
      const picture = figure.locator('.topic-image-preview img')
      await expect(picture).toBeVisible()
      await expect
        .poll(() => picture.evaluate((image: HTMLImageElement) => image.naturalWidth))
        .toBeGreaterThan(0)
      const pictureBox = (await picture.boundingBox())!
      const actionBox = (await figure.locator('.topic-image-preview > span').boundingBox())!
      expect(actionBox.y).toBeGreaterThanOrEqual(pictureBox.y + pictureBox.height)
      await figure.locator('.topic-image-preview').click()
      await expect(page.getByRole('dialog')).toBeVisible()
      await page.getByRole('button', { name: '关闭图片，返回文章', exact: true }).click()
      await expect(figure.locator('.topic-image-preview')).toBeFocused()
      await page.screenshot({ path: info.outputPath(`${figureId}-${width}.png`) })
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        width,
      )
    }
    expect(errors).toEqual([])
  })
}

test('重写正文不套用上一版段落下标', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      'time-atlas:topic-article:v6:tax-money-markets',
      JSON.stringify({ block: 'paragraph-15', offset: 0 }),
    )
  })
  await page.goto('/topics/state-and-markets/')
  await expect(page.locator('.topic-introduction h1')).toBeInViewport()
  await expect
    .poll(() => page.locator('#history-reading-content').evaluate((element) => element.scrollTop))
    .toBe(0)
})

for (const width of [1440, 390]) {
  test(`交流与器物专题保持完整阅读布局 ${width}`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 900 })
    for (const id of [
      'silk-road',
      'age-of-exploration',
      'porcelain-world',
      'buddhist-texts-and-networks',
    ]) {
      await page.goto(`/topics/${articleSlugs[id]}/`)
      await expect(page.locator('.topic-article h2').first()).toBeVisible()
      await expect(page.locator('#topic-sources a').first()).toHaveAttribute('href', /^https:/)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        width,
      )
      await page.screenshot({ path: info.outputPath(`${id}-${width}.png`) })
      await page.locator('.topic-article h2').last().scrollIntoViewIfNeeded()
      await expect(page.locator('.topic-article h2').last()).toBeVisible()
      if (id === 'porcelain-world')
        await expect(page.locator('.topic-related-events')).toHaveCount(0)
    }
  })
}

test('专题卡片以问题导读，郑和的选读入口直达季风航行章节', async ({ page }) => {
  await page.goto('/topics/')
  await expect(page.locator('.tour-card')).toHaveCount(readingArticles.length)
  for (const topic of readingArticles) {
    const link = page.locator(`.tour-card[href="/topics/${articleSlugs[topic.id]}/"]`)
    const title = link.locator('.topic-directory-title')
    await expect(title).toBeVisible()
    if (highlights[topic.id].formats[0] === '人文故事') await expect(title).toHaveText(topic.name)
    else await expect(title).toHaveText(/？$/)
    expect(topic.question).toMatch(/？$/)
    expect(await link.getAttribute('aria-label')).toContain(topic.question)
  }
  await page.getByRole('searchbox', { name: '搜索历史专题' }).fill('郑和')
  const chapter = page.getByRole('link', { name: /郑和船队怎样借季风往返印度洋/ })
  const fragment = new URL((await chapter.getAttribute('href'))!, page.url()).hash
  await chapter.click()
  const heading = page.locator(fragment)
  await expect(heading).toContainText('郑和下西洋')
  await expect(heading).toBeInViewport()
  await expect(heading.locator('xpath=following-sibling::p[1]')).toContainText('西南季风')
})
