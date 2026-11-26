import { expect, test } from '@playwright/test'
import { openAt } from './helpers'

const paths = ['/', '/teacher', '/teacher/children', '/teacher/children/c02', '/teacher/attendance', '/teacher/incidents', '/kiosk']

for (const width of [390, 768, 1280])
  for (const path of paths)
    test(`${path} at ${width}px`, async ({ page }) => {
      const problems: string[] = []
      page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') problems.push(m.text()) })
      page.on('pageerror', (e) => problems.push(e.message))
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
