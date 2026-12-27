import assert from 'node:assert/strict'

const path = '/#year=1090&person=sushi&journey=sushi&point=sushi-sudi'
const historical = '/#year=230'
const expedition = '/topics/marching-army/explore/#scene=3'
const series = '/topics/series/civilization/'
const grain = '/topics/guanzhong/?grain=changan.relay.no-cart-sanmen#topic-activity'

// A working WebGL context can still display black under the SVG route. Check
// the actual frame for terrain detail, leaving out the toolbar and day controls.
async function checkTerrain(page, map) {
  const clip = {
    x: Math.floor(map.x + map.width * 0.2),
    y: Math.floor(map.y + map.height * 0.3),
    width: Math.floor(map.width * 0.6),
    height: Math.floor(map.height * 0.36),
  }
  // Crop after capture. Chromium 102 can repaint a clipped screenshot
  // correctly while the full viewport is still black.
  const frame = await page.screenshot({ scale: 'css' })
  const detail = await page.evaluate(
    async ({ data, clip: { x, y, width, height } }) => {
      const image = new Image()
      image.src = 'data:image/png;base64,' + data
      await image.decode()
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')
      ctx.drawImage(image, -x, -y)
      const pixels = ctx.getImageData(0, 0, width, height).data
      // Compare green levels three pixels apart. On a flat background
      // only the route and labels contribute changes.
      let changes = 0
      for (let row = 0; row < height; row++)
        for (let col = 3; col < width; col++) {
          const i = (row * width + col) * 4 + 1
          if (Math.abs(pixels[i] - pixels[i - 12]) > 3) changes++
        }
      return changes / ((width - 3) * height)
    },
    { data: frame.toString('base64'), clip },
  )
  assert(detail > 0.35, 'Terrain texture missing. Detail fraction ' + detail.toFixed(3))
}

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
  {
    path: historical,
    live: 'https://history.zhaoguhong.com' + historical,
    async check({ page, visible }) {
      // A basemap can finish even when the request for that year's territories failed.
      const map = await visible(
        '.map-canvas[data-rendered="true"][data-map-year="230"][data-territory-coverage="historical"]',
      )
      assert(map.height > 180, 'Historical map collapsed')
    },
  },
  {
    path: expedition,
    live: 'https://history.zhaoguhong.com' + expedition,
    async check({ page, visible, tap }) {
      const map = await visible('.march-map:not([data-render="loading"])')
      assert(map.height > 180, 'Expedition map collapsed')
      await checkTerrain(page, map)
      await visible('.story-page button[aria-label="下一幕"]')
      const day = '.march-scrub input[aria-label="行军日次"]'
      await page.waitForFunction(
        (selector) => document.querySelector(selector)?.value === '14',
        day,
      )
      await tap('.march-scrub button[aria-label="前一天"]')
      await page.waitForFunction(
        (selector) => document.querySelector(selector)?.value === '13',
        day,
      )
    },
  },
  {
    path: series,
    live: 'https://history.zhaoguhong.com' + series,
    async check({ page, visible }) {
      await page.waitForFunction(
        () =>
          document
            .querySelector('.topic-pair-guide h2')
            ?.textContent.includes('中国文明的底层逻辑') &&
          document.querySelectorAll('.topic-directory-item .story-action').length >= 2,
      )
      await visible('.topic-pair-guide button[aria-label="分享系列"]')
    },
  },
  {
    path: grain,
    live: 'https://history.zhaoguhong.com' + grain,
    async check({ page, visible, tap }) {
      await page.waitForFunction(
        () =>
          document.querySelector('.guanzhong-result strong')?.textContent === '米在集津仓等车' &&
          document.querySelector('.guanzhong-map-ready'),
      )
      const map = await visible('.guanzhong-map-ready')
      assert(map.width > 220 && map.height > 100, 'Grain route map collapsed')
      await tap('.guanzhong-plans [aria-label="目的地"] button:first-child')
      await page.waitForFunction(
        () => document.querySelector('.guanzhong-result strong')?.textContent === '米到洛阳',
      )
    },
  },
]
