import { expect, test } from '@playwright/test'
import { openAt } from './helpers'

test('scan leads to confirmation and check-in', async ({ page }) => {
  await openAt(page, '/teacher')
  await page.getByRole('button', { name: 'Scan check-in' }).click()
  await expect(page.getByText('Simulated scanner. No camera is used.')).toBeVisible()
  await page.getByRole('button', { name: "Scan Sofia's badge" }).click()
  await page.getByRole('button', { name: 'Confirm check-in' }).click()
  await expect(page.getByTestId('child-card-c02')).toContainText('Checked in')
})

test('rejects duplicate and unknown badges', async ({ page }) => {
  await openAt(page, '/teacher')
  await page.getByRole('button', { name: 'Scan check-in' }).click()
  // scoped to the dialog: Next.js adds its own role="alert" route announcer
  const alert = page.getByRole('dialog').getByRole('alert')
  await page.getByRole('button', { name: "Scan Aiman's badge" }).click()
  await expect(alert).toHaveText('Aiman is already checked in.')
  await page.getByRole('button', { name: 'Scan unknown badge' }).click()
  await expect(alert).toHaveText('This badge does not match a child.')
})
