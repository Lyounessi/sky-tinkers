import { defineConfig } from '@playwright/test'

const sizes = [[360,800], [390,844], [768,1024], [1366,768], [1920,1080]]
const browsers = ['chromium','webkit'] as const

export default defineConfig({
  testDir: '../e2e',
  workers: 2,
  use: { baseURL: 'http://127.0.0.1:5197' },
  webServer: {
    command: 'node node_modules/vite/bin/vite.js --host 127.0.0.1 --port 5197 --strictPort',
    url: 'http://127.0.0.1:5197'
  },
  projects: browsers.flatMap(browserName => sizes.map(([width,height]) => ({
    name: `${browserName}-${width}x${height}`,
    use: {
      browserName, viewport: {width,height},
      hasTouch: width <= 768, isMobile: width <= 768,
      deviceScaleFactor: width <= 390 ? 3 : 1
    }
  })))
})
