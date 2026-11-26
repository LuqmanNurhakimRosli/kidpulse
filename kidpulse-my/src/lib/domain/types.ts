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

export type InvoiceCategory = 'monthly_fee' | 'registration' | 'overtime'
export type InvoiceStatus = 'unpaid' | 'pending' | 'paid' | 'failed'
export type PaymentMethod = 'fpx' | 'duitnow' | 'cash'

export interface InvoiceLine {
  date: string
  description: string
  amountSen: number
}

export interface Invoice {
  id: string
  childId: string
  category: InvoiceCategory
  month: string
  issuedOn: string
  lines: InvoiceLine[]
  status: InvoiceStatus
  method: PaymentMethod | null
  paidAt: string | null
}

export type CarePackage = 'full_day' | 'half_day' | 'transit'
export type RegistrationStatus = 'pending' | 'approved' | 'rejected' | 'correction_requested'

/** The details read from a birth record, which the parent can correct. */
export interface RegistrationDetails {
  childName: string
  mykid: string
  dateOfBirth: string
  guardianName: string
}

export interface Registration {
  id: string
  submittedAt: string
  status: RegistrationStatus
  documentId: string
  details: RegistrationDetails
  guardianPhone: string
  classroomId: string
  carePackage: CarePackage
  allergies: string
  fromDemoParent: boolean
  reviewNote: string
  reviewedAt: string | null
  childId: string | null
}

export type AchievementCategory = 'academic' | 'character' | 'creativity' | 'sports' | 'attendance'

export interface Achievement {
  id: string
  childId: string
  title: string
  category: AchievementCategory
  remarks: string
  awardedAt: string
  awardedBy: string
}

export interface Announcement {
  id: string
  postedAt: string
  title: string
  message: string
}

export interface AppState {
  version: 2
  centre: Centre
  classrooms: Classroom[]
  children: Child[]
  attendance: AttendanceRecord[]
  incidents: Incident[]
  invoices: Invoice[]
  registrations: Registration[]
  achievements: Achievement[]
  announcements: Announcement[]
  parentChildIds: string[]
  activeChildId: string
  notificationsReadAt: string | null
  seededDates: string[]
  activeClassroomId: string
  clockOverride: string | null
}
