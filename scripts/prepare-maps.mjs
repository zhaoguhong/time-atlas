import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { prepareMapWindows } from './map-windows.mjs'
import { prepareMaps } from './map-packs.mjs'

const start = performance.now()
const root = fileURLToPath(new URL('../', import.meta.url))
const result = await prepareMaps(root, {
  includeArchives: !process.argv.includes('--runtime-only'),
})
const server = await createServer({
  root,
  configFile: false,
  logLevel: 'error',
  server: { middlewareMode: true, ws: false },
  optimizeDeps: { noDiscovery: true, include: [] },
  appType: 'custom',
})
try {
  const history = await server.ssrLoadModule('/src/lib/history.ts')
  const { unpackTerritories } = await server.ssrLoadModule('/src/lib/territory-codec.ts')
  await prepareMapWindows(root, history, unpackTerritories)
} finally {
  await server.close()
}
console.log(
  `Maps ready: ${result.verified} files checked, ${result.restored} restored in ${Math.round(performance.now() - start)} ms.`,
)
