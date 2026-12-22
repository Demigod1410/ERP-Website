"use client"

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { z } from 'zod'
import usersJson from '@/data/users.json'
import studentsJson from '@/data/students.json'
import companiesJson from '@/data/companies.json'
import drivesJson from '@/data/drives.json'
import applicationsJson from '@/data/applications.json'
import interviewsJson from '@/data/interviews.json'
import placementsJson from '@/data/placements.json'
import documentsJson from '@/data/documents.json'
import notificationsJson from '@/data/notifications.json'
import announcementsJson from '@/data/announcements.json'
import settingsJson from '@/data/settings.json'
import type {
  Announcement,
  AppSettings,
  Application,
  ApplicationStatus,
  Company,
  Document,
  Interview,
  Notification,
  Placement,
  PlacementDrive,
  Role,
  Student,
  User,
} from '@/types'
import {
  announcementSchema,
  applicationSchema,
  companyFormSchema,
  companySchema,
  documentSchema,
  driveFormSchema,
  interviewSchema,
  notificationSchema,
  placementDriveSchema,
  placementSchema,
  settingsSchema,
  studentFormSchema,
  studentSchema,
  userSchema,
} from '@/lib/schemas'
import { hashPassword, todayIso } from '@/lib/utils'

const DATA_KEY = 'cpe-data-v2'
const SESSION_KEY = 'cpe-session-v2'

export interface Session {
  userId: string
  role: Role
  name: string
  email: string
}

export interface ScannedProfileFields {
  fullName?: string
  email?: string
  phone?: string
  department?: string
  graduationYear?: number
  cgpa?: number
  backlogs?: number
  skills?: string[]
}

export interface ResumeScanSaveResult {
  documentId: string
  savedFields: Array<{ label: string; value: string }>
  addedSkills: string[]
  warnings: string[]
}

interface DataState {
  users: User[]
  students: Student[]
  companies: Company[]
  drives: PlacementDrive[]
  applications: Application[]
  interviews: Interview[]
  placements: Placement[]
  documents: Document[]
  notifications: Notification[]
  announcements: Announcement[]
  settings: AppSettings
}

const dataSchema = z.object({
  users: z.array(userSchema),
  students: z.array(studentSchema),
  companies: z.array(companySchema),
  drives: z.array(placementDriveSchema),
  applications: z.array(applicationSchema),
  interviews: z.array(interviewSchema),
  placements: z.array(placementSchema),
  documents: z.array(documentSchema),
  notifications: z.array(notificationSchema),
  announcements: z.array(announcementSchema),
  settings: settingsSchema,
})

const seedData: DataState = {
  users: usersJson as unknown as User[],
  students: studentsJson as unknown as Student[],
  companies: companiesJson as unknown as Company[],
  drives: drivesJson as unknown as PlacementDrive[],
  applications: applicationsJson as unknown as Application[],
  interviews: interviewsJson as unknown as Interview[],
  placements: placementsJson as unknown as Placement[],
  documents: documentsJson as unknown as Document[],
  notifications: notificationsJson as unknown as Notification[],
  announcements: announcementsJson as unknown as Announcement[],
  settings: settingsJson as unknown as AppSettings,
}

function generateId(prefix: string) {
  return `${prefix}-${Date.now().toString(36).toUpperCase()}${Math.random()
    .toString(36)
    .slice(2, 6)
    .toUpperCase()}`
}

function fail(result: { success: false; error: z.ZodError }): never {
  throw new Error(result.error.issues[0]?.message || 'Please check the submitted values.')
}

interface StoreContextValue {
  data: DataState
  session: Session | null
  status: 'loading' | 'authenticated' | 'unauthenticated'
  login: (email: string, password: string, expectedRole: Role) => { ok: boolean; error?: string; role?: Role }
  logout: () => void
  resetDemoData: () => void
  updateSettings: (settings: AppSettings) => void
  saveStudent: (input: Omit<Student, 'id' | 'userId' | 'createdAt' | 'updatedAt'>, id?: string) => void
  deleteStudent: (id: string) => void
  saveCompany: (input: Omit<Company, 'id' | 'createdAt'>, id?: string) => void
  deleteCompany: (id: string) => void
  saveDrive: (input: Omit<PlacementDrive, 'id' | 'createdAt' | 'updatedAt'>, id?: string) => void
  deleteDrive: (id: string) => void
  updateApplicationStatus: (id: string, status: ApplicationStatus, remarks?: string) => void
  applyToDrive: (studentId: string, driveId: string) => { ok: boolean; error?: string }
  withdrawApplication: (id: string) => void
  saveInterview: (input: Omit<Interview, 'id' | 'createdAt' | 'updatedAt'>, id?: string) => void
  deleteInterview: (id: string) => void
  savePlacement: (input: Omit<Placement, 'id' | 'createdAt' | 'updatedAt'>, id?: string) => void
  deletePlacement: (id: string) => void
  saveDocument: (input: Omit<Document, 'id' | 'uploadDate' | 'ownerId'>, ownerId: string) => void
  saveResumeWithScan: (
    docInput: Omit<Document, 'id' | 'uploadDate' | 'ownerId' | 'type'>,
    extracted: ScannedProfileFields,
    ownerId: string
  ) => ResumeScanSaveResult
  deleteDocument: (id: string) => void
  saveAnnouncement: (input: Omit<Announcement, 'id' | 'createdAt' | 'createdBy'>) => void
  deleteAnnouncement: (id: string) => void
  markNotificationRead: (id: string) => void
  markAllNotificationsRead: (userId: string) => void
}

const StoreContext = createContext<StoreContextValue | null>(null)

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<DataState>(seedData)
  const [session, setSession] = useState<Session | null>(null)
  const [hydrated, setHydrated] = useState(false)

  // Load persisted demo data and session after mount (avoids SSR mismatch).
  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(DATA_KEY)
      if (stored) {
        const parsed = dataSchema.safeParse(JSON.parse(stored))
        if (parsed.success) setData(parsed.data as unknown as DataState)
      }
    } catch {
      // Corrupt storage falls back to seed data.
    }
    try {
      const storedSession = window.localStorage.getItem(SESSION_KEY)
      if (storedSession) setSession(JSON.parse(storedSession) as Session)
    } catch {
      // Ignore malformed session.
    }
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (!hydrated) return
    try {
      window.localStorage.setItem(DATA_KEY, JSON.stringify(data))
    } catch {
      // Ignore quota errors in the demo.
    }
  }, [data, hydrated])

  const login = useCallback(
    (email: string, password: string, expectedRole: Role) => {
      const user = data.users.find((entry) => entry.email.toLowerCase() === email.trim().toLowerCase())
      if (!user || !user.isActive) return { ok: false, error: 'No active account found for this email.' }
      if (user.role !== expectedRole) {
        return {
          ok: false,
          error:
            expectedRole === 'admin'
              ? 'This account is a student account. Use the student login.'
              : 'This account is an administrator account. Use the admin login.',
        }
      }
      if (user.passwordHash !== hashPassword(password)) return { ok: false, error: 'Incorrect password.' }
      const nextSession: Session = {
        userId: user.id,
        role: user.role,
        name: user.name,
        email: user.email,
      }
      setSession(nextSession)
      window.localStorage.setItem(SESSION_KEY, JSON.stringify(nextSession))
      return { ok: true, role: user.role }
    },
    [data.users]
  )

  const logout = useCallback(() => {
    setSession(null)
    window.localStorage.removeItem(SESSION_KEY)
  }, [])

  const resetDemoData = useCallback(() => {
    setData(seedData)
    window.localStorage.removeItem(DATA_KEY)
  }, [])

  const updateSettings = useCallback((settings: AppSettings) => {
    const parsed = settingsSchema.safeParse(settings)
    if (!parsed.success) fail(parsed)
    setData((prev) => ({ ...prev, settings: parsed.data }))
  }, [])

  const saveStudent = useCallback(
    (input: Omit<Student, 'id' | 'userId' | 'createdAt' | 'updatedAt'>, id?: string) => {
      const parsed = studentFormSchema.safeParse(input)
      if (!parsed.success) fail(parsed)
      const currentUserId = id ? data.students.find((student) => student.id === id)?.userId : undefined
      const duplicate = data.users.find(
        (user) => user.email.toLowerCase() === parsed.data.email.toLowerCase() && user.id !== currentUserId
      )
      if (duplicate) throw new Error('Another account already uses this email address.')
      let saved!: Student
      setData((prev) => {
        const now = todayIso()
        if (id) {
          saved = {
            ...(prev.students.find((s) => s.id === id) as Student),
            ...parsed.data,
            id,
            updatedAt: now,
          }
          return {
            ...prev,
            students: prev.students.map((student) => (student.id === id ? saved : student)),
            users: prev.users.map((user) =>
              user.id === saved.userId
                ? { ...user, name: saved.fullName, email: saved.email }
                : user
            ),
          }
        }
        const userId = generateId('USR')
        const newStudent: Student = {
          ...parsed.data,
          id: generateId('STU'),
          userId,
          createdAt: now,
          updatedAt: now,
        }
        const newUser: User = {
          id: userId,
          name: newStudent.fullName,
          email: newStudent.email,
          passwordHash: hashPassword('student123'),
          role: 'student',
          isActive: true,
          createdAt: now,
        }
        saved = newStudent
        return {
          ...prev,
          students: [newStudent, ...prev.students],
          users: [newUser, ...prev.users],
        }
      })
    },
    [data]
  )

  const deleteStudent = useCallback((id: string) => {
    setData((prev) => {
      const student = prev.students.find((entry) => entry.id === id)
      return {
        ...prev,
        students: prev.students.filter((entry) => entry.id !== id),
        users: student ? prev.users.filter((user) => user.id !== student.userId) : prev.users,
        applications: prev.applications.filter((entry) => entry.studentId !== id),
        interviews: prev.interviews.filter((entry) => entry.studentId !== id),
        placements: prev.placements.filter((entry) => entry.studentId !== id),
        documents: prev.documents.filter((entry) => entry.ownerId !== id),
        notifications: student
          ? prev.notifications.filter((entry) => entry.userId !== student.userId)
          : prev.notifications,
      }
    })
  }, [])

  const saveCompany = useCallback((input: Omit<Company, 'id' | 'createdAt'>, id?: string) => {
    const parsed = companyFormSchema.safeParse(input)
    if (!parsed.success) fail(parsed)
    let saved!: Company
    setData((prev) => {
      if (id) {
        saved = { ...(prev.companies.find((c) => c.id === id) as Company), ...parsed.data, id }
        return { ...prev, companies: prev.companies.map((c) => (c.id === id ? saved : c)) }
      }
      saved = { ...parsed.data, id: generateId('COMP'), createdAt: todayIso() }
      return { ...prev, companies: [saved, ...prev.companies] }
    })
  }, [])

  const deleteCompany = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      companies: prev.companies.filter((entry) => entry.id !== id),
      drives: prev.drives.filter((entry) => entry.companyId !== id),
      applications: prev.applications.filter((entry) => entry.companyId !== id),
      interviews: prev.interviews.filter((entry) => entry.companyId !== id),
      placements: prev.placements.filter((entry) => entry.companyId !== id),
    }))
  }, [])

  const saveDrive = useCallback(
    (input: Omit<PlacementDrive, 'id' | 'createdAt' | 'updatedAt'>, id?: string) => {
      const parsed = driveFormSchema.safeParse(input)
      if (!parsed.success) fail(parsed)
      let saved!: PlacementDrive
      setData((prev) => {
        const now = todayIso()
        if (id) {
          saved = { ...(prev.drives.find((d) => d.id === id) as PlacementDrive), ...parsed.data, id, updatedAt: now }
          return { ...prev, drives: prev.drives.map((drive) => (drive.id === id ? saved : drive)) }
        }
        saved = { ...parsed.data, id: generateId('DRIVE'), createdAt: now, updatedAt: now }
        return { ...prev, drives: [saved, ...prev.drives] }
      })
    },
    []
  )

  const deleteDrive = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      drives: prev.drives.filter((entry) => entry.id !== id),
      applications: prev.applications.filter((entry) => entry.driveId !== id),
      interviews: prev.interviews.filter((entry) => entry.driveId !== id),
      placements: prev.placements.filter((entry) => entry.driveId !== id),
    }))
  }, [])

  const updateApplicationStatus = useCallback((id: string, status: ApplicationStatus, remarks?: string) => {
    setData((prev) => {
      const application = prev.applications.find((entry) => entry.id === id)
      const student = prev.students.find((entry) => entry.id === application?.studentId)
      const company = prev.companies.find((entry) => entry.id === application?.companyId)
      const notification: Notification | null =
        application && student
          ? {
              id: generateId('NOTIF'),
              userId: student.userId,
              type: 'application-update',
              title: 'Application status updated',
              message: `Your application for ${company?.name || 'the drive'} is now marked as ${status.replace(/-/g, ' ')}.`,
              relatedId: application.id,
              read: false,
              createdAt: todayIso(),
            }
          : null
      return {
        ...prev,
        applications: prev.applications.map((entry) =>
          entry.id === id
            ? { ...entry, status, adminRemarks: remarks ?? entry.adminRemarks, lastUpdated: todayIso() }
            : entry
        ),
        notifications: notification ? [notification, ...prev.notifications] : prev.notifications,
      }
    })
  }, [])

  const applyToDrive = useCallback(
    (studentId: string, driveId: string) => {
      const student = data.students.find((entry) => entry.id === studentId)
      const drive = data.drives.find((entry) => entry.id === driveId)
      if (!student || !drive) return { ok: false, error: 'Student or drive not found.' }
      if (data.applications.some((entry) => entry.studentId === studentId && entry.driveId === driveId)) {
        return { ok: false, error: 'You have already applied to this drive.' }
      }
      const company = data.companies.find((entry) => entry.id === drive.companyId)
      const now = todayIso()
      const application: Application = {
        id: generateId('APP'),
        studentId,
        driveId,
        companyId: drive.companyId,
        appliedDate: now,
        resumeId: student.resumeId,
        status: 'applied',
        adminRemarks: '',
        lastUpdated: now,
      }
      const studentNotification: Notification = {
        id: generateId('NOTIF'),
        userId: student.userId,
        type: 'application-update',
        title: 'Application submitted',
        message: `Your application for ${company?.name || drive.title} was submitted successfully.`,
        relatedId: application.id,
        read: false,
        createdAt: now,
      }
      const adminNotification: Notification = {
        id: generateId('NOTIF'),
        userId: 'USR-ADMIN-001',
        type: 'application-update',
        title: 'New application received',
        message: `${student.fullName} applied for ${drive.role} at ${company?.name || 'a company'}.`,
        relatedId: application.id,
        read: false,
        createdAt: now,
      }
      setData((prev) => ({
        ...prev,
        applications: [application, ...prev.applications],
        notifications: [studentNotification, adminNotification, ...prev.notifications],
      }))
      return { ok: true }
    },
    [data]
  )

  const withdrawApplication = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      applications: prev.applications.map((entry) =>
        entry.id === id ? { ...entry, status: 'withdrawn', lastUpdated: todayIso() } : entry
      ),
    }))
  }, [])

  const saveInterview = useCallback(
    (input: Omit<Interview, 'id' | 'createdAt' | 'updatedAt'>, id?: string) => {
      const parsed = interviewSchema.omit({ id: true, createdAt: true, updatedAt: true }).safeParse(input)
      if (!parsed.success) fail(parsed)
      let saved!: Interview
      setData((prev) => {
        const now = todayIso()
        if (id) {
          saved = { ...(prev.interviews.find((i) => i.id === id) as Interview), ...parsed.data, id, updatedAt: now }
          return { ...prev, interviews: prev.interviews.map((entry) => (entry.id === id ? saved : entry)) }
        }
        saved = { ...parsed.data, id: generateId('INT'), createdAt: now, updatedAt: now }
        const student = prev.students.find((entry) => entry.id === saved.studentId)
        const company = prev.companies.find((entry) => entry.id === saved.companyId)
        const notification: Notification | null = student
          ? {
              id: generateId('NOTIF'),
              userId: student.userId,
              type: 'interview-schedule',
              title: 'Interview scheduled',
              message: `Your ${saved.round} interview with ${company?.name || 'the company'} is scheduled on ${saved.date.slice(0, 10)} at ${saved.time}.`,
              relatedId: saved.id,
              read: false,
              createdAt: now,
            }
          : null
        return {
          ...prev,
          interviews: [saved, ...prev.interviews],
          notifications: notification ? [notification, ...prev.notifications] : prev.notifications,
        }
      })
    },
    []
  )

  const deleteInterview = useCallback((id: string) => {
    setData((prev) => ({ ...prev, interviews: prev.interviews.filter((entry) => entry.id !== id) }))
  }, [])

  const savePlacement = useCallback(
    (input: Omit<Placement, 'id' | 'createdAt' | 'updatedAt'>, id?: string) => {
      const parsed = placementSchema.omit({ id: true, createdAt: true, updatedAt: true }).safeParse(input)
      if (!parsed.success) fail(parsed)
      let saved!: Placement
      setData((prev) => {
        const now = todayIso()
        if (id) {
          saved = { ...(prev.placements.find((p) => p.id === id) as Placement), ...parsed.data, id, updatedAt: now }
        } else {
          saved = { ...parsed.data, id: generateId('PLAC'), createdAt: now, updatedAt: now }
        }
        const student = prev.students.find((entry) => entry.id === saved.studentId)
        const company = prev.companies.find((entry) => entry.id === saved.companyId)
        const notification: Notification | null =
          student && saved.status === 'selected'
            ? {
                id: generateId('NOTIF'),
                userId: student.userId,
                type: 'placement-result',
                title: 'Placement result published',
                message: `Congratulations! You have been placed at ${company?.name || 'the company'} as ${saved.jobTitle}.`,
                relatedId: saved.id,
                read: false,
                createdAt: now,
              }
            : null
        const placements = id
          ? prev.placements.map((entry) => (entry.id === id ? saved : entry))
          : [saved, ...prev.placements]
        return {
          ...prev,
          placements,
          students: prev.students.map((entry) =>
            entry.id === saved.studentId
              ? {
                  ...entry,
                  placementStatus:
                    saved.status === 'selected'
                      ? prev.placements.some(
                          (p) => p.studentId === saved.studentId && p.id !== saved.id && p.status === 'selected'
                        )
                        ? 'placed_multiple'
                        : 'placed'
                      : entry.placementStatus,
                }
              : entry
          ),
          notifications: notification ? [notification, ...prev.notifications] : prev.notifications,
        }
      })
    },
    []
  )

  const deletePlacement = useCallback((id: string) => {
    setData((prev) => {
      const placement = prev.placements.find((entry) => entry.id === id)
      const remaining = prev.placements.filter((entry) => entry.id !== id)
      return {
        ...prev,
        placements: remaining,
        students: prev.students.map((entry) =>
          placement && entry.id === placement.studentId && !remaining.some((p) => p.studentId === entry.id)
            ? { ...entry, placementStatus: 'not_placed' }
            : entry
        ),
      }
    })
  }, [])

  const saveDocument = useCallback(
    (input: Omit<Document, 'id' | 'uploadDate' | 'ownerId'>, ownerId: string) => {
      const parsed = documentSchema.omit({ id: true, uploadDate: true, ownerId: true }).safeParse(input)
      if (!parsed.success) fail(parsed)
      let saved!: Document
      setData((prev) => {
        saved = { ...parsed.data, id: generateId('DOC'), ownerId, uploadDate: todayIso() }
        return {
          ...prev,
          documents: [saved, ...prev.documents],
          students: prev.students.map((student) =>
            student.id === ownerId && saved.type === 'resume'
              ? { ...student, resumeId: saved.id, updatedAt: todayIso() }
              : student
          ),
        }
      })
    },
    []
  )

  const saveResumeWithScan = useCallback(
    (
      docInput: Omit<Document, 'id' | 'uploadDate' | 'ownerId' | 'type'>,
      extracted: ScannedProfileFields,
      ownerId: string
    ): ResumeScanSaveResult => {
      const parsedDoc = documentSchema
        .omit({ id: true, uploadDate: true, ownerId: true })
        .safeParse({ ...docInput, type: 'resume' })
      if (!parsedDoc.success) fail(parsedDoc)

      const student = data.students.find((entry) => entry.id === ownerId)
      if (!student) throw new Error('Student profile not found.')

      const savedFields: Array<{ label: string; value: string }> = []
      const warnings: string[] = []
      const now = todayIso()
      const newDoc: Document = {
        ...parsedDoc.data,
        id: generateId('DOC'),
        ownerId,
        uploadDate: now,
      }

      const nextStudent: Student = {
        ...student,
        resumeId: newDoc.id,
        updatedAt: now,
      }

      if (extracted.fullName && extracted.fullName.trim().length >= 2) {
        nextStudent.fullName = extracted.fullName.trim()
        savedFields.push({ label: 'Full name', value: nextStudent.fullName })
      }

      if (extracted.email) {
        const normalizedEmail = extracted.email.trim().toLowerCase()
        const emailValid = z.string().email().safeParse(normalizedEmail).success
        const emailConflict = data.users.some(
          (user) => user.email.toLowerCase() === normalizedEmail && user.id !== student.userId
        )
        if (emailValid && !emailConflict) {
          nextStudent.email = normalizedEmail
          savedFields.push({ label: 'Email', value: normalizedEmail })
        } else if (emailConflict) {
          warnings.push(`Email "${normalizedEmail}" is already linked to another account, so your existing email was kept.`)
        }
      }

      if (extracted.phone && extracted.phone.trim()) {
        nextStudent.phone = extracted.phone.trim()
        savedFields.push({ label: 'Phone', value: nextStudent.phone })
      }

      if (extracted.department && extracted.department.trim()) {
        nextStudent.department = extracted.department.trim()
        savedFields.push({ label: 'Department', value: nextStudent.department })
      }

      if (
        typeof extracted.graduationYear === 'number' &&
        extracted.graduationYear >= 2000 &&
        extracted.graduationYear <= 2100
      ) {
        nextStudent.graduationYear = Math.round(extracted.graduationYear)
        savedFields.push({ label: 'Graduation year', value: String(nextStudent.graduationYear) })
      }

      if (typeof extracted.cgpa === 'number' && extracted.cgpa >= 0 && extracted.cgpa <= 10) {
        nextStudent.cgpa = extracted.cgpa
        savedFields.push({ label: 'CGPA', value: nextStudent.cgpa.toFixed(2) })
      }

      if (typeof extracted.backlogs === 'number' && extracted.backlogs >= 0) {
        nextStudent.backlogs = Math.round(extracted.backlogs)
        savedFields.push({ label: 'Backlogs', value: String(nextStudent.backlogs) })
      }

      const existingSkillsLower = new Set(student.skills.map((skill) => skill.toLowerCase()))
      const addedSkills: string[] = []
      if (Array.isArray(extracted.skills) && extracted.skills.length > 0) {
        const merged = [...student.skills]
        for (const rawSkill of extracted.skills) {
          const skill = rawSkill.trim()
          if (!skill) continue
          const key = skill.toLowerCase()
          if (!existingSkillsLower.has(key)) {
            existingSkillsLower.add(key)
            merged.push(skill)
            addedSkills.push(skill)
          }
        }
        if (addedSkills.length > 0) {
          nextStudent.skills = merged
          savedFields.push({ label: 'Skills added', value: addedSkills.join(', ') })
        }
      }

      const parsedStudent = studentFormSchema.safeParse({
        fullName: nextStudent.fullName,
        email: nextStudent.email,
        studentId: nextStudent.studentId,
        department: nextStudent.department,
        graduationYear: nextStudent.graduationYear,
        cgpa: nextStudent.cgpa,
        backlogs: nextStudent.backlogs,
        phone: nextStudent.phone,
        skills: nextStudent.skills,
        resumeId: nextStudent.resumeId,
        placementStatus: nextStudent.placementStatus,
      })
      if (!parsedStudent.success) fail(parsedStudent)

      setData((prev) => ({
        ...prev,
        documents: [newDoc, ...prev.documents],
        students: prev.students.map((entry) => (entry.id === ownerId ? nextStudent : entry)),
        users: prev.users.map((user) =>
          user.id === nextStudent.userId
            ? { ...user, name: nextStudent.fullName, email: nextStudent.email }
            : user
        ),
      }))

      if (session && session.userId === nextStudent.userId) {
        const nextSession: Session = {
          ...session,
          name: nextStudent.fullName,
          email: nextStudent.email,
        }
        setSession(nextSession)
        try {
          window.localStorage.setItem(SESSION_KEY, JSON.stringify(nextSession))
        } catch {
          // Ignore storage quota errors.
        }
      }

      return {
        documentId: newDoc.id,
        savedFields,
        addedSkills,
        warnings,
      }
    },
    [data.students, data.users, session]
  )

  const deleteDocument = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      documents: prev.documents.filter((entry) => entry.id !== id),
      students: prev.students.map((student) =>
        student.resumeId === id ? { ...student, resumeId: null } : student
      ),
    }))
  }, [])

  const saveAnnouncement = useCallback((input: Omit<Announcement, 'id' | 'createdAt' | 'createdBy'>) => {
    const parsed = announcementSchema.omit({ id: true, createdAt: true, createdBy: true }).safeParse(input)
    if (!parsed.success) fail(parsed)
    let saved!: Announcement
    setData((prev) => {
      saved = {
        ...parsed.data,
        id: generateId('ANN'),
        createdAt: todayIso(),
        createdBy: 'USR-ADMIN-001',
      }
      const recipients = prev.students.filter((student) => {
        if (saved.audience === 'all') return true
        if (saved.audience === 'department') return student.department === saved.department
        return student.id === saved.studentId
      })
      const notifications: Notification[] = recipients.map((student) => ({
        id: generateId('NOTIF'),
        userId: student.userId,
        type: 'announcement',
        title: saved.title,
        message: saved.message,
        relatedId: saved.id,
        read: false,
        createdAt: todayIso(),
      }))
      return {
        ...prev,
        announcements: [saved, ...prev.announcements],
        notifications: [...notifications, ...prev.notifications],
      }
    })
  }, [])

  const deleteAnnouncement = useCallback((id: string) => {
    setData((prev) => ({ ...prev, announcements: prev.announcements.filter((entry) => entry.id !== id) }))
  }, [])

  const markNotificationRead = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      notifications: prev.notifications.map((entry) => (entry.id === id ? { ...entry, read: true } : entry)),
    }))
  }, [])

  const markAllNotificationsRead = useCallback((userId: string) => {
    setData((prev) => ({
      ...prev,
      notifications: prev.notifications.map((entry) =>
        entry.userId === userId ? { ...entry, read: true } : entry
      ),
    }))
  }, [])

  const value = useMemo<StoreContextValue>(
    () => ({
      data,
      session,
      status: !hydrated ? 'loading' : session ? 'authenticated' : 'unauthenticated',
      login,
      logout,
      resetDemoData,
      updateSettings,
      saveStudent,
      deleteStudent,
      saveCompany,
      deleteCompany,
      saveDrive,
      deleteDrive,
      updateApplicationStatus,
      applyToDrive,
      withdrawApplication,
      saveInterview,
      deleteInterview,
      savePlacement,
      deletePlacement,
      saveDocument,
      saveResumeWithScan,
      deleteDocument,
      saveAnnouncement,
      deleteAnnouncement,
      markNotificationRead,
      markAllNotificationsRead,
    }),
    [
      data,
      session,
      hydrated,
      login,
      logout,
      resetDemoData,
      updateSettings,
      saveStudent,
      deleteStudent,
      saveCompany,
      deleteCompany,
      saveDrive,
      deleteDrive,
      updateApplicationStatus,
      applyToDrive,
      withdrawApplication,
      saveInterview,
      deleteInterview,
      savePlacement,
      deletePlacement,
      saveDocument,
      saveResumeWithScan,
      deleteDocument,
      saveAnnouncement,
      deleteAnnouncement,
      markNotificationRead,
      markAllNotificationsRead,
    ]
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const context = useContext(StoreContext)
  if (!context) throw new Error('useStore must be used inside <StoreProvider>')
  return context
}
