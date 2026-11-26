import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

// Tests run in Malaysia time so local-date bugs show up on any machine.
process.env.TZ = 'Asia/Kuala_Lumpur'

export default defineConfig({
  test: { include: ['src/**/*.test.ts'] },
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
})
