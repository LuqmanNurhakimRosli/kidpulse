import { expect, test } from '@playwright/test'
import { openAt } from './helpers'

test('the five-step demonstration works from start to finish', async ({ page }) => {
  // 1. Admin sees who is present.
  await openAt(page, '/admin')
  await expect(page.getByTestId('stat-present')).toContainText('12')
  const portal = (name: string) => page.getByRole('navigation', { name: 'Switch role' }).getByRole('link', { name }).click()

  // 2. Teacher checks Sofia in.
  await portal('Teacher')
  await page.getByRole('button', { name: 'Check in Sofia' }).click()
  await page.getByRole('button', { name: 'Confirm check-in' }).click()

  // 3. Admin sees the change.
  await portal('Admin')
  await expect(page.getByTestId('stat-present')).toContainText('13')

  // 4. Parent is told.
  await portal('Parent')
  await expect(page.getByRole('heading', { name: 'Sofia is at the centre' })).toBeVisible()
  await expect(page.getByRole('region', { name: 'Latest updates' })).toContainText('Sofia checked in at 9:00 AM.')

  // 5. Late pick-up, shown calculation, simulated payment.
  await page.getByRole('combobox', { name: 'Simulated time' }).click()
  await page.getByRole('option', { name: '18:40' }).click()
  await expect(page.getByText('Late fee so far RM 10.00')).toBeVisible()
  await portal('Kiosk')
  await page.getByRole('button', { name: 'Check Out', exact: true }).click()
  await page.getByRole('button', { name: /^Sofia/ }).click()
  await page.getByRole('button', { name: 'Confirm check-out' }).click()
  await expect(page.getByText('2 × RM 5.00 = RM 10.00')).toBeVisible()
  await page.getByRole('link', { name: 'Exit kiosk' }).click()
  await page.getByRole('link', { name: 'Demo as Parent' }).click()
  await page.getByRole('navigation', { name: 'Portal' }).getByRole('link', { name: 'Payments' }).click()
  const late = page.getByRole('article', { name: 'Late pick-up' })
  await expect(late).toContainText('RM 20.00')
  await late.getByRole('button', { name: 'Pay RM 20.00' }).click()
  await page.getByRole('button', { name: 'Pay now' }).click()
  await expect(late.getByText('Paid', { exact: true })).toBeVisible()
})
