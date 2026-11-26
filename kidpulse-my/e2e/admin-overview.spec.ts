import { expect, test } from '@playwright/test'
import { openAt } from './helpers'

test('summarises the centre and follows a teacher check-in', async ({ page, context }) => {
  await openAt(page, '/admin')
  const expected = [['present', '12'], ['not_checked_in', '5'], ['registrations', '2'], ['outstanding', 'RM 1,815.00'], ['overtime', '2']]
  for (const [id, value] of expected) await expect(page.getByTestId(`stat-${id}`)).toContainText(value)
  await expect(page.getByRole('region', { name: 'Recent activity' })).toContainText('checked in')

  const teacher = await context.newPage()
  await openAt(teacher, '/teacher')
  await teacher.getByRole('button', { name: 'Check in Sofia' }).click()
  await teacher.getByRole('button', { name: 'Confirm check-in' }).click()
  await expect(page.getByTestId('stat-present')).toContainText('13')
  await expect(page.getByRole('region', { name: 'Recent activity' })).toContainText('Sofia checked in at 9:00 AM.')
})

test('links to every admin screen', async ({ page }) => {
  await openAt(page, '/admin')
  const nav = page.getByRole('navigation', { name: 'Portal' })
  for (const name of ['Overview', 'Children', 'Registrations', 'Attendance', 'Billing', 'Achievements', 'Settings'])
    await expect(nav.getByRole('link', { name })).toBeVisible()
})
