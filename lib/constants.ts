export const DEPARTMENTS = [
  'Computer Science',
  'Information Technology',
  'Electronics & Communication',
  'Electrical Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
]

export const APPLICATION_STATUSES = [
  'applied',
  'under-review',
  'shortlisted',
  'aptitude-test',
  'technical-interview',
  'hr-interview',
  'selected',
  'rejected',
  'on-hold',
  'withdrawn',
] as const

export const DRIVE_STATUSES = [
  'draft',
  'open',
  'applications-closed',
  'in-progress',
  'completed',
  'cancelled',
] as const

export const INTERVIEW_ROUNDS = ['aptitude', 'technical', 'coding', 'group-discussion', 'hr', 'final'] as const

export const DOCUMENT_TYPES = ['resume', 'certificate', 'academic', 'offer-letter', 'other'] as const

export const ANNOUNCEMENT_TYPES = [
  'drive-announcement',
  'deadline-reminder',
  'result-announcement',
  'general',
] as const

export function labelize(value: string) {
  return value.replace(/-/g, ' ').replace(/_/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase())
}

export const selectOptions = (values: readonly string[]) =>
  values.map((value) => ({ value, label: labelize(value) }))
