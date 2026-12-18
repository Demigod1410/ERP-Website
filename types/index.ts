/**
 * Simplified data models for the Campus Placement ERP demo.
 * IDs are used to reference related records; timestamps are ISO strings.
 */

export type Role = 'admin' | 'student'

export interface User {
  id: string
  name: string
  email: string
  passwordHash: string
  role: Role
  isActive: boolean
  createdAt: string
}

export interface Student {
  id: string
  userId: string
  fullName: string
  email: string
  studentId: string
  department: string
  graduationYear: number
  cgpa: number
  backlogs: number
  phone: string
  skills: string[]
  resumeId: string | null
  placementStatus: 'not_placed' | 'placed' | 'placed_multiple'
  createdAt: string
  updatedAt: string
}

export interface Company {
  id: string
  name: string
  industry: string
  website: string
  description: string
  hrContact: string
  hrEmail: string
  hrPhone: string
  location: string
  createdAt: string
}

export type DriveStatus =
  | 'draft'
  | 'open'
  | 'applications-closed'
  | 'in-progress'
  | 'completed'
  | 'cancelled'

export interface PlacementDrive {
  id: string
  companyId: string
  title: string
  role: string
  description: string
  location: string
  employmentType: 'full-time' | 'internship'
  ctc: number
  minCgpa: number
  maxBacklogs: number
  eligibleDepartments: string[]
  eligibleGraduationYears: number[]
  requiredSkills: string[]
  qualifications: string
  applicationOpeningDate: string
  applicationClosingDate: string
  driveDate: string
  status: DriveStatus
  createdAt: string
  updatedAt: string
}

export type ApplicationStatus =
  | 'applied'
  | 'under-review'
  | 'shortlisted'
  | 'aptitude-test'
  | 'technical-interview'
  | 'hr-interview'
  | 'selected'
  | 'rejected'
  | 'on-hold'
  | 'withdrawn'

export interface Application {
  id: string
  studentId: string
  driveId: string
  companyId: string
  appliedDate: string
  resumeId: string | null
  status: ApplicationStatus
  adminRemarks: string
  lastUpdated: string
}

export type InterviewRound =
  | 'aptitude'
  | 'technical'
  | 'coding'
  | 'group-discussion'
  | 'hr'
  | 'final'

export interface Interview {
  id: string
  studentId: string
  companyId: string
  driveId: string
  round: InterviewRound
  date: string
  time: string
  mode: 'online' | 'offline'
  location: string
  meetingLink: string
  instructions: string
  outcome: 'pending' | 'pass' | 'fail' | 'not-conducted'
  createdAt: string
  updatedAt: string
}

export interface Placement {
  id: string
  studentId: string
  companyId: string
  driveId: string
  ctc: number
  jobTitle: string
  selectionDate: string
  offerLetter: string | null
  status: 'pending' | 'selected' | 'rejected'
  createdAt: string
  updatedAt: string
}

export interface Document {
  id: string
  name: string
  type: 'resume' | 'certificate' | 'academic' | 'offer-letter' | 'other'
  size: number
  ownerId: string
  uploadDate: string
  url: string
}

export interface Notification {
  id: string
  userId: string
  type: 'announcement' | 'application-update' | 'interview-schedule' | 'placement-result'
  title: string
  message: string
  relatedId: string | null
  read: boolean
  createdAt: string
}

export interface Announcement {
  id: string
  title: string
  message: string
  type: 'drive-announcement' | 'deadline-reminder' | 'result-announcement' | 'general'
  audience: 'all' | 'department' | 'student'
  department: string | null
  studentId: string | null
  createdAt: string
  createdBy: string
}

export interface AppSettings {
  institutionName: string
  placementEmail: string
  academicYear: string
  allowMultipleOffers: boolean
  minimumCgpa: number
}
