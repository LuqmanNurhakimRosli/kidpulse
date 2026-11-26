import type { AppState, Child } from './types'

const child = (id: string, name: string): Child => ({
  id, name, classroomId: 'bluebirds', allergies: [], careNotes: '', guardianName: 'Guardian', guardianPhone: '012-000 0000',
})

export function makeState(overrides: Partial<AppState> = {}): AppState {
  return {
    version: 1,
    centre: { name: 'Test Centre', closingTime: '18:00', graceMinutes: 15, blockMinutes: 15, ratePerBlockSen: 500 },
    classrooms: [{ id: 'bluebirds', name: 'Bluebirds' }],
    children: [child('c01', 'Aiman'), child('c02', 'Sofia')],
    attendance: [],
    incidents: [],
    seededDates: [],
    activeClassroomId: 'bluebirds',
    clockOverride: null,
    ...overrides,
  }
}
