import { defineConfig } from '@playwright/test'
import base from './playwright.config'

/** Renders the device views for the report: `npm run mockups`. */
export default defineConfig({ ...base, testDir: 'visuals', workers: 1 })
