"use client"

import { useMemo, useState } from 'react'
import {
  Download,
  Eye,
  GraduationCap,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
  Users,
} from 'lucide-react'
import type { Student } from '@/types'
import { useStore } from '@/lib/store'
import { DEPARTMENTS, labelize } from '@/lib/constants'
import { downloadCsv, formatDate } from '@/lib/utils'
import { PageHeader } from '@/components/ui/page-header'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { StatusBadge } from '@/components/ui/status-badge'
import { Modal } from '@/components/ui/modal'
import { EmptyState } from '@/components/ui/empty-state'

type StudentForm = Omit<Student, 'id' | 'userId' | 'createdAt' | 'updatedAt'>

const emptyForm: StudentForm = {
  fullName: '',
  email: '',
  studentId: '',
  department: DEPARTMENTS[0],
  graduationYear: 2027,
  cgpa: 8,
  backlogs: 0,
  phone: '',
  skills: [],
  resumeId: null,
  placementStatus: 'not_placed',
}

export function StudentsModule() {
  const { data, saveStudent, deleteStudent } = useStore()
  const [search, setSearch] = useState('')
  const [department, setDepartment] = useState('all')
  const [status, setStatus] = useState('all')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Student | null>(null)
  const [detail, setDetail] = useState<Student | null>(null)
  const [form, setForm] = useState<StudentForm>(emptyForm)
  const [skillsText, setSkillsText] = useState('')
  const [error, setError] = useState('')

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return data.students.filter((student) => {
      const matchesSearch =
        !query ||
        [student.fullName, student.email, student.studentId, student.department]
          .join(' ')
          .toLowerCase()
          .includes(query)
      const matchesDepartment = department === 'all' || student.department === department
      const matchesStatus = status === 'all' || student.placementStatus === status
      return matchesSearch && matchesDepartment && matchesStatus
    })
  }, [data.students, search, department, status])

  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm)
    setSkillsText('')
    setError('')
    setFormOpen(true)
  }

  const openEdit = (student: Student) => {
    setEditing(student)
    setForm({
      fullName: student.fullName,
      email: student.email,
      studentId: student.studentId,
      department: student.department,
      graduationYear: student.graduationYear,
      cgpa: student.cgpa,
      backlogs: student.backlogs,
      phone: student.phone,
      skills: student.skills,
      resumeId: student.resumeId,
      placementStatus: student.placementStatus,
    })
    setSkillsText(student.skills.join(', '))
    setError('')
    setFormOpen(true)
  }

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    setError('')
    try {
      const skills = skillsText
        .split(',')
        .map((skill) => skill.trim())
        .filter(Boolean)
      saveStudent({ ...form, skills }, editing?.id)
      setFormOpen(false)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to save student.')
    }
  }

  const handleDelete = (student: Student) => {
    if (window.confirm(`Delete ${student.fullName}? Their applications, interviews and documents will also be removed.`)) {
      deleteStudent(student.id)
    }
  }

  const exportRows = () =>
    downloadCsv(
      'students.csv',
      filtered.map((student) => ({
        ID: student.id,
        Name: student.fullName,
        Email: student.email,
        'Student ID': student.studentId,
        Department: student.department,
        'Graduation Year': student.graduationYear,
        CGPA: student.cgpa,
        Backlogs: student.backlogs,
        Placement: labelize(student.placementStatus),
      }))
    )

  return (
    <div>
      <PageHeader
        title="Student Management"
        description={`${data.students.length} registered students · create profiles, update academics and monitor placement status.`}
        actions={
          <>
            <Button variant="outline" onClick={exportRows} disabled={filtered.length === 0}>
              <Download className="h-4 w-4" /> Export CSV
            </Button>
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" /> Add student
            </Button>
          </>
        }
      />

      <Card className="mb-4">
        <div className="grid gap-3 p-4 md:grid-cols-[1fr_200px_180px]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name, email, roll number or department"
              className="pl-9"
            />
          </div>
          <Select
            value={department}
            onChange={(event) => setDepartment(event.target.value)}
            options={[{ value: 'all', label: 'All departments' }, ...DEPARTMENTS.map((item) => ({ value: item, label: item }))]}
          />
          <Select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            options={[
              { value: 'all', label: 'All placement statuses' },
              { value: 'not_placed', label: 'Not placed' },
              { value: 'placed', label: 'Placed' },
              { value: 'placed_multiple', label: 'Multiple offers' },
            ]}
          />
        </div>
      </Card>

      <Card>
        {filtered.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<Users className="h-6 w-6" />}
              title="No students found"
              description="Try a different search or add a new student profile."
              action={<Button onClick={openCreate}><Plus className="h-4 w-4" /> Add student</Button>}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Student</th>
                  <th className="px-5 py-3 font-medium">Roll number</th>
                  <th className="px-5 py-3 font-medium">Department</th>
                  <th className="px-5 py-3 font-medium">CGPA</th>
                  <th className="px-5 py-3 font-medium">Backlogs</th>
                  <th className="px-5 py-3 font-medium">Placement</th>
                  <th className="px-5 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((student) => (
                  <tr key={student.id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-700">
                          {student.fullName.split(' ').slice(0, 2).map((part) => part[0]).join('')}
                        </span>
                        <div>
                          <p className="font-medium text-slate-900">{student.fullName}</p>
                          <p className="text-xs text-slate-500">{student.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-slate-600">{student.studentId}</td>
                    <td className="px-5 py-3 text-slate-600">{student.department}</td>
                    <td className="px-5 py-3 font-medium text-slate-900">{student.cgpa.toFixed(1)}</td>
                    <td className="px-5 py-3 text-slate-600">{student.backlogs}</td>
                    <td className="px-5 py-3"><StatusBadge status={student.placementStatus} /></td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-1">
                        <button onClick={() => setDetail(student)} className="inline-flex h-11 w-11 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700" title="View profile">
                          <Eye className="h-4 w-4" />
                        </button>
                        <button onClick={() => openEdit(student)} className="inline-flex h-11 w-11 items-center justify-center rounded-md text-slate-400 hover:bg-indigo-50 hover:text-indigo-600" title="Edit profile">
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button onClick={() => handleDelete(student)} className="inline-flex h-11 w-11 items-center justify-center rounded-md text-slate-400 hover:bg-red-50 hover:text-red-600" title="Delete profile">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Edit student profile' : 'Add a student'}
        description={editing ? 'Update academic details and placement status.' : 'A student login is created automatically with the default password student123.'}
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setFormOpen(false)}>Cancel</Button>
            <Button type="submit" form="student-form">{editing ? 'Save changes' : 'Create student'}</Button>
          </>
        }
      >
        <form id="student-form" onSubmit={submit} className="space-y-4">
          {error && <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Full name" required value={form.fullName} onChange={(event) => setForm({ ...form, fullName: event.target.value })} />
            <Input label="College email" type="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
            <Input label="Roll number" required value={form.studentId} onChange={(event) => setForm({ ...form, studentId: event.target.value })} placeholder="2027-CS-001" />
            <Select label="Department" value={form.department} onChange={(event) => setForm({ ...form, department: event.target.value })} options={DEPARTMENTS.map((item) => ({ value: item, label: item }))} />
            <Input label="Graduation year" type="number" min={2000} max={2100} required value={form.graduationYear} onChange={(event) => setForm({ ...form, graduationYear: Number(event.target.value) })} />
            <Input label="CGPA" type="number" step="0.01" min={0} max={10} required value={form.cgpa} onChange={(event) => setForm({ ...form, cgpa: Number(event.target.value) })} />
            <Input label="Backlogs" type="number" min={0} required value={form.backlogs} onChange={(event) => setForm({ ...form, backlogs: Number(event.target.value) })} />
            <Input label="Phone" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} placeholder="+91 98765 00000" />
            <Select label="Placement status" value={form.placementStatus} onChange={(event) => setForm({ ...form, placementStatus: event.target.value as Student['placementStatus'] })} options={[
              { value: 'not_placed', label: 'Not placed' },
              { value: 'placed', label: 'Placed' },
              { value: 'placed_multiple', label: 'Multiple offers' },
            ]} />
          </div>
          <Input
            label="Skills"
            value={skillsText}
            onChange={(event) => setSkillsText(event.target.value)}
            placeholder="React, Node.js, Python"
            hint="Separate skills with commas."
          />
        </form>
      </Modal>

      <Modal
        open={Boolean(detail)}
        onClose={() => setDetail(null)}
        title={detail?.fullName || 'Student profile'}
        description={detail ? `${detail.studentId} · ${detail.department}` : undefined}
        size="lg"
        footer={<Button variant="outline" onClick={() => setDetail(null)}>Close</Button>}
      >
        {detail && (
          <div className="space-y-5">
            <div className="grid gap-3 sm:grid-cols-4">
              {[
                ['CGPA', detail.cgpa.toFixed(2)],
                ['Backlogs', String(detail.backlogs)],
                ['Graduation', String(detail.graduationYear)],
                ['Placement', labelize(detail.placementStatus)],
              ].map(([label, value]) => (
                <div key={label} className="rounded-md bg-slate-50 p-3">
                  <p className="text-xs text-slate-500">{label}</p>
                  <p className="mt-1 text-sm font-semibold text-slate-900">{value}</p>
                </div>
              ))}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-md border border-slate-200 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Contact</p>
                <p className="mt-2 text-sm text-slate-700">{detail.email}</p>
                <p className="text-sm text-slate-500">{detail.phone || 'No phone on record'}</p>
              </div>
              <div className="rounded-md border border-slate-200 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Skills</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {detail.skills.length === 0 ? (
                    <span className="text-sm text-slate-400">No skills added.</span>
                  ) : (
                    detail.skills.map((skill) => <Badge key={skill} variant="primary">{skill}</Badge>)
                  )}
                </div>
              </div>
            </div>

            <div>
              <p className="mb-2 text-sm font-semibold text-slate-900">Applications</p>
              <div className="space-y-2">
                {data.applications.filter((application) => application.studentId === detail.id).length === 0 ? (
                  <p className="rounded-md bg-slate-50 p-3 text-sm text-slate-500">No applications submitted.</p>
                ) : (
                  data.applications
                    .filter((application) => application.studentId === detail.id)
                    .map((application) => {
                      const company = data.companies.find((entry) => entry.id === application.companyId)
                      return (
                        <div key={application.id} className="flex items-center justify-between rounded-md border border-slate-100 px-3 py-2">
                          <div>
                            <p className="text-sm font-medium text-slate-900">{company?.name || 'Company'}</p>
                            <p className="text-xs text-slate-500">Applied {formatDate(application.appliedDate)}</p>
                          </div>
                          <StatusBadge status={application.status} />
                        </div>
                      )
                    })
                )}
              </div>
            </div>

            <div>
              <p className="mb-2 text-sm font-semibold text-slate-900">Documents</p>
              <div className="flex flex-wrap gap-2">
                {data.documents.filter((document) => document.ownerId === detail.id).length === 0 ? (
                  <p className="text-sm text-slate-500">No documents uploaded.</p>
                ) : (
                  data.documents
                    .filter((document) => document.ownerId === detail.id)
                    .map((document) => (
                      <span key={document.id} className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs text-slate-600">
                        <Upload className="h-3.5 w-3.5 text-slate-400" /> {document.name}
                      </span>
                    ))
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
