// Render reading illustrations from the same local data and projections as the live story.
import { createServer } from 'vite'
import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'

export async function renderFigures({ directory, entry, targets, scale = 1 }) {
  const server = await createServer({
    server: { host: '127.0.0.1', port: 0, strictPort: true, hmr: false, open: false },
    configFile: false,
    cacheDir: '.cache/topic-figures-' + entry,
    optimizeDeps: {
      entries: ['scripts/' + entry + '.tsx'],
      include: [
        'react/jsx-dev-runtime',
        'react',
        'react-dom/client',
        'lucide-react',
        'react/jsx-runtime',
      ],
    },
    plugins: [
      {
        name: entry,
        configureServer(server) {
          server.middlewares.use('/draw', (_req, res) => {
            res.setHeader('Content-Type', 'text/html;charset=utf-8')
            res.end(`<!doctype html><html lang="zh"><body><div id="chart"></div>
       <script type="module" src="/scripts/${entry}.tsx"></script></body></html>`)
          })
        },
      },
    ],
  })
  await mkdir(directory, { recursive: true })
  try {
    await server.listen()
    const browser = await chromium.launch({
      args: ['--enable-webgl', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
    })
    try {
      const page = await browser.newPage({
        reducedMotion: 'reduce',
        deviceScaleFactor: scale,
      })
      page.on('pageerror', (e) => console.error(e))
      for (const [name, ready] of Object.entries(targets)) {
        // Recompose the map in the tall space, keeping whole routes and markers in view.
        await page.setViewportSize(
          name.endsWith('-portrait')
            ? { width: 360 / scale, height: 432 / scale }
            : { width: 1280 / scale, height: 720 / scale },
        )
        await page.goto(server.resolvedUrls.local[0] + 'draw?' + name)
        await page.locator(ready).waitFor({ timeout: 15000 })
        await page.evaluate(async () => {
          await document.fonts.ready
          await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
        })
        const shot = await page.screenshot()
        const webp = await page.evaluate(async (data) => {
          const img = new Image()
          img.src = 'data:image/png;base64,' + data
          await img.decode()
          const c = document.createElement('canvas')
          c.width = img.width
          c.height = img.height
          c.getContext('2d').drawImage(img, 0, 0)
          return c.toDataURL('image/webp', 0.92).split(',')[1]
        }, shot.toString('base64'))
        await writeFile(directory + '/' + name + '.webp', Buffer.from(webp, 'base64'))
        console.log('Rendered ' + name)
      }
    } finally {
      await browser.close()
    }
  } finally {
    await server.close()
  }
}
