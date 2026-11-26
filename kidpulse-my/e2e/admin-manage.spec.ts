import { expect, test } from '@playwright/test'
import { openAt } from './helpers'

test('finds a child and edits their care details', async ({ page }) => {
  await openAt(page, '/admin/children')
  await expect(page.getByRole('row')).toHaveCount(21) // header + 20 children
  await page.getByLabel('Search children').fill('Sof')
  await expect(page.getByRole('row')).toHaveCount(2)
  await page.getByRole('button', { name: 'Edit Sofia' }).click()
  await page.getByLabel('Emergency phone').fill('')
  await page.getByRole('button', { name: 'Save changes' }).click()
  await expect(page.getByText('Enter a phone number')).toBeVisible()
  await page.getByLabel('Emergency phone').fill('012-000 0099')
  await page.getByLabel('Allergies').fill('Peanuts, Soy')
  await page.getByRole('button', { name: 'Save changes' }).click()
  await page.reload()
  await page.getByLabel('Search children').fill('Sof')
  await expect(page.getByRole('row', { name: /Sofia/ })).toContainText('Peanuts, Soy')
})

test('monitors attendance for every classroom or one', async ({ page }) => {
  await openAt(page, '/admin/attendance')
  await expect(page.getByRole('row')).toHaveCount(21)
  await expect(page.getByTestId('count-checked_in')).toContainText('12')
  await page.getByRole('combobox', { name: 'Classroom' }).click()
  await page.getByRole('option', { name: 'Sunflowers' }).click()
  await expect(page.getByRole('row')).toHaveCount(9)
})

test('changes the late fee for later pick-ups', async ({ page }) => {
  await openAt(page, '/admin/settings', '2026-11-26T18:40:00+08:00')
  await page.getByLabel('Grace period (minutes)').fill('-1')
  await page.getByRole('button', { name: 'Save settings' }).click()
  await expect(page.getByText('Enter whole minutes from 0 to 120')).toBeVisible()
  await page.getByLabel('Grace period (minutes)').fill('15')
  await page.getByLabel('Fee per block (RM)').fill('8')
  await page.getByRole('button', { name: 'Save settings' }).click()
  await openAt(page, '/teacher', '2026-11-26T18:40:00+08:00')
  await page.getByRole('button', { name: 'Check out Aiman' }).click()
  await expect(page.getByRole('dialog')).toContainText('2 × RM 8.00 = RM 16.00')
})
