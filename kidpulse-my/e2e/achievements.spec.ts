import { expect, test } from '@playwright/test'
import { openAt } from './helpers'

test('a teacher awards an achievement that the admin can print', async ({ page }) => {
  await openAt(page, '/teacher/achievements')
  await page.getByRole('button', { name: 'Save achievement' }).click()
  await expect(page.getByText('Choose a child')).toBeVisible()
  await page.getByRole('combobox', { name: 'Child' }).click()
  await page.getByRole('option', { name: 'Sofia' }).click()
  await page.getByLabel('Title').fill('Counted to ten')
  await page.getByRole('button', { name: 'Save achievement' }).click()
  await expect(page.getByLabel('Title')).toHaveValue('')
  await openAt(page, '/admin/achievements')
  await page.getByRole('link', { name: 'Certificate: Counted to ten, Sofia' }).click()
  const certificate = page.getByRole('article', { name: 'Certificate' })
  for (const text of ['Sofia', 'Counted to ten', 'Sample certificate', 'Taska Pelangi Ceria'])
    await expect(certificate).toContainText(text)
  await expect(page.getByRole('button', { name: 'Print or save as PDF' })).toBeVisible()
})

test("a parent cannot open another family's certificate", async ({ page }) => {
  await openAt(page, '/parent/certificates/ach-sample-4')
  await expect(page.getByRole('heading', { name: 'Certificate not found' })).toBeVisible()
  await expect(page.getByText('Aisyah')).toHaveCount(0)
})
