import { expect, test, type Page } from '@playwright/test'
import { openAt } from './helpers'

const stat = (page: Page, s: string) => page.getByTestId(`stat-${s}`)
const card = (page: Page, id: string) => page.getByTestId(`child-card-${id}`)
async function checkInSofia(page: Page) {
  await page.getByRole('button', { name: 'Check in Sofia' }).click()
  await page.getByRole('button', { name: 'Confirm check-in' }).click()
}

test('shows the classroom at a glance', async ({ page }) => {
  await openAt(page, '/teacher')
  for (const [s, n] of [['checked_in', '7'], ['scheduled', '3'], ['checked_out', '1'], ['absent', '1']])
    await expect(stat(page, s)).toContainText(n)
})

test('checks a child in, persists and undoes', async ({ page }) => {
  await openAt(page, '/teacher')
  await checkInSofia(page)
  await expect(card(page, 'c02')).toContainText('Checked in')
  await expect(stat(page, 'checked_in')).toContainText('8')
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(card(page, 'c02')).toContainText('Scheduled')
  await checkInSofia(page)
  await page.reload()
  await expect(card(page, 'c02')).toContainText('Checked in')
})

test('shows overtime before confirming a late check-out', async ({ page }) => {
  await openAt(page, '/teacher', '2026-11-26T18:40:00+08:00')
  await page.getByRole('button', { name: 'Check out Aiman' }).click()
  await expect(page.getByRole('dialog')).toContainText('2 × RM 5.00 = RM 10.00')
  await page.getByRole('button', { name: 'Confirm check-out' }).click()
  await expect(card(page, 'c01')).toContainText('Checked out')
})

test('marks absent and filters', async ({ page }) => {
  await openAt(page, '/teacher')
  await page.getByRole('button', { name: 'Mark Arjun absent' }).click()
  await page.getByRole('tab', { name: 'Absent' }).click()
  await expect(page.getByTestId(/^child-card-/)).toHaveCount(2)
})

test('remembers the classroom and explains an empty filter', async ({ page }) => {
  await openAt(page, '/teacher')
  await page.getByRole('combobox', { name: 'Classroom' }).click()
  await page.getByRole('option', { name: 'Sunflowers' }).click()
  await page.reload()
  await expect(stat(page, 'checked_in')).toContainText('5')
  await page.getByRole('tab', { name: 'Checked out' }).click()
  await expect(page.getByText('No children are checked out.')).toBeVisible()
})

test('updates a second tab without reload', async ({ page, context }) => {
  await openAt(page, '/teacher')
  const other = await context.newPage()
  await openAt(other, '/teacher')
  await checkInSofia(page)
  await expect(card(other, 'c02')).toContainText('Checked in')
})
