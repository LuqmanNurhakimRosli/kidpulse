import { expect, test, type Page } from '@playwright/test'
import { openAt } from './helpers'

const pick = (page: Page, name: string) => page.getByRole('group', { name: 'Your children' }).getByRole('button', { name }).click()

test('shows where the child is and follows the teacher', async ({ page, context }) => {
  await openAt(page, '/parent')
  await expect(page.getByRole('heading', { name: 'Sofia has not arrived yet' })).toBeVisible()
  const teacher = await context.newPage()
  await openAt(teacher, '/teacher')
  await teacher.getByRole('button', { name: 'Check in Sofia' }).click()
  await teacher.getByRole('button', { name: 'Confirm check-in' }).click()
  await expect(page.getByRole('heading', { name: 'Sofia is at the centre' })).toBeVisible()
  await pick(page, 'Aiman')
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Aiman is at the centre' })).toBeVisible()
})

test('warns around closing time', async ({ page }) => {
  await openAt(page, '/parent', '2026-11-26T17:55:00+08:00')
  await pick(page, 'Aiman')
  await expect(page.getByText('The centre closes at 6:00 PM')).toBeVisible()
  await openAt(page, '/parent', '2026-11-26T18:40:00+08:00')
  await expect(page.getByText('Late fee so far RM 10.00')).toBeVisible()
})

test('lists actions and clears unread notifications', async ({ page }) => {
  await openAt(page, '/parent')
  await expect(page.getByRole('region', { name: 'Needs your action' })).toContainText('Monthly fee')
  await page.getByRole('link', { name: /Notifications, \d+ unread/ }).click()
  await expect(page.getByText('New', { exact: true }).first()).toBeVisible()
  await page.getByRole('navigation', { name: 'Portal' }).getByRole('link', { name: 'Home' }).click()
  await expect(page.getByRole('link', { name: 'Notifications', exact: true })).toBeVisible()
})

test('shows attendance history with the late fee', async ({ page }) => {
  await openAt(page, '/parent/attendance')
  await expect(page.getByRole('table')).toContainText('RM 10.00')
  await expect(page.getByRole('row')).toHaveCount(4)
})
