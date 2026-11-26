import { expect, test } from '@playwright/test'
import { openAt } from './helpers'

test('validates, saves and shows an incident', async ({ page }) => {
  await openAt(page, '/teacher/incidents')
  await page.getByRole('button', { name: 'Save report' }).click()
  await expect(page.getByText('Choose a child')).toBeVisible()
  await page.getByRole('combobox', { name: 'Child' }).click()
  await page.getByRole('option', { name: 'Sofia' }).click()
  await page.getByLabel('What happened').fill('Grazed knee')
  await page.getByLabel('Action taken').fill('Cleaned and covered')
  await page.getByRole('button', { name: 'Save report' }).click()
  await expect(page.getByLabel('What happened')).toHaveValue('')
  await page.reload()
  await expect(page.getByText('Grazed knee')).toBeVisible()
  await openAt(page, '/teacher/children/c02')
  await expect(page.getByText('Grazed knee')).toBeVisible()
})
