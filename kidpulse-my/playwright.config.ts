import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  workers: 4,
  reporter: [['list']],
  use: { baseURL: 'http://localhost:3100', timezoneId: 'Asia/Kuala_Lumpur', locale: 'en-MY' },
  webServer: { command: 'npm run build && npm run start', url: 'http://localhost:3100', reuseExistingServer: false, timeout: 180_000 },
})
