import assert from 'node:assert/strict'

const path = '/#year=1090&person=sushi&journey=sushi&point=sushi-sudi'
export default [
  {
    path,
    live: 'https://history.zhaoguhong.com' + path,
    async check({ page, visible, mobile, height }) {
      await page.waitForFunction(() =>
        document.querySelector('.journey-toolbar')?.textContent.includes('苏轼行迹'),
      )
      const map = await visible('.map-canvas[data-rendered="true"]')
      assert(map.height > 180, 'Journey map collapsed')
      const timeline = await visible('.timeline')
      if (mobile) {
        assert(
          Math.abs(timeline.y + timeline.height - height) <= 1,
          'Timeline detached from bottom edge',
        )
        await visible('.timeline-disclosure')
      }
    },
  },
]
