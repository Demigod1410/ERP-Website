"use client"

import { useEffect, useState } from 'react'
import { GraduationCap, Mail, Phone, Save, UserRound } from 'lucide-react'
import type { Student } from '@/types'
import { useStore } from '@/lib/store'
import { DEPARTMENTS } from '@/lib/constants'
import { formatDate } from '@/lib/utils'
import { PageHeader } from '@/components/ui/page-header'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Card, CardBody, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { StatusBadge } from '@/components/ui/status-badge'
import { EmptyState } from '@/components/ui/empty-state'
import { ResumeScanner } from '@/components/student/ResumeScanner'

export function StudentProfileModule() {
  const { data, session } = useStore()
  const student = data.students.find((entry) => entry.userId === session?.userId)

  if (!student) {
    return <EmptyState title="Profile not found" description="No student record is linked to this login." />
  }

  return <ProfileEditor student={student} />
}

function ProfileEditor({ student }: { student: Student }) {
  const { data, saveStudent } = useStore()
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    fullName: student.fullName,
    email: student.email,
    phone: student.phone,
    cgpa: student.cgpa,
    backlogs: student.backlogs,
    graduationYear: student.graduationYear,
    department: student.department,
    skills: student.skills.join(', '),
  })

  useEffect(() => {
    setForm({
      fullName: student.fullName,
      email: student.email,
      phone: student.phone,
      cgpa: student.cgpa,
      backlogs: student.backlogs,
      graduationYear: student.graduationYear,
      department: student.department,
      skills: student.skills.join(', '),
    })
  }, [
    student.updatedAt,
    student.fullName,
    student.email,
    student.phone,
    student.cgpa,
    student.backlogs,
    student.graduationYear,
    student.department,
    student.skills,
  ])

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    setError('')
    setMessage('')
    try {
      const payload: Omit<Student, 'id' | 'userId' | 'createdAt' | 'updatedAt'> = {
        fullName: form.fullName,
        email: form.email,
        studentId: student.studentId,
        department: form.department,
        graduationYear: form.graduationYear,
        cgpa: form.cgpa,
        backlogs: form.backlogs,
        phone: form.phone,
        skills: form.skills.split(',').map((skill) => skill.trim()).filter(Boolean),
        resumeId: student.resumeId,
        placementStatus: student.placementStatus,
      }
      saveStudent(payload, student.id)
      setMessage('Profile updated successfully.')
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to update profile.')
    }
  }

  const documents = data.documents.filter((document) => document.ownerId === student.id)

  return (
    <div>
      <PageHeader title="My Profile" description="Keep your academic details and skills up to date for placement eligibility." />

      <div className="mb-6">
        <ResumeScanner
          student={student}
          compact
          onSaved={(result) => {
            if (result.savedFields.length > 0) {
              setMessage(`Resume scanned and ${result.savedFields.length} field(s) auto-saved to your profile.`)
            }
          }}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <h2 className="text-sm font-semibold text-slate-900">Personal & academic details</h2>
            <p className="text-xs text-slate-500">Changes are reflected across all placement drives.</p>
          </CardHeader>
          <CardBody>
            <form onSubmit={submit} className="space-y-4">
              {message && <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</div>}
              {error && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
              <div className="grid gap-4 sm:grid-cols-2">
                <Input label="Full name" required value={form.fullName} onChange={(event) => setForm({ ...form, fullName: event.target.value })} />
                <Input label="College email" type="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
                <Input label="Roll number" value={student.studentId} disabled />
                <Select label="Department" value={form.department} onChange={(event) => setForm({ ...form, department: event.target.value })} options={DEPARTMENTS.map((department) => ({ value: department, label: department }))} />
                <Input label="Graduation year" type="number" min={2000} max={2100} value={form.graduationYear} onChange={(event) => setForm({ ...form, graduationYear: Number(event.target.value) })} />
                <Input label="Phone" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} placeholder="+91 98765 00000" />
                <Input label="CGPA" type="number" step="0.01" min={0} max={10} value={form.cgpa} onChange={(event) => setForm({ ...form, cgpa: Number(event.target.value) })} />
                <Input label="Backlogs" type="number" min={0} value={form.backlogs} onChange={(event) => setForm({ ...form, backlogs: Number(event.target.value) })} />
              </div>
              <Input
                label="Skills"
                value={form.skills}
                onChange={(event) => setForm({ ...form, skills: event.target.value })}
                placeholder="React, Node.js, SQL"
                hint="Separate skills with commas."
              />
              <div className="flex justify-end">
                <Button type="submit"><Save className="h-4 w-4" /> Save profile</Button>
              </div>
            </form>
          </CardBody>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <h2 className="text-sm font-semibold text-slate-900">Profile summary</h2>
            </CardHeader>
            <CardBody className="space-y-3 text-sm">
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-600 text-sm font-semibold text-white">
                  {student.fullName.split(' ').slice(0, 2).map((part) => part[0]).join('')}
                </span>
                <div>
                  <p className="font-semibold text-slate-900">{student.fullName}</p>
                  <p className="text-xs text-slate-500">{student.studentId}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-600"><Mail className="h-4 w-4 text-slate-400" /> {student.email}</div>
              <div className="flex items-center gap-2 text-xs text-slate-600"><Phone className="h-4 w-4 text-slate-400" /> {student.phone || 'No phone added'}</div>
              <div className="flex items-center gap-2 text-xs text-slate-600"><GraduationCap className="h-4 w-4 text-slate-400" /> {student.department} · {student.graduationYear}</div>
              <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
                <span className="text-xs text-slate-500">Placement status</span>
                <StatusBadge status={student.placementStatus} />
              </div>
              <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
                <span className="text-xs text-slate-500">Resume</span>
                <Badge variant={student.resumeId ? 'success' : 'warning'}>{student.resumeId ? 'Uploaded' : 'Missing'}</Badge>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
                <span className="text-xs text-slate-500">Profile updated</span>
                <span className="text-xs text-slate-600">{formatDate(student.updatedAt)}</span>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <h2 className="text-sm font-semibold text-slate-900">Skills</h2>
            </CardHeader>
            <CardBody>
              <div className="flex flex-wrap gap-1.5">
                {student.skills.length === 0 ? (
                  <p className="text-sm text-slate-500">No skills added yet.</p>
                ) : (
                  student.skills.map((skill) => <Badge key={skill} variant="primary">{skill}</Badge>)
                )}
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">Documents</h2>
              <span className="text-xs text-slate-500">{documents.length} files</span>
            </CardHeader>
            <CardBody className="space-y-2">
              {documents.length === 0 ? (
                <p className="text-sm text-slate-500">No documents uploaded yet.</p>
              ) : (
                documents.slice(0, 4).map((document) => (
                  <div key={document.id} className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
                    <UserRound className="h-3.5 w-3.5 text-slate-400" /> {document.name}
                  </div>
                ))
              )}
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  )
}
