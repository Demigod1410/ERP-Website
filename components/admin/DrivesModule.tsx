"use client"

import { useMemo, useState } from 'react'
import { Briefcase, CalendarDays, MapPin, Pencil, Plus, Search, Trash2, Users } from 'lucide-react'
import type { PlacementDrive } from '@/types'
import { useStore } from '@/lib/store'
import { DEPARTMENTS, DRIVE_STATUSES, labelize, selectOptions } from '@/lib/constants'
import { formatCurrency, formatDate } from '@/lib/utils'
import { PageHeader } from '@/components/ui/page-header'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { StatusBadge } from '@/components/ui/status-badge'
import { Modal } from '@/components/ui/modal'
import { EmptyState } from '@/components/ui/empty-state'

interface DriveFormState {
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
  eligibleGraduationYears: string
  requiredSkills: string
  qualifications: string
  applicationOpeningDate: string
  applicationClosingDate: string
  driveDate: string
  status: PlacementDrive['status']
}

const emptyForm: DriveFormState = {
  companyId: '',
  title: '',
  role: '',
  description: '',
  location: '',
  employmentType: 'full-time',
  ctc: 500000,
  minCgpa: 7,
  maxBacklogs: 0,
  eligibleDepartments: DEPARTMENTS,
  eligibleGraduationYears: '2027',
  requiredSkills: '',
  qualifications: 'B.Tech / B.E.',
  applicationOpeningDate: new Date().toISOString().slice(0, 10),
  applicationClosingDate: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
  driveDate: new Date(Date.now() + 21 * 86400000).toISOString().slice(0, 10),
  status: 'open',
}

export function DrivesModule() {
  const { data, saveDrive, deleteDrive } = useStore()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [companyFilter, setCompanyFilter] = useState('all')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<PlacementDrive | null>(null)
  const [detail, setDetail] = useState<PlacementDrive | null>(null)
  const [form, setForm] = useState<DriveFormState>(emptyForm)
  const [error, setError] = useState('')

  const companyName = (id: string) => data.companies.find((company) => company.id === id)?.name || 'Unknown company'

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return data.drives.filter((drive) => {
      const matchesSearch =
        !query || [drive.title, drive.role, drive.location, companyName(drive.companyId)].join(' ').toLowerCase().includes(query)
      const matchesStatus = status === 'all' || drive.status === status
      const matchesCompany = companyFilter === 'all' || drive.companyId === companyFilter
      return matchesSearch && matchesStatus && matchesCompany
    })
  }, [data.drives, data.companies, search, status, companyFilter])

  const openCreate = () => {
    setEditing(null)
    setForm({ ...emptyForm, companyId: data.companies[0]?.id || '' })
    setError('')
    setFormOpen(true)
  }

  const openEdit = (drive: PlacementDrive) => {
    setEditing(drive)
    setForm({
      companyId: drive.companyId,
      title: drive.title,
      role: drive.role,
      description: drive.description,
      location: drive.location,
      employmentType: drive.employmentType,
      ctc: drive.ctc,
      minCgpa: drive.minCgpa,
      maxBacklogs: drive.maxBacklogs,
      eligibleDepartments: drive.eligibleDepartments,
      eligibleGraduationYears: drive.eligibleGraduationYears.join(', '),
      requiredSkills: drive.requiredSkills.join(', '),
      qualifications: drive.qualifications,
      applicationOpeningDate: drive.applicationOpeningDate.slice(0, 10),
      applicationClosingDate: drive.applicationClosingDate.slice(0, 10),
      driveDate: drive.driveDate.slice(0, 10),
      status: drive.status,
    })
    setError('')
    setFormOpen(true)
  }

  const toggleDepartment = (department: string) => {
    setForm((prev) => ({
      ...prev,
      eligibleDepartments: prev.eligibleDepartments.includes(department)
        ? prev.eligibleDepartments.filter((item) => item !== department)
        : [...prev.eligibleDepartments, department],
    }))
  }

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    setError('')
    try {
      const opening = new Date(form.applicationOpeningDate)
      const closing = new Date(form.applicationClosingDate)
      const driveDate = new Date(form.driveDate)
      if ([opening, closing, driveDate].some((date) => Number.isNaN(date.getTime()))) {
        throw new Error('Please provide valid dates.')
      }
      if (closing < opening) throw new Error('The application closing date must be after the opening date.')
      saveDrive(
        {
          companyId: form.companyId,
          title: form.title,
          role: form.role,
          description: form.description,
          location: form.location,
          employmentType: form.employmentType,
          ctc: form.ctc,
          minCgpa: form.minCgpa,
          maxBacklogs: form.maxBacklogs,
          eligibleDepartments: form.eligibleDepartments,
          eligibleGraduationYears: form.eligibleGraduationYears
            .split(',')
            .map((value) => Number(value.trim()))
            .filter((value) => Number.isFinite(value) && value > 0),
          requiredSkills: form.requiredSkills.split(',').map((value) => value.trim()).filter(Boolean),
          qualifications: form.qualifications,
          applicationOpeningDate: opening.toISOString(),
          applicationClosingDate: closing.toISOString(),
          driveDate: driveDate.toISOString(),
          status: form.status,
        },
        editing?.id
      )
      setFormOpen(false)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to save drive.')
    }
  }

  const handleDelete = (drive: PlacementDrive) => {
    if (window.confirm(`Delete “${drive.title}”? Related applications, interviews and placements will also be removed.`)) {
      deleteDrive(drive.id)
    }
  }

  return (
    <div>
      <PageHeader
        title="Placement Drives"
        description={`${data.drives.length} drives created · job details and eligibility live directly on the drive record.`}
        actions={<Button onClick={openCreate} disabled={data.companies.length === 0}><Plus className="h-4 w-4" /> Create drive</Button>}
      />

      {data.companies.length === 0 && (
        <div className="mb-4 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Add a company before creating a placement drive.
        </div>
      )}

      <Card className="mb-4">
        <div className="grid gap-3 p-4 md:grid-cols-[1fr_180px_200px]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search drives, roles or companies" className="pl-9" />
          </div>
          <Select value={status} onChange={(event) => setStatus(event.target.value)} options={[{ value: 'all', label: 'All statuses' }, ...selectOptions(DRIVE_STATUSES)]} />
          <Select value={companyFilter} onChange={(event) => setCompanyFilter(event.target.value)} options={[{ value: 'all', label: 'All companies' }, ...data.companies.map((company) => ({ value: company.id, label: company.name }))]} />
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState icon={<Briefcase className="h-6 w-6" />} title="No drives found" description="Create a drive to open applications for students." action={<Button onClick={openCreate} disabled={data.companies.length === 0}><Plus className="h-4 w-4" /> Create drive</Button>} />
      ) : (
        <div className="space-y-3">
          {filtered.map((drive) => {
            const applications = data.applications.filter((application) => application.driveId === drive.id)
            return (
              <Card key={drive.id} className="p-5">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="flex items-start gap-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-slate-100 text-indigo-700">
                      <Briefcase className="h-5 w-5" />
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-semibold text-slate-900">{drive.title}</h3>
                        <StatusBadge status={drive.status} />
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500">{companyName(drive.companyId)} · {drive.role}</p>
                      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {drive.location}</span>
                        <span className="inline-flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" /> Drive {formatDate(drive.driveDate)}</span>
                        <span className="inline-flex items-center gap-1"><Users className="h-3.5 w-3.5" /> {applications.length} application{applications.length === 1 ? '' : 's'}</span>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        <Badge variant="success">{formatCurrency(drive.ctc)}</Badge>
                        <Badge variant="primary">CGPA ≥ {drive.minCgpa}</Badge>
                        <Badge>Backlogs ≤ {drive.maxBacklogs}</Badge>
                        <Badge variant="info">{drive.employmentType}</Badge>
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <Button variant="outline" size="sm" onClick={() => setDetail(drive)}>Details</Button>
                    <button onClick={() => openEdit(drive)} className="inline-flex h-11 w-11 items-center justify-center rounded-md text-slate-400 hover:bg-indigo-50 hover:text-indigo-600" title="Edit drive"><Pencil className="h-4 w-4" /></button>
                    <button onClick={() => handleDelete(drive)} className="inline-flex h-11 w-11 items-center justify-center rounded-md text-slate-400 hover:bg-red-50 hover:text-red-600" title="Delete drive"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 border-t border-slate-100 pt-3 text-xs text-slate-500">
                  <span>Applications: {formatDate(drive.applicationOpeningDate)} → {formatDate(drive.applicationClosingDate)}</span>
                  <span>Eligible: {drive.eligibleDepartments.join(', ') || 'All departments'}</span>
                  <span>Years: {drive.eligibleGraduationYears.join(', ') || 'Any'}</span>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Edit placement drive' : 'Create a placement drive'}
        description="Job information is stored directly on the drive; no separate job record is needed."
        size="xl"
        footer={
          <>
            <Button variant="outline" onClick={() => setFormOpen(false)}>Cancel</Button>
            <Button type="submit" form="drive-form">{editing ? 'Save changes' : 'Create drive'}</Button>
          </>
        }
      >
        <form id="drive-form" onSubmit={submit} className="space-y-5">
          {error && <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
          <div className="grid gap-4 sm:grid-cols-2">
            <Select label="Company" required value={form.companyId} onChange={(event) => setForm({ ...form, companyId: event.target.value })} options={data.companies.map((company) => ({ value: company.id, label: company.name }))} />
            <Input label="Drive title" required value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="Campus Recruitment Drive 2027" />
            <Input label="Job role" required value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })} placeholder="Software Engineer" />
            <Input label="Job location" required value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} placeholder="Bengaluru" />
            <Select label="Employment type" value={form.employmentType} onChange={(event) => setForm({ ...form, employmentType: event.target.value as DriveFormState['employmentType'] })} options={[{ value: 'full-time', label: 'Full-time' }, { value: 'internship', label: 'Internship' }]} />
            <Input label="CTC (annual, ₹)" type="number" min={0} required value={form.ctc} onChange={(event) => setForm({ ...form, ctc: Number(event.target.value) })} />
            <Input label="Minimum CGPA" type="number" step="0.1" min={0} max={10} value={form.minCgpa} onChange={(event) => setForm({ ...form, minCgpa: Number(event.target.value) })} />
            <Input label="Maximum backlogs" type="number" min={0} value={form.maxBacklogs} onChange={(event) => setForm({ ...form, maxBacklogs: Number(event.target.value) })} />
            <Input label="Application opens" type="date" value={form.applicationOpeningDate} onChange={(event) => setForm({ ...form, applicationOpeningDate: event.target.value })} />
            <Input label="Application closes" type="date" value={form.applicationClosingDate} onChange={(event) => setForm({ ...form, applicationClosingDate: event.target.value })} />
            <Input label="Drive date" type="date" value={form.driveDate} onChange={(event) => setForm({ ...form, driveDate: event.target.value })} />
            <Select label="Status" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value as PlacementDrive['status'] })} options={selectOptions(DRIVE_STATUSES)} />
            <Input label="Eligible graduation years" value={form.eligibleGraduationYears} onChange={(event) => setForm({ ...form, eligibleGraduationYears: event.target.value })} placeholder="2027, 2028" hint="Comma-separated years." />
            <Input label="Required skills" value={form.requiredSkills} onChange={(event) => setForm({ ...form, requiredSkills: event.target.value })} placeholder="React, Node.js, SQL" hint="Comma-separated skills." />
          </div>

          <div>
            <p className="mb-2 text-sm font-medium text-slate-700">Eligible departments</p>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {DEPARTMENTS.map((department) => (
                <label key={department} className="flex items-center gap-2 rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={form.eligibleDepartments.includes(department)}
                    onChange={() => toggleDepartment(department)}
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  {department}
                </label>
              ))}
            </div>
          </div>

          <Textarea label="Qualifications" value={form.qualifications} onChange={(event) => setForm({ ...form, qualifications: event.target.value })} rows={2} />
          <Textarea label="Job description" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} rows={3} />
        </form>
      </Modal>

      <Modal
        open={Boolean(detail)}
        onClose={() => setDetail(null)}
        title={detail?.title || 'Drive details'}
        description={detail ? `${companyName(detail.companyId)} · ${detail.role}` : undefined}
        size="lg"
        footer={<Button variant="outline" onClick={() => setDetail(null)}>Close</Button>}
      >
        {detail && (
          <div className="space-y-5">
            <div className="grid gap-3 sm:grid-cols-4">
              {[
                ['CTC', formatCurrency(detail.ctc)],
                ['Min CGPA', String(detail.minCgpa)],
                ['Backlogs', String(detail.maxBacklogs)],
                ['Status', labelize(detail.status)],
              ].map(([label, value]) => (
                <div key={label} className="rounded-md bg-slate-50 p-3">
                  <p className="text-xs text-slate-500">{label}</p>
                  <p className="mt-1 text-sm font-semibold text-slate-900">{value}</p>
                </div>
              ))}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-md border border-slate-200 p-4 text-sm">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Timeline</p>
                <p className="mt-2 text-slate-700">Applications: {formatDate(detail.applicationOpeningDate)} – {formatDate(detail.applicationClosingDate)}</p>
                <p className="mt-1 text-slate-700">Drive date: {formatDate(detail.driveDate)}</p>
              </div>
              <div className="rounded-md border border-slate-200 p-4 text-sm">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Eligibility</p>
                <p className="mt-2 text-slate-700">Departments: {detail.eligibleDepartments.join(', ') || 'All'}</p>
                <p className="mt-1 text-slate-700">Years: {detail.eligibleGraduationYears.join(', ') || 'Any'}</p>
                <p className="mt-1 text-slate-700">Skills: {detail.requiredSkills.join(', ') || 'Not specified'}</p>
              </div>
            </div>
            <div>
              <p className="mb-2 text-sm font-semibold text-slate-900">Applications ({data.applications.filter((application) => application.driveId === detail.id).length})</p>
              <div className="space-y-2">
                {data.applications.filter((application) => application.driveId === detail.id).length === 0 ? (
                  <p className="rounded-md bg-slate-50 p-3 text-sm text-slate-500">No applications yet.</p>
                ) : (
                  data.applications
                    .filter((application) => application.driveId === detail.id)
                    .map((application) => {
                      const student = data.students.find((entry) => entry.id === application.studentId)
                      return (
                        <div key={application.id} className="flex items-center justify-between rounded-md border border-slate-100 px-3 py-2">
                          <div>
                            <p className="text-sm font-medium text-slate-900">{student?.fullName || 'Student'}</p>
                            <p className="text-xs text-slate-500">{student?.department} · CGPA {student?.cgpa}</p>
                          </div>
                          <StatusBadge status={application.status} />
                        </div>
                      )
                    })
                )}
              </div>
            </div>
            {detail.description && (
              <div>
                <p className="mb-1 text-sm font-semibold text-slate-900">Job description</p>
                <p className="text-sm leading-6 text-slate-600">{detail.description}</p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}
