import { expect, test } from '@playwright/test'

for (const width of [390, 1440]) {
  test('saves and restores a local reading backup at ' + width, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 850 })
    await page.goto('/people/su-shi/')
    await page.getByRole('button', { name: '收藏', exact: true }).click()
    async function openShelf() {
      await page.goto('/')
      const open = page.getByRole('button', { name: '我的阅读', exact: true })
      await expect(page.getByRole('combobox', { name: '搜索历史事件、人物或地名' })).toBeVisible()
      if (!(await open.isVisible())) await page.getByRole('button', { name: '更多操作' }).click()
      await open.click()
    }
    await openShelf()
    const shelf = page.getByRole('region', { name: '阅读备份' })
    await expect(shelf).toBeVisible()
    const downloading = page.waitForEvent('download')
    await shelf.getByRole('button', { name: '导出阅读备份' }).click()
    const download = await downloading
    expect(download.suggestedFilename()).toContain('阅读备份')
    const file = info.outputPath('reading.json')
    await download.saveAs(file)
    await page.goto('/people/su-shi/')
    await page.getByRole('button', { name: '已收藏', exact: true }).click()
    await openShelf()
    await shelf.locator('input[type=file]').setInputFiles({
      name: 'wrong.json',
      mimeType: 'application/json',
      buffer: Buffer.from('{}'),
    })
    await expect(shelf.getByRole('status')).toContainText('无法读取')
    await shelf.locator('input[type=file]').setInputFiles(file)
    await expect(shelf.getByRole('status')).toContainText('已合并')
    await page.goto('/people/su-shi/')
    await expect(page.getByRole('button', { name: '已收藏', exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })
}

test('a damaged library still opens and stale backup links do not leave the shelf', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.addInitScript(() => {
    if (localStorage.getItem('time-atlas:v1')) return
    localStorage.setItem('time-atlas:v1', JSON.stringify({ bookmarks: {} }))
    localStorage.setItem(
      'time-atlas:reading:v2',
      JSON.stringify({
        topics: {},
        recent: [{ key: 'bad', title: '损坏', hash: '/\\' }],
      }),
    )
  })
  await page.goto('/people/su-shi/')
  await page.getByRole('button', { name: '收藏', exact: true }).click()
  await expect(page.getByRole('button', { name: '已收藏', exact: true })).toBeVisible()
  await page.evaluate(() => {
    const key = 'time-atlas:reading:v2'
    const data = JSON.parse(localStorage.getItem(key)!)
    data.recent.unshift({ key: 'bad', title: '损坏', hash: '/\\' })
    localStorage.setItem(key, JSON.stringify(data))
  })
  await page.goto('/')
  await expect(page.locator('.home-resume')).toHaveAttribute('href', '/people/su-shi/')
  await page.goto('/#visual=pillar&year=752&view=saved')
  const shelf = page.getByRole('region', { name: '阅读备份' })
  await shelf.locator('input').setInputFiles({
    name: 'archive.json',
    mimeType: 'application/json',
    buffer: Buffer.from(
      JSON.stringify({
        format: 'time-atlas-reading',
        version: 1,
        bookmarks: [],
        progress: {
          topics: {},
          recent: [{ key: 'topic:gone', title: '失效指南', hash: '#tour=gone&step=-1' }],
        },
      }),
    ),
  })
  await expect(shelf.getByRole('status')).toContainText('已合并')
  await expect(page.locator('.saved-panel')).toContainText('苏轼')
  await expect(page.locator('.saved-panel')).not.toContainText('失效指南')
  await expect(page.locator('.pillar-stage')).toHaveAttribute('data-year', '752')
  expect(errors).toEqual([])
})

test('a second tab keeps new bookmarks and sees removals without refreshing', async ({
  page,
  context,
}) => {
  await page.goto('/topics/chinese-statecraft/')
  const topic = page.getByRole('button', { name: '收藏专题', exact: true })
  await expect(topic).toBeVisible()
  const other = await context.newPage()
  await other.goto('/people/su-shi/')
  await other.getByRole('button', { name: '收藏', exact: true }).click()
  await topic.click()
  const saved = () =>
    page.evaluate(() => JSON.parse(localStorage.getItem('time-atlas:v1')!).bookmarks)
  await expect.poll(saved).toEqual(['person:sushi', 'topic:qin-unification'])
  await other.goto('/topics/chinese-statecraft/')
  await other.getByRole('button', { name: '取消收藏专题', exact: true }).click()
  await expect(topic).toBeVisible()
  await expect.poll(saved).toEqual(['person:sushi'])
  await other.close()
})
