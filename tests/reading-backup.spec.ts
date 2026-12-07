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
