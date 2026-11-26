import { expect, test } from '@playwright/test'
import { openAt } from './helpers'

test('settles pending and cash payments, then shows a receipt', async ({ page }) => {
  await openAt(page, '/admin/billing')
  await expect(page.getByTestId('billing-outstanding')).toContainText('RM 1,815.00')
  await page.getByRole('tab', { name: 'Pending' }).click()
  await page.getByRole('button', { name: 'Mark paid: Mia, Monthly fee' }).click()
  await expect(page.getByText('No invoices here.')).toBeVisible()
  await page.getByRole('tab', { name: 'All' }).click()
  await page.getByLabel('Search by child').fill('Sofia')
  await page.getByRole('button', { name: 'Record cash: Sofia, Monthly fee' }).click()
  await page.getByRole('link', { name: 'Receipt: Sofia, Monthly fee' }).click()
  const receipt = page.getByRole('article', { name: 'Receipt' })
  for (const text of ['Sample receipt', 'RM 450.00', 'Cash', 'DEMO-']) await expect(receipt).toContainText(text)
})

test('has no receipt for an unpaid invoice', async ({ page }) => {
  await openAt(page, '/admin/receipts/inv-fee-c02')
  await expect(page.getByRole('heading', { name: 'No receipt yet' })).toBeVisible()
})

test("a parent sees only their own children's receipts", async ({ page }) => {
  await openAt(page, '/parent/receipts/inv-fee-c01')
  await expect(page.getByRole('article', { name: 'Receipt' })).toContainText('Aiman')
  await openAt(page, '/parent/receipts/inv-fee-c07')
  await expect(page.getByRole('heading', { name: 'Receipt not found' })).toBeVisible()
  await expect(page.getByText('Danish')).toHaveCount(0)
})
