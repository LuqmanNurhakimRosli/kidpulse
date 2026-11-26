export type AttendanceStatus = 'checked_in' | 'scheduled' | 'checked_out' | 'absent'

export interface Centre {
  name: string
  closingTime: string
  graceMinutes: number
  blockMinutes: number
  ratePerBlockSen: number
}

export interface Classroom {
  id: string
  name: string
}

export interface Child {
  id: string
  name: string
  classroomId: string
  allergies: string[]
  careNotes: string
  guardianName: string
  guardianPhone: string
}

export interface AttendanceRecord {
  childId: string
  date: string
  checkInAt: string | null
  checkOutAt: string | null
  absent: boolean
  overtimeMinutes: number
  overtimeFeeSen: number
}

export type IncidentType = 'injury' | 'illness' | 'behaviour' | 'other'

export interface Incident {
  id: string
  childId: string
  occurredAt: string
  type: IncidentType
  description: string
  actionTaken: string
}

export interface AppState {
  version: 1
  centre: Centre
  classrooms: Classroom[]
  children: Child[]
  attendance: AttendanceRecord[]
  incidents: Incident[]
  seededDates: string[]
  activeClassroomId: string
  clockOverride: string | null
}
