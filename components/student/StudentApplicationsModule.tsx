"use client"

import { useMemo, useState } from 'react'
import { ClipboardList, Eye, Search, XCircle } from 'lucide-react'
import type { Application } from '@/types'
import { useStore } from '@/lib/store'
import { formatDate } from '@/lib/utils'
import { PageHeader } from '@/components/ui/page-header'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Card } from '@/components/ui/card'
import { StatusBadge } from '@/components/ui/status-badge'
import { Modal } from '@/components/ui/modal'
import { EmptyState } from '@/components/ui/empty-state'

export function StudentApplicationsModule({ onNavigate }: { onNavigate: (id: string) => void }) {
  const { data, session, withdrawApplication } = useStore()
  const student = data.students.find((entry) => entry.userId === session?.userId)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [selected, setSelected] = useState<Application | null>(null)

  const applications = useMemo(() => {
    const query = search.trim().toLowerCase()
    return data.applications
      .filter((application) => application.studentId === student?.id)
      .filter((application) => {
        const company = data.companies.find((entry) => entry.id === application.companyId)
        const drive = data.drives.find((entry) => entry.id === application.driveId)
        const matchesSearch = !query || [company?.name, drive?.role, drive?.title, application.status].join(' ').toLowerCase().includes(query)
        const matchesStatus = status === 'all' || application.status === status
        return matchesSearch && matchesStatus
      })
      .sort((a, b) => new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime())
  }, [data, student, search, status])

  if (!student) {
    return <EmptyState title="Profile not found" description="No student record is linked to this login." />
  }

  const activeCount = data.applications.filter(
    (application) => application.studentId === student.id && !['withdrawn', 'rejected', 'selected'].includes(application.status)
  ).length
  const selectedCount = data.applications.filter(
    (application) => application.studentId === student.id && application.status === 'selected'
  ).length

  const withdraw = (application: Application) => {
    if (window.confirm('Withdraw this application? This action cannot be undone.')) {
      withdrawApplication(application.id)
      setSelected(null)
    }
  }

  return (
    <div>
      <PageHeader
        title="My Applications"
        description={`${data.applications.filter((application) => application.studentId === student.id).length} applications submitted · track every stage in one place.`}
        actions={<Button variant="outline" onClick={() => onNavigate('opportunities')}>Browse opportunities</Button>}
      />

      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <div className="rounded-md border border-slate-200 bg-white p-4">
          <p className="text-xs uppercase tracking-wide text-slate-500">Active applications</p>
          <p className="mt-1 font-display text-2xl font-semibold text-ink">{activeCount}</p>
        </div>
        <div className="rounded-md border border-slate-200 bg-white p-4">
          <p className="text-xs uppercase tracking-wide text-slate-500">Selected</p>
          <p className="mt-1 font-display text-2xl font-semibold text-ink">{selectedCount}</p>
        </div>
        <div className="rounded-md border border-slate-200 bg-white p-4">
          <p className="text-xs uppercase tracking-wide text-slate-500">Total submitted</p>
          <p className="mt-1 font-display text-2xl font-semibold text-ink">{data.applications.filter((application) => application.studentId === student.id).length}</p>
        </div>
      </div>

      <Card className="mb-4">
        <div className="grid gap-3 p-4 md:grid-cols-[1fr_220px]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by company, role or status" className="pl-9" />
          </div>
          <Select value={status} onChange={(event) => setStatus(event.target.value)} options={[
            { value: 'all', label: 'All statuses' },
            { value: 'applied', label: 'Applied' },
            { value: 'under-review', label: 'Under review' },
            { value: 'shortlisted', label: 'Shortlisted' },
            { value: 'selected', label: 'Selected' },
            { value: 'rejected', label: 'Rejected' },
            { value: 'withdrawn', label: 'Withdrawn' },
          ]} />
        </div>
      </Card>

      {applications.length === 0 ? (
        <EmptyState
          icon={<ClipboardList className="h-6 w-6" />}
          title="No applications found"
          description="Apply to an eligible placement drive to start tracking your applications."
          action={<Button onClick={() => onNavigate('opportunities')}>Browse opportunities</Button>}
        />
      ) : (
        <div className="space-y-3">
          {applications.map((application) => {
            const drive = data.drives.find((entry) => entry.id === application.driveId)
            const company = data.companies.find((entry) => entry.id === application.companyId)
            return (
              <Card key={application.id} className="p-5">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold text-slate-900">{company?.name || 'Company'}</h3>
                      <StatusBadge status={application.status} />
                    </div>
                    <p className="mt-1 text-xs text-slate-500">{drive?.role || 'Role'} · {drive?.location || 'Location'}</p>
                    <p className="mt-1 text-xs text-slate-400">Applied {formatDate(application.appliedDate)} · Last updated {formatDate(application.lastUpdated)}</p>
                    {application.adminRemarks && (
                      <p className="mt-2 rounded-md bg-slate-50 px-3 py-2 text-xs text-slate-600">{application.adminRemarks}</p>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Button variant="outline" size="sm" onClick={() => setSelected(application)}>
                      <Eye className="h-3.5 w-3.5" /> Details
                    </Button>
                    {!['withdrawn', 'rejected', 'selected'].includes(application.status) && (
                      <Button variant="ghost" size="sm" className="text-red-600 hover:bg-red-50" onClick={() => withdraw(application)}>
                        <XCircle className="h-3.5 w-3.5" /> Withdraw
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title="Application details"
        description={selected ? data.companies.find((company) => company.id === selected.companyId)?.name : undefined}
        footer={<Button variant="outline" onClick={() => setSelected(null)}>Close</Button>}
      >
        {selected && (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-md bg-slate-50 p-3">
                <p className="text-xs text-slate-500">Status</p>
                <div className="mt-1"><StatusBadge status={selected.status} /></div>
              </div>
              <div className="rounded-md bg-slate-50 p-3">
                <p className="text-xs text-slate-500">Applied on</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">{formatDate(selected.appliedDate)}</p>
              </div>
              <div className="rounded-md bg-slate-50 p-3">
                <p className="text-xs text-slate-500">Last updated</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">{formatDate(selected.lastUpdated)}</p>
              </div>
            </div>
            <div className="rounded-md border border-slate-200 p-4 text-sm">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Drive</p>
              <p className="mt-2 font-medium text-slate-900">{data.drives.find((drive) => drive.id === selected.driveId)?.title}</p>
              <p className="mt-1 text-slate-600">{data.drives.find((drive) => drive.id === selected.driveId)?.role}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Admin remarks</p>
              <p className="mt-1 text-sm text-slate-600">{selected.adminRemarks || 'No remarks added.'}</p>
            </div>
            {!['withdrawn', 'rejected', 'selected'].includes(selected.status) && (
              <Button variant="danger" className="w-full" onClick={() => withdraw(selected)}>
                <XCircle className="h-4 w-4" /> Withdraw application
              </Button>
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}
