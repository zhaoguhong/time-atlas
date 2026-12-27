import { expect, test } from '@playwright/test'
import { connectedTopicTours, expandedConnectedReadings } from '../src/data/connected-reading-paths'
import { eventById } from '../src/data/content'
import { readingSourceUrl } from '../src/lib/source-links'
import { canonicalArticleId } from '../src/data/article-groups'
import { setSheet } from './mobile-sheet-helpers'
import { articleGuides, recordPath, reloadExploration } from './reading-url-helpers'
import { relocatedBookmarks, scrollId } from '../src/data/relocated-readings'

const mainTopics = connectedTopicTours.map(({ id }) => {
  const destination = relocatedBookmarks.get(id)
  const current = destination?.startsWith('topic:')
    ? destination.slice(6)
    : canonicalArticleId.get(id)
  const guide = articleGuides.find((item) => item.id === current)
  if (!guide) throw new Error('Missing current article guide for ' + id)
  return guide
})

for (const [width, height] of [
  [1440, 900],
  [390, 844],
  [844, 390],
]) {
  const compact = width <= 700 || height <= 540
  test(`person roles and editorial reading pairs connect in both directions at ${width}x${height}`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width, height })
    const algebra = eventById.get('category-algebra')!
    await page.goto(`/#visual=pillar&year=${algebra.year}&person=region-person-khwarizmi`)
    if (compact) await setSheet(page, 'reading')
    const authored = page.locator('.person-events a').filter({ hasText: algebra.title })
    await authored.scrollIntoViewIfNeeded()
    await expect(authored).toContainText('撰写代数学')
    await authored.click()
    if (compact) await setSheet(page, 'reading')
    await expect(page.locator('.event-detail h2')).toHaveText(algebra.title)
    await page.getByRole('button', { name: '返回人物', exact: true }).click()
    await expect(page).toHaveURL(recordPath('people', 'region-person-khwarizmi'))
    await expect(page.locator('.person-journey')).toHaveCount(0)

    const [firstId, secondId, forward, backward, note] = expandedConnectedReadings[0]
    const first = eventById.get(firstId)!
    const second = eventById.get(secondId)!
    await page.goto(`/#visual=pillar&year=${first.year}&event=${firstId}`)
    if (compact) await setSheet(page, 'reading')
    await expect(page.locator('.event-article')).toBeVisible()
    const link = page
      .locator('.event-relations a')
      .filter({ has: page.getByText(second.title, { exact: true }) })
    await link.scrollIntoViewIfNeeded()
    await expect(link).toContainText(forward)
    await expect(link).toContainText(note)
    await link.click()
    if (compact) await setSheet(page, 'reading')
    await expect(page.locator('.event-detail h2')).toHaveText(second.title)
    const reverse = page
      .locator('.event-relations a')
      .filter({ has: page.getByText(first.title, { exact: true }) })
    await reverse.scrollIntoViewIfNeeded()
    await expect(reverse).toContainText(backward)
    await expect(reverse).toContainText(note)
    await expect(reverse).toBeInViewport({ ratio: 1 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    )
    await page.screenshot({ path: info.outputPath(`reading-pair-${width}.png`) })
  })

  for (const topic of mainTopics) {
    test(`enters ${topic.id} at the current article and retains chapter progress at ${width}x${height}`, async ({
      page,
    }, info) => {
      const chapter = 1
      const event = eventById.get(topic.steps[chapter])!
      const visual = topic.id === canonicalArticleId.get(scrollId) ? 'map' : 'pillar'
      await page.setViewportSize({ width, height })
      await page.goto(`/#visual=${visual}&year=${event.year}&event=${event.id}`)
      if (compact) await setSheet(page, 'reading')
      await expect(page.locator('.event-article')).toBeVisible()
      if (visual === 'map')
        await expect(page.locator('.map-canvas')).toHaveAttribute('data-rendered', 'true')
      const entry = page.getByRole('button', { name: `从本章进入专题：${topic.name}`, exact: true })
      await entry.scrollIntoViewIfNeeded()
      await expect(entry).toBeInViewport({ ratio: 1 })
      await page.screenshot({ path: info.outputPath(`topic-entry-${topic.id}-${width}.png`) })
      await entry.click()
      if (compact) await setSheet(page, 'reading')
      await expect(page.locator('.event-detail h2')).toHaveText(event.title)
      await expect(page.locator('.topic-chapter-context')).toContainText(`第 ${chapter + 1} /`)
      await expect(page).toHaveURL(recordPath('events', event.id))
      await expect(
        page.getByRole('button', { name: `从本章进入专题：${topic.name}`, exact: true }),
      ).toHaveCount(0)
      await page.getByRole('button', { name: '标记本章已读', exact: true }).click()
      const activeMap =
        (await page.locator('.atlas-app').getAttribute('data-visualization')) === 'map'
      if (compact && activeMap) await setSheet(page, 'split')
      await page.getByRole('button', { name: '专题下一章', exact: true }).click()
      await expect(page).toHaveURL(recordPath('events', topic.steps[chapter + 1]))
      await reloadExploration(page)
      if (compact) await setSheet(page, 'reading')
      await expect(page.locator('.topic-chapter-context')).toContainText(`第 ${chapter + 2} /`)
      await page.getByRole('button', { name: '专题导读与目录', exact: true }).click()
      if (compact) await setSheet(page, 'reading')
      await expect(page.locator('.topic-introduction h1')).toHaveText(topic.name)
      await expect
        .poll(() =>
          page.evaluate(
            (id) =>
              JSON.parse(localStorage.getItem('time-atlas:reading:v2') ?? '{}').topics?.[id]
                ?.readEventIds,
            topic.id,
          ),
        )
        .toContain(event.id)
      const index = page.locator('.topic-related-events details')
      await index.locator('summary').click()
      await expect(index.locator(`[data-event-id="${event.id}"]`)).toContainText('已读')
      await expect(index.locator('.topic-chapter-list li')).toHaveCount(topic.steps.length)
      const source = page.locator('.topic-introduction .reference-list a').first()
      await source.scrollIntoViewIfNeeded()
      await expect(source).toBeInViewport({ ratio: 1 })
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        width,
      )
      await page.screenshot({ path: info.outputPath(`topic-reading-${topic.id}-${width}.png`) })
    })
  }
}

for (const width of [1440, 390]) {
  test(`keeps the two Ma Zhong profiles and their event evidence separate at ${width}px`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width, height: 844 })
    await page.goto('/#year=200')
    const compact = width === 390
    const input = page.getByRole('combobox', { name: '搜索历史事件、人物或地名' })
    await input.fill('馬忠')
    const options = page.getByRole('listbox').getByRole('option')
    const wu = options.filter({ hasText: '孙权部将潘璋的司马' })
    const shu = options.filter({ hasText: '蜀汉牂牁太守' })
    await expect(wu).toContainText('马忠（吴）')
    await expect(shu).toContainText('马忠（蜀）')
    await page.screenshot({ path: info.outputPath('namesakes.png') })
    await wu.click()
    if (compact) await setSheet(page, 'reading')
    await expect(page).toHaveURL(recordPath('people', 'ma-zhong-wu'))
    const events = page.locator('.person-events a.reading-link')
    const roleSource = page.locator('.person-events .role-sources a')
    await expect(events).toHaveCount(1)
    await expect(events).toHaveAttribute('href', recordPath('events', 'yanzhou-guan'))
    await expect(events).toContainText('章乡')
    await expect(roleSource).toContainText('潘璋传')
    await expect(roleSource).toHaveAttribute(
      'href',
      readingSourceUrl('https://zh.wikisource.org/wiki/三國志/卷55#潘璋'),
    )
    await page
      .locator('.person-pair')
      .getByRole('link', { name: '读马忠（蜀）的档案', exact: true })
      .click()
    if (compact) await setSheet(page, 'reading')
    await expect(page).toHaveURL(recordPath('people', 'ma-zhong-shu'))
    await expect(events).toHaveCount(1)
    await expect(events).toContainText('牂牁太守')
    await expect(roleSource).toContainText('马忠传')
    await expect(roleSource).toHaveAttribute(
      'href',
      readingSourceUrl('https://zh.wikisource.org/wiki/三國志/卷43#馬忠'),
    )
    await events.click()
    if (compact) await setSheet(page, 'reading')
    await expect(page).toHaveURL(recordPath('events', 'early-plus-zhuge-south'))
    await expect(page.locator('.event-detail')).toContainText('云南曲靖')
    await expect(page.locator('.event-detail .reference-list')).toContainText('马忠传')
    await expect(page.locator('.related-people')).not.toContainText('马忠（吴）')
    await page.goBack()
    await expect(page).toHaveURL(recordPath('people', 'ma-zhong-shu'))
    await page.goBack()
    await expect(page).toHaveURL(recordPath('people', 'ma-zhong-wu'))
    await expect(page.locator('.person-detail h2')).toHaveText('马忠（吴）')
  })

  test(`opens an undated person at the year of a related record at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 })
    const url = recordPath('people', 'kham-thanh')
    for (const viaSearch of [false, true]) {
      await page.goto('/#year=200')
      const input = page.getByRole('combobox', { name: '搜索历史事件、人物或地名' })
      if (viaSearch) {
        await input.fill('钦圣公主')
        const result = page.getByRole('option').filter({ hasText: '人物 · 大越李朝公主' })
        await result.click()
      } else {
        await expect(input).toBeVisible()
        await page.goto(url)
        await expect(page.locator('.reader-body h1')).toHaveText('钦圣公主')
        await page.getByRole('button', { name: '在地图中查看', exact: true }).click()
      }
      await expect(page).toHaveURL(url)
      await expect(page.locator('.person-detail h2')).toHaveText('钦圣公主')
      await expect(page.locator('.person-record-status')).toContainText('尚未整理')
      await page
        .getByRole('group', { name: '探索模式', exact: true })
        .getByRole('button', { name: '时空柱', exact: true })
        .click()
      await expect(page.locator('.pillar-stage')).toHaveAttribute('data-year', '1082')
    }
  })

  test(`follows a named role from search to the cited event and back at ${width}px`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width, height: 844 })
    await page.goto('/#year=200')
    const input = page.getByRole('combobox', { name: '搜索历史事件、人物或地名' })
    for (const [name, person, event, phrase, source] of [
      ['荀攸', 'q1325053', 'guandu', '留守大营', '荀攸传载截粮'],
      [
        '贝伦格尔·拉蒙二世',
        'berenguer-ramon-ii',
        'gualba-count',
        '受到谋害兄弟的指控',
        '1086年两次集会',
      ],
      ['征服者威廉', 'william-conqueror', 'durham-walcher', '派奥多率军北上', '盖茨黑德教堂外'],
      ['罗伯特·波义耳', 'exp-em-boyle', 'exp-em-royal-society', '十二人集会', '系统同行评审'],
    ]) {
      await input.fill(name)
      const target = page.getByRole('option').filter({ hasText: eventById.get(event)!.title })
      await expect(target).toContainText('相关人物')
      await target.click()
      if (width === 390) await setSheet(page, 'reading')
      await expect(page).toHaveURL(recordPath('events', event))
      const people = page.locator('.related-people')
      const link = people.locator('a').filter({ has: page.locator('strong', { hasText: name }) })
      await expect(link).toContainText(phrase)
      const passage = eventById.get(event)!.roleSources![person][0]
      const reference = people
        .getByRole('group', { name: name + '的出处', exact: true })
        .getByRole('link')
        .first()
      await expect(reference).toContainText(passage.title)
      await expect(reference).toHaveAttribute('href', readingSourceUrl(passage.url))
      await expect(page.locator('.event-detail .reference-list')).toContainText(source)
      await link.scrollIntoViewIfNeeded()
      if (event === 'guandu') await page.screenshot({ path: info.outputPath('guandu.png') })
      await link.click()
      if (width === 390) await setSheet(page, 'reading')
      await expect(page).toHaveURL(recordPath('people', person))
      await expect(page.locator('.person-record-status')).toContainText('尚未整理')
      const back = page.locator('.person-events a').filter({ hasText: phrase })
      await expect(back).toHaveAttribute('href', recordPath('events', event))
      const reverse = page
        .locator('.person-events')
        .getByRole('group', { name: eventById.get(event)!.title + '的出处', exact: true })
        .getByRole('link')
        .first()
      await expect(reverse).toHaveAttribute('href', readingSourceUrl(passage.url))
      await reverse.scrollIntoViewIfNeeded()
      await expect(reverse).toBeInViewport({ ratio: 1 })
      if (event === 'guandu') await page.screenshot({ path: info.outputPath('xunyou-role.png') })
      await back.click()
      await expect(page.locator('.event-detail h2')).toHaveText(eventById.get(event)!.title)
    }
  })
}
