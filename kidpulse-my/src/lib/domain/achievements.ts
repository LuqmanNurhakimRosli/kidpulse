import { newId } from './ids'
import type { Achievement, AchievementCategory, AppState } from './types'

export const ACHIEVEMENT_CATEGORIES: { value: AchievementCategory; label: string }[] = [
  { value: 'academic', label: 'Academic' },
  { value: 'character', label: 'Character' },
  { value: 'creativity', label: 'Creativity' },
  { value: 'sports', label: 'Sports' },
  { value: 'attendance', label: 'Attendance' },
]

export type AchievementInput = Pick<Achievement, 'childId' | 'title' | 'category' | 'remarks' | 'awardedBy'>

export type AchievementResult =
  | { ok: true; state: AppState; achievement: Achievement }
  | { ok: false; errors: Partial<Record<keyof AchievementInput, string>> }

export function createAchievement(state: AppState, input: AchievementInput, at: Date): AchievementResult {
  const title = input.title.trim()
  const remarks = input.remarks.trim()
  const errors: Partial<Record<keyof AchievementInput, string>> = {}
  if (!state.children.some((c) => c.id === input.childId)) errors.childId = 'Choose a child'
  if (!title) errors.title = 'Give the achievement a title'
  else if (title.length > 80) errors.title = 'Keep the title under 80 characters'
  if (remarks.length > 300) errors.remarks = 'Keep the remarks under 300 characters'
  if (Object.keys(errors).length) return { ok: false, errors }
  const achievement: Achievement = { ...input, title, remarks, id: newId('ach', at), awardedAt: at.toISOString() }
  return { ok: true, state: { ...state, achievements: [achievement, ...state.achievements] }, achievement }
}
