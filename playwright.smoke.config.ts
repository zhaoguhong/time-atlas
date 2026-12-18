import { defineConfig } from '@playwright/test'
import base from './playwright.config'

const port = Number(process.env.PLAYWRIGHT_PORT || 4175)
const baseURL = `http://127.0.0.1:${port}`

// Passing two configs to defineConfig concatenates their web servers. A smoke
// test should serve only the production build, never launch the dev server.
export default defineConfig({
  ...base,
  testMatch: 'smoke.spec.ts',
  timeout: 60000,
  expect: { timeout: 45000 },
  use: { ...base.use, baseURL },
  webServer: {
    command: `npm run preview -- --port ${port} --strictPort`,
    url: baseURL,
    reuseExistingServer: false,
  },
})
