import { expect, test } from '@playwright/test'
import { openAt } from './helpers'

test('fails, retries and succeeds on an itemised late fee', async ({ page }) => {
  await openAt(page, '/parent/payments')
  const late = page.getByRole('article', { name: 'Late pick-up' })
  await expect(late).toContainText('40 min after closing')
  await late.getByRole('button', { name: 'Pay RM 10.00' }).click()
  await expect(page.getByRole('dialog')).toContainText('Simulated payment. No money moves.')
  await page.getByLabel('DuitNow QR').check()
  await page.getByLabel('Fails').check()
  await page.getByRole('button', { name: 'Pay now' }).click()
  await expect(late).toContainText('Payment failed')
  await late.getByRole('button', { name: 'Retry RM 10.00' }).click()
  await page.getByLabel('DuitNow QR').check()
  await page.getByRole('button', { name: 'Pay now' }).click()
  await expect(late.getByText('Paid', { exact: true })).toBeVisible()
  await late.getByRole('link', { name: 'View receipt' }).click()
  await expect(page.getByRole('article', { name: 'Receipt' })).toContainText('DuitNow QR')
})

test('does not offer to pay a pending invoice again', async ({ page }) => {
  await openAt(page, '/parent/payments')
  const fee = page.getByRole('article', { name: 'Monthly fee' })
  await fee.getByRole('button', { name: 'Pay RM 450.00' }).click()
  await page.getByLabel('Stays pending').check()
  await page.getByRole('button', { name: 'Pay now' }).click()
  await expect(fee.getByText('Pending', { exact: true })).toBeVisible()
  await expect(fee.getByRole('button')).toHaveCount(0)
  await openAt(page, '/admin/billing')
  await page.getByRole('tab', { name: 'Pending' }).click()
  await expect(page.getByRole('button', { name: 'Mark paid: Sofia, Monthly fee' })).toBeVisible()
})
