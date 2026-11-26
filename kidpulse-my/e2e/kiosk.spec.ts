import { expect, test } from '@playwright/test'
import { openAt } from './helpers'

test('checks in by selecting a child, then returns home', async ({ page }) => {
  await openAt(page, '/kiosk')
  await expect(page.getByText('9:00 AM')).toBeVisible()
  await expect(page.getByText('Taska Pelangi Ceria')).toBeVisible()
  const start = page.getByRole('button', { name: 'Check In', exact: true })
  expect((await start.boundingBox())!.height).toBeGreaterThanOrEqual(64)
  await start.click()
  await expect(page.getByRole('button', { name: /^Aiman/ })).toBeDisabled()
  await page.getByRole('button', { name: /^Sofia/ }).click()
  await page.getByRole('button', { name: 'Confirm check-in' }).click()
  await expect(page.getByRole('heading', { name: 'Sofia is checked in' })).toBeVisible()
  await expect(start).toBeVisible({ timeout: 10_000 })
})

test('shows overtime on a late QR check-out', async ({ page }) => {
  await openAt(page, '/kiosk', '2026-11-26T18:40:00+08:00')
  await page.getByRole('button', { name: 'Check Out', exact: true }).click()
  await page.getByRole('button', { name: 'Scan QR code' }).click()
  await page.getByRole('button', { name: "Scan Aiman's badge" }).click()
  await page.getByRole('button', { name: 'Confirm check-out' }).click()
  await expect(page.getByText('2 × RM 5.00 = RM 10.00')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Undo' })).toHaveCount(0)
})

test('returns home when idle and hides private details', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-11-26T09:00:00+08:00') })
  await page.goto('/kiosk')
  await page.getByRole('button', { name: 'Check In', exact: true }).click()
  await expect(page.getByText('Peanuts')).toHaveCount(0)
  await expect(page.getByText(/012-000/)).toHaveCount(0)
  await page.clock.runFor(31_000)
  await expect(page.getByRole('button', { name: 'Check In', exact: true })).toBeVisible()
})
