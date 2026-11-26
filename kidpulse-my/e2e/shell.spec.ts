import { expect, test } from '@playwright/test'
import { openAt } from './helpers'

test('demo login reaches every interface', async ({ page }) => {
  for (const [link, heading] of [['Demo as Teacher', 'My Classroom'], ['Demo as Centre Admin', 'Admin Portal'],
    ['Demo as Parent', 'Parent Portal'], ['Open Attendance Kiosk', 'Attendance Kiosk']]) {
    await openAt(page, '/')
    await page.getByRole('link', { name: link }).click()
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible()
  }
})

test('switches role in one click', async ({ page }) => {
  await openAt(page, '/teacher')
  await page.getByRole('navigation', { name: 'Switch role' }).getByRole('link', { name: 'Parent' }).click()
  await expect(page).toHaveURL(/\/parent$/)
})

test('keeps the simulated time until reset', async ({ page }) => {
  await openAt(page, '/teacher')
  const time = page.getByRole('combobox', { name: 'Simulated time' })
  await time.click()
  await page.getByRole('option', { name: '18:40' }).click()
  await page.reload()
  await expect(time).toContainText('18:40')
  await page.getByRole('button', { name: 'Reset demo data' }).click()
  await page.getByRole('button', { name: 'Reset', exact: true }).click()
  await expect(time).toContainText('Real time')
})
