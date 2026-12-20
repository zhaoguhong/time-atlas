import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import { expect, test } from '@playwright/test'
import { setSheet } from './mobile-sheet-helpers'
import { recordFromHtml } from '../src/lib/record-html'
import type { HistoryEvent, Person } from '../src/types'

const escape = (text: string) =>
  text.replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!,
  )
test('all generated record pages contain source text, sources, canonical metadata and sitemap entries', async () => {
  const routes = JSON.parse(await readFile('src/data/generated/reading-routes.json', 'utf8'))
  const sitemap = await readFile('dist/sitemap.xml', 'utf8')
  const locations = new Set(
    Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), (match) => match[1]),
  )
  // Keep each text and link check, without creating a browser trace step for every paragraph.
  for (const kind of ['events', 'people']) {
    const files = await readdir(`public/data/reading/${kind}`)
    expect(files.length).toBe(Object.keys(routes[kind]).length)
    for (const file of files) {
      const record = JSON.parse(await readFile(`public/data/reading/${kind}/${file}`, 'utf8'))
      const path = `/${kind}/${routes[kind][record.id]}/`
      const html = await readFile(`dist${path}index.html`, 'utf8')
      const contains = (part: string) => assert.ok(html.includes(part), `${path} missing ${part}`)
      contains(`<h1>${escape(record.title ?? record.name)}</h1>`)
      contains(`rel="canonical" href="https://history.zhaoguhong.com${path}"`)
      assert.ok(
        locations.has(`https://history.zhaoguhong.com${path}`),
        `Missing from sitemap: ${path}`,
      )
      const paragraphs =
        kind === 'people'
          ? record.biography.split(/\n\s*\n/)
          : record.narrative
            ? record.narrative.sections.flatMap((s: { paragraphs: string[] }) => s.paragraphs)
            : [...(record.details ?? []), record.background, record.impact]
      for (const paragraph of paragraphs.filter(Boolean)) contains(escape(paragraph))
      for (const source of record.sources) contains(`href="${escape(source.url)}"`)
      const embedded = recordFromHtml<HistoryEvent | Person>(html)
      assert.deepEqual(embedded.roleSources, record.roleSources, path)
      for (const sources of Object.values(embedded.roleSources ?? {})) {
        for (const source of sources) {
          contains(`href="${escape(source.url)}"`)
          contains(escape(source.title))
        }
      }
    }
  }
})

test('directories and sample pages work without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false })
  const page = await context.newPage()
  const coverage = JSON.parse(await readFile('public/data/coverage.json', 'utf8'))
  for (const kind of ['people', 'events'] as const) {
    await page.goto(`/${kind}/`)
    await expect(page.locator(`li a[href^="/${kind}/"]`)).toHaveCount(coverage[kind].total)
  }
  await page.goto('/people/li-bai/')
  await expect(page.locator('article h1')).toHaveText('李白')
  const header = page.getByRole('banner')
  const directory = header.getByRole('link', { name: '全站目录' })
  await expect(directory).toBeHidden()
  await header.locator('summary[aria-label="更多操作"]').click()
  await directory.click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('山河纪全站目录')
  await page.goto('/events/battle-of-chibi/')
  await expect(page.locator('article h1')).toContainText('赤壁')
  await context.close()
})

test('a shared event can be followed and revisited without JavaScript', async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false })
  try {
    const page = await context.newPage()
    await page.goto('/events/shiting/')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('石亭之战')
    const relations = page.getByRole('region', { name: '沿着线索，继续读' })
    const next = relations.getByRole('link', { name: '孙权称帝' })
    const row = relations.getByRole('listitem').filter({
      has: page.getByRole('link', { name: '孙权称帝' }),
    })
    await expect(next).toHaveAttribute('href', '/events/wu-emperor/')
    await expect(row).toContainText('公元 229 年')
    await expect(row).toContainText('共同关联：孙权、陆逊')

    await page.reload()
    await next.click()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('孙权称帝')
    await page.goBack()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('石亭之战')
    await expect(next).toBeVisible()
  } finally {
    await context.close()
  }
})

test('a shared event links to curated related reading without JavaScript', async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false })
  try {
    const page = await context.newPage()
    await page.goto('/events/calendar/')
    const relations = page.locator('.reader-event-relations')
    const row = relations.getByRole('listitem').filter({ hasText: '历法之外的史官著述' })
    await expect(row).toHaveCount(1)
    await expect(row).toContainText('前104年起（著述阶段）')
    await expect(row).toContainText('两条记录共享前104年参照')
    const link = row.getByRole('link', { name: '司马迁承接父志，持续编纂《史记》' })
    await expect(link).toHaveAttribute('href', '/events/simaqian-shiji-writing/')
    await link.click()
    await expect(page).toHaveURL(/\/events\/simaqian-shiji-writing\/$/)
    await expect(page.locator('article h1')).toHaveText('司马迁承接父志，持续编纂《史记》')
  } finally {
    await context.close()
  }
})

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
]) {
  test(`event links return to the same atlas reading position at ${viewport.width}px`, async ({
    page,
  }) => {
    const compact = viewport.width < 700
    await page.setViewportSize(viewport)
    await page.goto('/events/battle-of-chibi/')
    await page.getByRole('button', { name: '在地图中查看', exact: true }).click()
    await expect(page.locator('.event-article')).toBeVisible()
    if (compact) await setSheet(page, 'reading')

    const panel = page.locator('.panel-scroll')
    const relation = page.locator('.event-relations li').filter({ hasText: '刘备取得益州' })
    const link = relation.getByRole('link')
    await link.scrollIntoViewIfNeeded()
    await expect(link).toBeInViewport({ ratio: 1 })
    await expect(link).toHaveCSS('display', 'grid')
    await expect(link).toHaveAttribute('href', '/events/yizhou/')
    await expect(relation.locator('.event-relation-meta')).toHaveText('同一人物 · 公元 214 年')
    await expect(relation.locator('small')).not.toBeEmpty()
    const position = await panel.evaluate((element) => element.scrollTop)
    expect(position).toBeGreaterThan(0)

    await link.click()
    await expect(page.locator('.event-detail h2')).toHaveText('刘备取得益州')
    await expect(page).toHaveURL(/\/events\/yizhou\/$/)
    await expect(page.locator('.atlas-app')).toBeVisible()
    if (compact) await page.getByRole('button', { name: '返回事件', exact: true }).click()
    else await page.goBack()
    await expect(page).toHaveURL(/\/events\/battle-of-chibi\/$/)
    await expect(page.locator('.event-detail h2')).toHaveText('赤壁之战')
    await expect(link).toBeInViewport({ ratio: 1 })
    await expect.poll(() => panel.evaluate((element) => element.scrollTop)).toBeCloseTo(position, 0)
  })
}

test('standalone records explain each role both ways without claiming a journey', async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    baseURL,
    javaScriptEnabled: false,
    viewport: { width: 390, height: 844 },
  })
  try {
    const page = await context.newPage()
    for (const [event, person, name, role, source] of [
      ['guandu', 'xun-you', '荀攸', '留守大营', '三國志/卷10'],
      ['guandu', 'jia-xu', '贾诩', '支持许攸', '三國志/卷10'],
      ['vi-long-marriage', 'qin-sheng-gong-zhu', '钦圣公主', '嫁给了何彝庆', '越史略/卷中'],
      [
        'gualba-count',
        'bei-lun-ge-er-la-meng-er-shi',
        '贝伦格尔·拉蒙二世',
        '侄子的监护权',
        '/berenguer-ramon-ii-de-barcelona',
      ],
      ['durham-walcher', 'wo-er-che', '沃尔彻', '集会时遇害', 'Gateshead%20reduced.pdf'],
      ['odo-imprisoned', 'ba-yue-zhu-jiao-ao-duo', '巴约主教奥多', '鲁昂', 'ang11.asp'],
    ]) {
      await page.goto('/events/' + event + '/')
      const article = page.locator('article')
      const link = article.getByRole('link', { name, exact: true })
      await expect(link).toHaveAttribute('href', '/people/' + person + '/')
      await expect(link.locator('..')).toContainText(role)
      await expect(article.locator('li > a[href$="' + source + '"]')).toHaveCount(1)
      const roleLinks = link.locator('..').locator('.role-sources a')
      await expect(roleLinks.first()).toHaveAttribute('target', '_blank')
      const passages = await roleLinks.evaluateAll((links) =>
        links.map((a) => a.getAttribute('href')),
      )
      if (name === '荀攸') {
        expect(passages).toEqual(['https://zh.wikisource.org/wiki/三國志/卷10#荀攸'])
        await expect(article).not.toContainText('本站介绍为现代中文编写')
        await expect(article).toContainText('裴注引《曹瞒传》载乌巢地名')
      }
      if (name === '钦圣公主') expect(passages[1]).toContain('#page=266')
      await link.click()
      await expect(article.locator('h1')).toHaveText(name)
      await expect(article).toContainText('尚未整理此人的行迹')
      const reverse = article
        .locator('li a[href="/events/' + event + '/"]')
        .filter({ hasText: /官渡之战|遇害|拘禁|联姻/ })
        .last()
      await expect(reverse.locator('..')).toContainText(role)
      const reverseLinks = reverse.locator('..').locator('.role-sources a')
      expect(
        await reverseLinks.evaluateAll((links) => links.map((a) => a.getAttribute('href'))),
      ).toEqual(passages)
      await reverse.click()
      await expect(page).toHaveURL('/events/' + event + '/')
    }
    await page.goto('/events/gobekli-tepe/')
    await expect(page.getByRole('heading', { name: '相关人物' })).toHaveCount(0)
  } finally {
    await context.close()
  }
})
