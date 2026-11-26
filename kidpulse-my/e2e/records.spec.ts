import { expect, test } from '@playwright/test'
import { openAt } from './helpers'

test('finds a child and shows care details', async ({ page }) => {
  await openAt(page, '/teacher/children')
  await page.getByLabel('Search children').fill('zzz')
  await expect(page.getByText('No children match "zzz".')).toBeVisible()
  await page.getByLabel('Search children').fill('Sof')
  await page.getByRole('link', { name: /Sofia/ }).click()
  await expect(page.getByText('Peanuts')).toBeVisible()
  await expect(page.getByText('Emergency contact')).toBeVisible()
})

test('handles an unknown child', async ({ page }) => {
  await openAt(page, '/teacher/children/nope')
  await expect(page.getByText('Child not found')).toBeVisible()
})

test('flags a missed check-out and an empty date', async ({ page }) => {
  await openAt(page, '/teacher/attendance')
  await expect(page.getByRole('table')).toBeVisible()
  await openAt(page, '/teacher/attendance', '2026-11-27T09:00:00+08:00')
  await page.getByLabel('Date').fill('2026-11-26')
  await expect(page.getByText('No check-out').first()).toBeVisible()
  await page.getByLabel('Date').fill('2026-01-01')
  await expect(page.getByText('No attendance recorded for this date.')).toBeVisible()
})
