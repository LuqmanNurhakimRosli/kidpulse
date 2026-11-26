import { expect, test } from '@playwright/test'
import { openAt } from './helpers'

test('reviews a registration beside its document and approves it', async ({ page }) => {
  await openAt(page, '/admin/registrations')
  await page.getByRole('link', { name: /Nadia Zulaikha/ }).click()
  await expect(page.getByRole('region', { name: 'Document' })).toContainText('Sample, not a real document')
  const fields = page.getByRole('region', { name: 'Submitted details' })
  await expect(fields).toContainText('••••••-••-0002')
  await expect(fields).not.toContainText('220608-00-0002')
  await expect(page.getByRole('region', { name: 'Document' })).not.toContainText('220608-00-0002')
  await fields.getByRole('button', { name: 'Show number' }).click()
  await expect(fields).toContainText('220608-00-0002')
  await expect(fields).toContainText('Parent changed the read value')
  await page.getByRole('button', { name: 'Approve' }).click()
  await expect(page.getByText('Approved', { exact: true })).toBeVisible()
  await expect(page.getByText('Decision saved', { exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Approve' })).toHaveCount(0)
  await openAt(page, '/admin')
  await expect(page.getByTestId('stat-present')).toContainText('of 21 enrolled')
})

test('needs a reason to send a registration back', async ({ page }) => {
  await openAt(page, '/admin/registrations/reg-sample-2')
  await page.getByRole('button', { name: 'Request correction' }).click()
  await expect(page.getByRole('main').getByRole('alert')).toHaveText('Write a reason for the parent.')
  await page.getByLabel('Note to the parent').fill('Please confirm the allergy.')
  await page.getByRole('button', { name: 'Request correction' }).click()
  await expect(page.getByText('Correction requested', { exact: true })).toBeVisible()
  await openAt(page, '/admin/registrations')
  await page.getByRole('tab', { name: 'Waiting for review' }).click()
  await expect(page.getByRole('link', { name: /Ethan Chua/ })).toHaveCount(0)
})

test('handles an unknown registration', async ({ page }) => {
  await openAt(page, '/admin/registrations/nope')
  await expect(page.getByRole('heading', { name: 'Registration not found' })).toBeVisible()
})
