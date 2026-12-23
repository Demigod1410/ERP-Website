"use client"

import { useMemo, useState } from 'react'
import { ClipboardList, Download, Eye, Search } from 'lucide-react'
import type { Application, ApplicationStatus } from '@/types'
import { useStore } from '@/lib/store'
import { APPLICATION_STATUSES, labelize, selectOptions } from '@/lib/constants'
import { downloadCsv, formatDate } from '@/lib/utils'
import { PageHeader } from '@/components/ui/page-header'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Card } from '@/components/ui/card'
import { StatusBadge } from '@/components/ui/status-badge'
import { Modal } from '@/components/ui/modal'
import { EmptyState } from '@/components/ui/empty-state'

export function ApplicationsModule() {
  const { data, updateApplicationStatus } = useStore()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [driveFilter, setDriveFilter] = useState('all')
  const [selected, setSelected] = useState<Application | null>(null)
  const [nextStatus, setNextStatus] = useState<ApplicationStatus>('applied')
  const [remarks, setRemarks] = useState('')

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return data.applications
      .filter((application) => {
        const student = data.students.find((entry) => entry.id === application.studentId)
        const company = data.companies.find((entry) => entry.id === application.companyId)
        const drive = data.drives.find((entry) => entry.id === application.driveId)
        const matchesSearch =
          !query ||
          [student?.fullName, student?.studentId, company?.name, drive?.title, drive?.role]
            .filter(Boolean)
            .join(' ')
            .toLowerCase()
            .includes(query)
        const matchesStatus = status === 'all' || application.status === status
        const matchesDrive = driveFilter === 'all' || application.driveId === driveFilter
        return matchesSearch && matchesStatus && matchesDrive
      })
      .sort((a, b) => new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime())
  }, [data, search, status, driveFilter])

  const openManage = (application: Application) => {
    setSelected(application)
    setNextStatus(application.status)
    setRemarks(application.adminRemarks)
  }

  const save = () => {
    if (!selected) return
    updateApplicationStatus(selected.id, nextStatus, remarks)
    setSelected(null)
  }

  const exportRows = () =>
    downloadCsv(
      'applications.csv',
      filtered.map((application) => {
        const student = data.students.find((entry) => entry.id === application.studentId)
        const company = data.companies.find((entry) => entry.id === application.companyId)
        const drive = data.drives.find((entry) => entry.id === application.driveId)
        return {
          ID: application.id,
          Student: student?.fullName || '',
          'Roll number': student?.studentId || '',
          Company: company?.name || '',
          Role: drive?.role || '',
          Status: labelize(application.status),
          Applied: formatDate(application.appliedDate),
          Remarks: application.adminRemarks,
        }
      })
    )

  const statusCounts = APPLICATION_STATUSES.map((entry) => ({
    status: entry,
    count: data.applications.filter((application) => application.status === entry).length,
  })).filter((entry) => entry.count > 0)

  return (
    <div>
      <PageHeader
        title="Applications"
        description={`${data.applications.length} applications received across all placement drives.`}
        actions={<Button variant="outline" onClick={exportRows} disabled={filtered.length === 0}><Download className="h-4 w-4" /> Export CSV</Button>}
      />

      <div className="mb-4 grid gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {statusCounts.slice(0, 5).map((entry) => (
          <div key={entry.status} className="rounded-md border border-slate-200 bg-white px-3 py-2">
            <p className="text-[11px] uppercase tracking-wide text-slate-500">{labelize(entry.status)}</p>
            <p className="font-display text-lg font-semibold text-ink">{entry.count}</p>
          </div>
        ))}
      </div>

      <Card className="mb-4">
        <div className="grid gap-3 p-4 md:grid-cols-[1fr_180px_220px]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by student, roll number, company or role" className="pl-9" />
          </div>
          <Select value={status} onChange={(event) => setStatus(event.target.value)} options={[{ value: 'all', label: 'All statuses' }, ...selectOptions(APPLICATION_STATUSES)]} />
          <Select value={driveFilter} onChange={(event) => setDriveFilter(event.target.value)} options={[{ value: 'all', label: 'All drives' }, ...data.drives.map((drive) => ({ value: drive.id, label: drive.title }))]} />
        </div>
      </Card>

      <Card>
        {filtered.length === 0 ? (
          <div className="p-6">
            <EmptyState icon={<ClipboardList className="h-6 w-6" />} title="No applications found" description="Applications submitted by students will appear here." />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Student</th>
                  <th className="px-5 py-3 font-medium">Company / role</th>
                  <th className="px-5 py-3 font-medium">Applied</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Remarks</th>
                  <th className="px-5 py-3 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((application) => {
                  const student = data.students.find((entry) => entry.id === application.studentId)
                  const company = data.companies.find((entry) => entry.id === application.companyId)
                  const drive = data.drives.find((entry) => entry.id === application.driveId)
                  return (
                    <tr key={application.id} className="hover:bg-slate-50/60">
                      <td className="px-5 py-3">
                        <p className="font-medium text-slate-900">{student?.fullName || 'Unknown student'}</p>
                        <p className="text-xs text-slate-500">{student?.studentId} · {student?.department}</p>
                      </td>
                      <td className="px-5 py-3">
                        <p className="font-medium text-slate-700">{company?.name || '—'}</p>
                        <p className="text-xs text-slate-500">{drive?.role || drive?.title}</p>
                      </td>
                      <td className="px-5 py-3 text-xs text-slate-500">{formatDate(application.appliedDate)}</td>
                      <td className="px-5 py-3"><StatusBadge status={application.status} /></td>
                      <td className="max-w-[220px] px-5 py-3 text-xs text-slate-500">{application.adminRemarks || '—'}</td>
                      <td className="px-5 py-3 text-right">
                        <Button variant="outline" size="sm" onClick={() => openManage(application)}>
                          <Eye className="h-3.5 w-3.5" /> Review
                        </Button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title="Review application"
        description={selected ? `${data.students.find((entry) => entry.id === selected.studentId)?.fullName || 'Student'} · ${data.companies.find((entry) => entry.id === selected.companyId)?.name || 'Company'}` : undefined}
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setSelected(null)}>Cancel</Button>
            <Button onClick={save}>Update application</Button>
          </>
        }
      >
        {selected && (
          <div className="space-y-5">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-md bg-slate-50 p-3">
                <p className="text-xs text-slate-500">Student</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">{data.students.find((entry) => entry.id === selected.studentId)?.fullName}</p>
                <p className="text-xs text-slate-500">CGPA {data.students.find((entry) => entry.id === selected.studentId)?.cgpa}</p>
              </div>
              <div className="rounded-md bg-slate-50 p-3">
                <p className="text-xs text-slate-500">Drive</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">{data.drives.find((entry) => entry.id === selected.driveId)?.title}</p>
                <p className="text-xs text-slate-500">{data.drives.find((entry) => entry.id === selected.driveId)?.role}</p>
              </div>
              <div className="rounded-md bg-slate-50 p-3">
                <p className="text-xs text-slate-500">Applied on</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">{formatDate(selected.appliedDate)}</p>
                <p className="text-xs text-slate-500">Updated {formatDate(selected.lastUpdated)}</p>
              </div>
            </div>

            <Select
              label="Application status"
              value={nextStatus}
              onChange={(event) => setNextStatus(event.target.value as ApplicationStatus)}
              options={selectOptions(APPLICATION_STATUSES)}
            />

            <Textarea
              label="Admin remarks"
              value={remarks}
              onChange={(event) => setRemarks(event.target.value)}
              placeholder="Add notes about shortlisting, interview feedback or rejection reasons."
              rows={4}
            />

            <div className="rounded-md border border-slate-200 p-3 text-xs text-slate-500">
              The student receives an in-app notification whenever the application status is updated.
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
