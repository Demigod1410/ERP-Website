import type { PlacementDrive, Student } from '@/types'

/** Tiny class-name joiner. */
export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ')
}

/**
 * Deterministic demo password hash.
 * This is deliberately simple: the project stores demo data in JSON and does
 * not ship a production password hashing dependency. Replace with bcrypt/argon2
 * before using this outside a classroom demo.
 */
export function hashPassword(password: string): string {
  let h1 = 0xdeadbeef
  let h2 = 0x41c6ce57
  for (let i = 0; i < password.length; i++) {
    const ch = password.charCodeAt(i)
    h1 = Math.imul(h1 ^ ch, 2654435761)
    h2 = Math.imul(h2 ^ ch, 1597334677)
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909)
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909)
  return `demo$${(h2 >>> 0).toString(16).padStart(8, '0')}${(h1 >>> 0)
    .toString(16)
    .padStart(8, '0')}`
}

export function formatDate(value: string | null | undefined) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export function formatDateTime(value: string | null | undefined) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value)
}

export function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')
}

export function todayIso() {
  return new Date().toISOString()
}

/** Eligibility is intentionally transparent so the demo is easy to explain. */
export function isDriveOpen(drive: PlacementDrive) {
  if (drive.status !== 'open') return false
  const now = Date.now()
  return (
    new Date(drive.applicationOpeningDate).getTime() <= now &&
    new Date(drive.applicationClosingDate).getTime() >= now
  )
}

/** Eligibility is intentionally transparent so the demo is easy to explain. */
export function getEligibility(student: Student, drive: PlacementDrive) {
  const reasons: string[] = []
  if (student.cgpa < drive.minCgpa) reasons.push(`CGPA below ${drive.minCgpa}`)
  if (student.backlogs > drive.maxBacklogs) reasons.push(`More than ${drive.maxBacklogs} backlog(s)`)
  if (
    drive.eligibleDepartments.length > 0 &&
    !drive.eligibleDepartments.includes(student.department)
  ) {
    reasons.push(`Open to ${drive.eligibleDepartments.join(', ')}`)
  }
  if (
    drive.eligibleGraduationYears.length > 0 &&
    !drive.eligibleGraduationYears.includes(student.graduationYear)
  ) {
    reasons.push(`Graduating year ${drive.eligibleGraduationYears.join(', ')} only`)
  }
  return { eligible: reasons.length === 0, reasons }
}

export function downloadCsv(filename: string, rows: Array<Record<string, unknown>>) {
  if (rows.length === 0) return
  const headers = Object.keys(rows[0])
  const escape = (value: unknown) => {
    const text = value === null || value === undefined ? '' : String(value)
    return `"${text.replace(/"/g, '""')}"`
  }
  const csv = [headers.join(','), ...rows.map((row) => headers.map((key) => escape(row[key])).join(',')).join('\n')].join(
    '\n'
  )
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = filename
  link.click()
  URL.revokeObjectURL(link.href)
}

export function percent(part: number, total: number) {
  if (total === 0) return 0
  return Math.round((part / total) * 100)
}