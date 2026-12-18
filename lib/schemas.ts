import { z } from 'zod'

const iso = z.string().min(1)

export const roleSchema = z.enum(['admin', 'student'])

export const userSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Enter a valid email'),
  passwordHash: z.string().min(1),
  role: roleSchema,
  isActive: z.boolean(),
  createdAt: iso,
})

export const studentSchema = z.object({
  id: z.string().min(1),
  userId: z.string().min(1),
  fullName: z.string().min(2, 'Full name is required'),
  email: z.string().email('Enter a valid email'),
  studentId: z.string().min(1, 'Student ID is required'),
  department: z.string().min(1, 'Department is required'),
  graduationYear: z.coerce.number().int().min(2000).max(2100),
  cgpa: z.coerce.number().min(0).max(10),
  backlogs: z.coerce.number().int().min(0),
  phone: z.string(),
  skills: z.array(z.string()),
  resumeId: z.string().nullable(),
  placementStatus: z.enum(['not_placed', 'placed', 'placed_multiple']),
  createdAt: iso,
  updatedAt: iso,
})

export const companySchema = z.object({
  id: z.string().min(1),
  name: z.string().min(2, 'Company name is required'),
  industry: z.string().min(1, 'Industry is required'),
  website: z.string(),
  description: z.string(),
  hrContact: z.string(),
  hrEmail: z.string().email('Enter a valid HR email').or(z.literal('')),
  hrPhone: z.string(),
  location: z.string().min(1, 'Location is required'),
  createdAt: iso,
})

export const driveStatusSchema = z.enum([
  'draft',
  'open',
  'applications-closed',
  'in-progress',
  'completed',
  'cancelled',
])

export const placementDriveSchema = z.object({
  id: z.string().min(1),
  companyId: z.string().min(1, 'Select a company'),
  title: z.string().min(2, 'Drive title is required'),
  role: z.string().min(1, 'Job role is required'),
  description: z.string(),
  location: z.string().min(1, 'Location is required'),
  employmentType: z.enum(['full-time', 'internship']),
  ctc: z.coerce.number().min(0),
  minCgpa: z.coerce.number().min(0).max(10),
  maxBacklogs: z.coerce.number().int().min(0),
  eligibleDepartments: z.array(z.string()),
  eligibleGraduationYears: z.array(z.coerce.number().int()),
  requiredSkills: z.array(z.string()),
  qualifications: z.string(),
  applicationOpeningDate: iso,
  applicationClosingDate: iso,
  driveDate: iso,
  status: driveStatusSchema,
  createdAt: iso,
  updatedAt: iso,
})

export const applicationStatusSchema = z.enum([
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
])

export const applicationSchema = z.object({
  id: z.string().min(1),
  studentId: z.string().min(1),
  driveId: z.string().min(1),
  companyId: z.string().min(1),
  appliedDate: iso,
  resumeId: z.string().nullable(),
  status: applicationStatusSchema,
  adminRemarks: z.string(),
  lastUpdated: iso,
})

export const interviewSchema = z.object({
  id: z.string().min(1),
  studentId: z.string().min(1),
  companyId: z.string().min(1),
  driveId: z.string().min(1),
  round: z.enum(['aptitude', 'technical', 'coding', 'group-discussion', 'hr', 'final']),
  date: iso,
  time: z.string().min(1),
  mode: z.enum(['online', 'offline']),
  location: z.string(),
  meetingLink: z.string(),
  instructions: z.string(),
  outcome: z.enum(['pending', 'pass', 'fail', 'not-conducted']),
  createdAt: iso,
  updatedAt: iso,
})

export const placementSchema = z.object({
  id: z.string().min(1),
  studentId: z.string().min(1),
  companyId: z.string().min(1),
  driveId: z.string().min(1),
  ctc: z.coerce.number().min(0),
  jobTitle: z.string().min(1),
  selectionDate: iso,
  offerLetter: z.string().nullable(),
  status: z.enum(['pending', 'selected', 'rejected']),
  createdAt: iso,
  updatedAt: iso,
})

export const documentSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  type: z.enum(['resume', 'certificate', 'academic', 'offer-letter', 'other']),
  size: z.coerce.number().min(0),
  ownerId: z.string().min(1),
  uploadDate: iso,
  url: z.string(),
})

export const notificationSchema = z.object({
  id: z.string().min(1),
  userId: z.string().min(1),
  type: z.enum(['announcement', 'application-update', 'interview-schedule', 'placement-result']),
  title: z.string().min(1),
  message: z.string().min(1),
  relatedId: z.string().nullable(),
  read: z.boolean(),
  createdAt: iso,
})

export const announcementSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(2, 'Title is required'),
  message: z.string().min(2, 'Message is required'),
  type: z.enum(['drive-announcement', 'deadline-reminder', 'result-announcement', 'general']),
  audience: z.enum(['all', 'department', 'student']),
  department: z.string().nullable(),
  studentId: z.string().nullable(),
  createdAt: iso,
  createdBy: z.string().min(1),
})

export const settingsSchema = z.object({
  institutionName: z.string().min(1),
  placementEmail: z.string().email(),
  academicYear: z.string().min(1),
  allowMultipleOffers: z.boolean(),
  minimumCgpa: z.coerce.number().min(0).max(10),
})

/** Form helpers: strip server-managed fields before validation. */
export const studentFormSchema = studentSchema.omit({ id: true, userId: true, createdAt: true, updatedAt: true })
export const companyFormSchema = companySchema.omit({ id: true, createdAt: true })
export const driveFormSchema = placementDriveSchema.omit({ id: true, createdAt: true, updatedAt: true })
export const interviewFormSchema = interviewSchema.omit({ id: true, createdAt: true, updatedAt: true })
export const placementFormSchema = placementSchema.omit({ id: true, createdAt: true, updatedAt: true })
export const documentFormSchema = documentSchema.omit({ id: true, uploadDate: true, ownerId: true })

export type UserInput = z.infer<typeof userSchema>
export type StudentInput = z.infer<typeof studentSchema>
export type CompanyInput = z.infer<typeof companySchema>
export type DriveInput = z.infer<typeof placementDriveSchema>
export type ApplicationInput = z.infer<typeof applicationSchema>
export type InterviewInput = z.infer<typeof interviewSchema>
export type PlacementInput = z.infer<typeof placementSchema>
export type DocumentInput = z.infer<typeof documentSchema>
export type NotificationInput = z.infer<typeof notificationSchema>
export type AnnouncementInput = z.infer<typeof announcementSchema>
