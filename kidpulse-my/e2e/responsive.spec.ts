import { expect, test } from '@playwright/test'
import { openAt } from './helpers'

const paths = [
  '/', '/kiosk',
  '/teacher', '/teacher/children', '/teacher/children/c02', '/teacher/attendance', '/teacher/achievements', '/teacher/incidents',
  '/admin', '/admin/children', '/admin/registrations', '/admin/registrations/reg-sample-1', '/admin/attendance',
  '/admin/billing', '/admin/achievements', '/admin/settings', '/admin/receipts/inv-fee-c01', '/admin/certificates/ach-sample-1',
  '/parent', '/parent/attendance', '/parent/payments', '/parent/achievements', '/parent/profile', '/parent/register',
  '/parent/notifications', '/parent/receipts/inv-fee-c01', '/parent/certificates/ach-sample-1',
]

for (const width of [390, 768, 1280])
  for (const path of paths)
    test(`${path} at ${width}px`, async ({ page }) => {
      const problems: string[] = []
      page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') problems.push(m.text()) })
      page.on('pageerror', (e) => problems.push(e.message))
      // The prototype must work offline: nothing may be requested from another host.
      page.on('request', (r) => { if (!/^(http:\/\/localhost:3100|data:|blob:)/.test(r.url())) problems.push(r.url()) })
      await page.setViewportSize({ width, height: 900 })
      await openAt(page, path)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await expect(page.getByRole('status', { name: 'Loading' })).toHaveCount(0)
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true)
      const name = path === '/' ? 'home' : path.slice(1).replaceAll('/', '_')
      await page.screenshot({ path: `../docs/screenshots/${name}-${width}.png`, fullPage: true })
      expect(problems).toEqual([])
    })

test('check-in works by keyboard', async ({ page }) => {
  await openAt(page, '/teacher')
  await page.getByRole('button', { name: 'Check in Sofia' }).press('Enter')
  await page.getByRole('button', { name: 'Confirm check-in' }).press('Enter')
  await expect(page.getByTestId('child-card-c02')).toContainText('Checked in')
})
