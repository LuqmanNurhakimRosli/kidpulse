import { expect, test } from '@playwright/test'
import { openAt } from './helpers'

test('a registration goes from sample document to an enrolled child', async ({ page }) => {
  await openAt(page, '/parent/register')
  // Documents already in the centre's queue are not offered again.
  await expect(page.getByRole('radio')).toHaveCount(1)
  await page.getByLabel('Sample A: Idris').check()
  await page.getByRole('button', { name: 'Read document' }).click()
  await expect(page.getByText('58% sure. Please check.')).toBeVisible()
  const born = page.getByLabel('Date of birth')
  await expect(born).toHaveValue('2021-09-06')
  await born.fill('2021-09-05')
  await page.getByRole('button', { name: 'Submit registration' }).click()
  await expect(page.getByText('Consent is needed to register a child')).toBeVisible()
  await page.getByRole('checkbox').check()
  await page.getByRole('button', { name: 'Submit registration' }).click()
  await expect(page).toHaveURL(/\/parent\/profile$/)
  const list = page.getByRole('region', { name: 'Registrations' })
  await expect(list).toContainText('Idris Hakimi')
  await expect(list).toContainText('Waiting for review')

  await openAt(page, '/admin/registrations')
  await page.getByRole('link', { name: /Idris Hakimi/ }).click()
  await page.getByLabel('Note to the parent').fill('Please add any allergies.')
  await page.getByRole('button', { name: 'Request correction' }).click()
  await expect(page.getByText('Correction requested', { exact: true })).toBeVisible()

  await openAt(page, '/parent/profile')
  await expect(list).toContainText('Please add any allergies.')
  await page.getByRole('link', { name: 'Correct and resubmit' }).click()
  await page.getByLabel('Allergies').fill('Dairy')
  await page.getByRole('checkbox').check()
  await page.getByRole('button', { name: 'Submit registration' }).click()
  await expect(list).toContainText('Waiting for review')

  await openAt(page, '/admin/registrations')
  await page.getByRole('link', { name: /Idris Hakimi/ }).click()
  await page.getByRole('button', { name: 'Approve' }).click()
  await expect(page.getByText('Approved', { exact: true })).toBeVisible()
  await openAt(page, '/parent')
  await expect(page.getByRole('group', { name: 'Your children' }).getByRole('button', { name: 'Idris Hakimi' })).toBeVisible()
})

test('shows care details and achievements to the parent', async ({ page }) => {
  await openAt(page, '/parent/profile')
  await expect(page.getByText('Peanuts')).toBeVisible()
  await openAt(page, '/parent/achievements')
  await page.getByRole('link', { name: 'Certificate: Counted to twenty, Sofia' }).click()
  await expect(page.getByRole('article', { name: 'Certificate' })).toContainText('Sofia')
})

test('refuses to edit a registration that was not sent back', async ({ page }) => {
  await openAt(page, '/parent/register/reg-sample-1')
  await expect(page.getByRole('heading', { name: 'Nothing to correct' })).toBeVisible()
  await expect(page.getByText('Nadia')).toHaveCount(0)
})
