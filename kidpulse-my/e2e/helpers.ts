import type { Page } from '@playwright/test'

/** Opens `path` with the browser clock fixed (Malaysia time). */
export async function openAt(page: Page, path: string, time = '2026-11-26T09:00:00+08:00') {
  await page.clock.setFixedTime(new Date(time))
  await page.goto(path)
}
