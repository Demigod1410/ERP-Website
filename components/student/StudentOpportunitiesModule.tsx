"use client"

import { useMemo, useState } from 'react'
import { Briefcase, CalendarDays, CheckCircle2, MapPin, Search, XCircle } from 'lucide-react'
import type { PlacementDrive } from '@/types'
import { useStore } from '@/lib/store'
import { formatCurrency, formatDate, getEligibility, isDriveOpen } from '@/lib/utils'
import { PageHeader } from '@/components/ui/page-header'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { StatusBadge } from '@/components/ui/status-badge'
import { Modal } from '@/components/ui/modal'
import { EmptyState } from '@/components/ui/empty-state'

export function StudentOpportunitiesModule() {
  const { data, session, applyToDrive } = useStore()
  const student = data.students.find((entry) => entry.userId === session?.userId)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('eligible')
  const [selected, setSelected] = useState<PlacementDrive | null>(null)
  const [feedback, setFeedback] = useState('')

  const myApplications = data.applications.filter((application) => application.studentId === student?.id)

  const drives = useMemo(() => {
    if (!student) return []
    const query = search.trim().toLowerCase()
    return data.drives
      .filter((drive) => {
        const company = data.companies.find((entry) => entry.id === drive.companyId)
        const matchesSearch = !query || [drive.title, drive.role, drive.location, company?.name].join(' ').toLowerCase().includes(query)
        const eligibility = getEligibility(student, drive)
        if (filter === 'eligible') return matchesSearch && isDriveOpen(drive) && eligibility.eligible
        if (filter === 'open') return matchesSearch && isDriveOpen(drive)
        if (filter === 'applied') return matchesSearch && myApplications.some((application) => application.driveId === drive.id)
        return matchesSearch
      })
      .sort((a, b) => new Date(a.applicationClosingDate).getTime() - new Date(b.applicationClosingDate).getTime())
  }, [data.drives, data.companies, student, search, filter, myApplications])

  if (!student) {
    return <EmptyState title="Profile not found" description="No student record is linked to this login." />
  }

  const apply = (drive: PlacementDrive) => {
    setFeedback('')
    const result = applyToDrive(student.id, drive.id)
    if (!result.ok) {
      setFeedback(result.error || 'Unable to apply.')
      return
    }
    setFeedback(`Application submitted for ${drive.title}.`)
    setSelected(null)
  }

  return (
    <div>
      <PageHeader
        title="Placement Opportunities"
        description={`${drives.length} drives shown · eligibility is checked against CGPA, backlogs, department and graduation year.`}
      />

      <Card className="mb-4">
        <div className="grid gap-3 p-4 md:grid-cols-[1fr_220px]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by role, company or location" className="pl-9" />
          </div>
          <Select value={filter} onChange={(event) => setFilter(event.target.value)} options={[
            { value: 'eligible', label: 'Eligible & open' },
            { value: 'open', label: 'All open drives' },
            { value: 'applied', label: 'Applied drives' },
            { value: 'all', label: 'All drives' },
          ]} />
        </div>
      </Card>

      {feedback && (
        <div className="mb-4 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{feedback}</div>
      )}

      {drives.length === 0 ? (
        <EmptyState
          icon={<Briefcase className="h-6 w-6" />}
          title="No drives match this view"
          description="Try switching the filter or check back when new placement drives are published."
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {drives.map((drive) => {
            const company = data.companies.find((entry) => entry.id === drive.companyId)
            const eligibility = getEligibility(student, drive)
            const application = myApplications.find((entry) => entry.driveId === drive.id)
            return (
              <Card key={drive.id} className="flex flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-emerald-50 text-sm font-bold text-emerald-700">
                      {company?.name.slice(0, 2).toUpperCase() || 'CO'}
                    </span>
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900">{drive.role}</h3>
                      <p className="text-xs text-slate-500">{company?.name} · {drive.employmentType}</p>
                      <div className="mt-1 flex flex-wrap gap-1.5">
                        <Badge variant="success">{formatCurrency(drive.ctc)}</Badge>
                        <Badge variant="primary">CGPA ≥ {drive.minCgpa}</Badge>
                        <Badge>Backlogs ≤ {drive.maxBacklogs}</Badge>
                      </div>
                    </div>
                  </div>
                  <StatusBadge status={drive.status} />
                </div>

                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {drive.location}</span>
                  <span className="inline-flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" /> Apply by {formatDate(drive.applicationClosingDate)}</span>
                </div>

                <p className="mt-3 line-clamp-2 flex-1 text-xs leading-5 text-slate-600">{drive.description}</p>

                <div className="mt-3 border-t border-slate-100 pt-3">
                  {application ? (
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700"><CheckCircle2 className="h-4 w-4" /> Applied</span>
                      <StatusBadge status={application.status} />
                    </div>
                  ) : eligibility.eligible && isDriveOpen(drive) ? (
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700"><CheckCircle2 className="h-4 w-4" /> You are eligible</span>
                      <Button size="sm" onClick={() => { setSelected(drive); setFeedback('') }}>View & apply</Button>
                    </div>
                  ) : (
                    <div className="flex items-start justify-between gap-2">
                      <span className="inline-flex items-start gap-1.5 text-xs text-amber-700">
                        <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        {!isDriveOpen(drive) ? 'Applications are not open' : eligibility.reasons.join(' · ')}
                      </span>
                      <Button size="sm" variant="outline" onClick={() => { setSelected(drive); setFeedback('') }}>Details</Button>
                    </div>
                  )}
                </div>
              </Card>
            )
          })}
        </div>
      )}

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? selected.role : 'Drive details'}
        description={selected ? data.companies.find((company) => company.id === selected.companyId)?.name : undefined}
        size="lg"
        footer={
          selected && (
            <>
              <Button variant="outline" onClick={() => setSelected(null)}>Close</Button>
              {student && getEligibility(student, selected).eligible && isDriveOpen(selected) && !myApplications.some((application) => application.driveId === selected.id) ? (
                <Button onClick={() => apply(selected)}>Apply now</Button>
              ) : null}
            </>
          )
        }
      >
        {selected && (
          <div className="space-y-5">
            <div className="grid gap-3 sm:grid-cols-4">
              {[
                ['Package', formatCurrency(selected.ctc)],
                ['Min CGPA', String(selected.minCgpa)],
                ['Max backlogs', String(selected.maxBacklogs)],
                ['Drive date', formatDate(selected.driveDate)],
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
                <p className="mt-2 text-slate-700">Applications: {formatDate(selected.applicationOpeningDate)} – {formatDate(selected.applicationClosingDate)}</p>
                <p className="mt-1 text-slate-700">Drive date: {formatDate(selected.driveDate)}</p>
                <p className="mt-1 text-slate-700">Location: {selected.location}</p>
              </div>
              <div className="rounded-md border border-slate-200 p-4 text-sm">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Eligibility</p>
                <p className="mt-2 text-slate-700">Departments: {selected.eligibleDepartments.join(', ') || 'All'}</p>
                <p className="mt-1 text-slate-700">Years: {selected.eligibleGraduationYears.join(', ') || 'Any'}</p>
                <p className="mt-1 text-slate-700">Skills: {selected.requiredSkills.join(', ') || 'Not specified'}</p>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Job description</p>
              <p className="mt-2 text-sm leading-6 text-slate-600">{selected.description || 'No description provided.'}</p>
            </div>

            {student && (
              <div className={`rounded-md border p-4 ${getEligibility(student, selected).eligible ? 'border-emerald-200 bg-emerald-50' : 'border-amber-200 bg-amber-50'}`}>
                <p className={`text-sm font-semibold ${getEligibility(student, selected).eligible ? 'text-emerald-800' : 'text-amber-800'}`}>
                  {getEligibility(student, selected).eligible ? 'You meet the eligibility criteria' : 'You are not eligible for this drive'}
                </p>
                {!getEligibility(student, selected).eligible && (
                  <ul className="mt-1 list-inside list-disc text-xs text-amber-700">
                    {getEligibility(student, selected).reasons.map((reason) => <li key={reason}>{reason}</li>)}
                  </ul>
                )}
              </div>
            )}

            {myApplications.some((application) => application.driveId === selected.id) && (
              <div className="rounded-md border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                You have already applied to this drive.
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}
