"use client"

import { useMemo, useState } from 'react'
import { Award, Download, Pencil, Plus, Search, Trash2, Trophy } from 'lucide-react'
import type { Placement } from '@/types'
import { useStore } from '@/lib/store'
import { downloadCsv, formatCurrency, formatDate } from '@/lib/utils'
import { PageHeader } from '@/components/ui/page-header'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Card } from '@/components/ui/card'
import { StatusBadge } from '@/components/ui/status-badge'
import { Modal } from '@/components/ui/modal'
import { EmptyState } from '@/components/ui/empty-state'

interface PlacementFormState {
  studentId: string
  companyId: string
  driveId: string
  ctc: number
  jobTitle: string
  selectionDate: string
  offerLetter: string
  status: Placement['status']
}

const emptyForm: PlacementFormState = {
  studentId: '',
  companyId: '',
  driveId: '',
  ctc: 500000,
  jobTitle: '',
  selectionDate: new Date().toISOString().slice(0, 10),
  offerLetter: '',
  status: 'selected',
}

export function PlacementsModule() {
  const { data, savePlacement, deletePlacement } = useStore()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Placement | null>(null)
  const [form, setForm] = useState<PlacementFormState>(emptyForm)
  const [error, setError] = useState('')

  const studentName = (id: string) => data.students.find((student) => student.id === id)?.fullName || 'Student'
  const companyName = (id: string) => data.companies.find((company) => company.id === id)?.name || 'Company'

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return data.placements.filter((placement) => {
      const matchesSearch =
        !query ||
        [studentName(placement.studentId), companyName(placement.companyId), placement.jobTitle]
          .join(' ')
          .toLowerCase()
          .includes(query)
      const matchesStatus = status === 'all' || placement.status === status
      return matchesSearch && matchesStatus
    })
  }, [data.placements, data.students, data.companies, search, status])

  const selectedPlacements = data.placements.filter((placement) => placement.status === 'selected')
  const highest = selectedPlacements.reduce((max, placement) => Math.max(max, placement.ctc), 0)
  const average = selectedPlacements.length
    ? Math.round(selectedPlacements.reduce((sum, placement) => sum + placement.ctc, 0) / selectedPlacements.length)
    : 0

  const openCreate = () => {
    setEditing(null)
    setForm({
      ...emptyForm,
      studentId: data.students[0]?.id || '',
      companyId: data.companies[0]?.id || '',
      driveId: data.drives[0]?.id || '',
    })
    setError('')
    setFormOpen(true)
  }

  const openEdit = (placement: Placement) => {
    setEditing(placement)
    setForm({
      studentId: placement.studentId,
      companyId: placement.companyId,
      driveId: placement.driveId,
      ctc: placement.ctc,
      jobTitle: placement.jobTitle,
      selectionDate: placement.selectionDate.slice(0, 10),
      offerLetter: placement.offerLetter || '',
      status: placement.status,
    })
    setError('')
    setFormOpen(true)
  }

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    setError('')
    try {
      const selectionDate = new Date(form.selectionDate)
      if (Number.isNaN(selectionDate.getTime())) throw new Error('Please select a valid selection date.')
      savePlacement(
        {
          studentId: form.studentId,
          companyId: form.companyId,
          driveId: form.driveId,
          ctc: form.ctc,
          jobTitle: form.jobTitle,
          selectionDate: selectionDate.toISOString(),
          offerLetter: form.offerLetter || null,
          status: form.status,
        },
        editing?.id
      )
      setFormOpen(false)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to save placement.')
    }
  }

  const handleDelete = (placement: Placement) => {
    if (window.confirm(`Remove the placement record for ${studentName(placement.studentId)}?`)) {
      deletePlacement(placement.id)
    }
  }

  const exportRows = () =>
    downloadCsv(
      'placements.csv',
      filtered.map((placement) => ({
        Student: studentName(placement.studentId),
        Company: companyName(placement.companyId),
        Role: placement.jobTitle,
        CTC: placement.ctc,
        'Selection date': formatDate(placement.selectionDate),
        Status: placement.status,
      }))
    )

  return (
    <div>
      <PageHeader
        title="Placement Results"
        description={`${selectedPlacements.length} offers published · record selections and keep student placement status in sync.`}
        actions={
          <>
            <Button variant="outline" onClick={exportRows} disabled={filtered.length === 0}><Download className="h-4 w-4" /> Export CSV</Button>
            <Button onClick={openCreate} disabled={data.students.length === 0 || data.companies.length === 0}><Plus className="h-4 w-4" /> Record placement</Button>
          </>
        }
      />

      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <div className="rounded-md border border-slate-200 bg-white p-4">
          <p className="text-xs uppercase tracking-wide text-slate-500">Offers published</p>
          <p className="mt-1 font-display text-2xl font-semibold text-ink">{selectedPlacements.length}</p>
        </div>
        <div className="rounded-md border border-slate-200 bg-white p-4">
          <p className="text-xs uppercase tracking-wide text-slate-500">Highest package</p>
          <p className="mt-1 font-display text-2xl font-semibold text-ink">{highest ? formatCurrency(highest) : '—'}</p>
        </div>
        <div className="rounded-md border border-slate-200 bg-white p-4">
          <p className="text-xs uppercase tracking-wide text-slate-500">Average package</p>
          <p className="mt-1 font-display text-2xl font-semibold text-ink">{average ? formatCurrency(average) : '—'}</p>
        </div>
      </div>

      <Card className="mb-4">
        <div className="grid gap-3 p-4 md:grid-cols-[1fr_200px]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by student, company or role" className="pl-9" />
          </div>
          <Select value={status} onChange={(event) => setStatus(event.target.value)} options={[
            { value: 'all', label: 'All statuses' },
            { value: 'selected', label: 'Selected' },
            { value: 'pending', label: 'Pending' },
            { value: 'rejected', label: 'Rejected' },
          ]} />
        </div>
      </Card>

      <Card>
        {filtered.length === 0 ? (
          <div className="p-6">
            <EmptyState icon={<Trophy className="h-6 w-6" />} title="No placement results" description="Record a placement offer to publish results to the student portal." action={<Button onClick={openCreate}><Plus className="h-4 w-4" /> Record placement</Button>} />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Student</th>
                  <th className="px-5 py-3 font-medium">Company</th>
                  <th className="px-5 py-3 font-medium">Role</th>
                  <th className="px-5 py-3 font-medium">CTC</th>
                  <th className="px-5 py-3 font-medium">Selection date</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((placement) => (
                  <tr key={placement.id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-3">
                      <p className="font-medium text-slate-900">{studentName(placement.studentId)}</p>
                      <p className="text-xs text-slate-500">{data.students.find((student) => student.id === placement.studentId)?.studentId}</p>
                    </td>
                    <td className="px-5 py-3 text-slate-600">{companyName(placement.companyId)}</td>
                    <td className="px-5 py-3 text-slate-600">{placement.jobTitle}</td>
                    <td className="px-5 py-3 font-medium text-slate-900">{formatCurrency(placement.ctc)}</td>
                    <td className="px-5 py-3 text-xs text-slate-500">{formatDate(placement.selectionDate)}</td>
                    <td className="px-5 py-3"><StatusBadge status={placement.status} /></td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-1">
                        <button onClick={() => openEdit(placement)} className="inline-flex h-11 w-11 items-center justify-center rounded-md text-slate-400 hover:bg-indigo-50 hover:text-indigo-600" title="Edit placement"><Pencil className="h-4 w-4" /></button>
                        <button onClick={() => handleDelete(placement)} className="inline-flex h-11 w-11 items-center justify-center rounded-md text-slate-400 hover:bg-red-50 hover:text-red-600" title="Delete placement"><Trash2 className="h-4 w-4" /></button>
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
        title={editing ? 'Edit placement record' : 'Record a placement'}
        description="Publishing a selected offer updates the student's placement status and sends a notification."
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setFormOpen(false)}>Cancel</Button>
            <Button type="submit" form="placement-form">{editing ? 'Save changes' : 'Publish result'}</Button>
          </>
        }
      >
        <form id="placement-form" onSubmit={submit} className="space-y-4">
          {error && <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
          <div className="grid gap-4 sm:grid-cols-2">
            <Select label="Student" required value={form.studentId} onChange={(event) => setForm({ ...form, studentId: event.target.value })} options={data.students.map((student) => ({ value: student.id, label: `${student.fullName} · ${student.studentId}` }))} />
            <Select label="Company" required value={form.companyId} onChange={(event) => setForm({ ...form, companyId: event.target.value })} options={data.companies.map((company) => ({ value: company.id, label: company.name }))} />
            <Select label="Placement drive" required value={form.driveId} onChange={(event) => setForm({ ...form, driveId: event.target.value })} options={data.drives.map((drive) => ({ value: drive.id, label: drive.title }))} />
            <Input label="Job title" required value={form.jobTitle} onChange={(event) => setForm({ ...form, jobTitle: event.target.value })} placeholder="Software Engineer" />
            <Input label="Annual CTC (₹)" type="number" min={0} required value={form.ctc} onChange={(event) => setForm({ ...form, ctc: Number(event.target.value) })} />
            <Input label="Selection date" type="date" required value={form.selectionDate} onChange={(event) => setForm({ ...form, selectionDate: event.target.value })} />
            <Input label="Offer letter reference" value={form.offerLetter} onChange={(event) => setForm({ ...form, offerLetter: event.target.value })} placeholder="offer-letters/company-student.pdf" />
            <Select label="Status" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value as Placement['status'] })} options={[
              { value: 'selected', label: 'Selected' },
              { value: 'pending', label: 'Pending' },
              { value: 'rejected', label: 'Rejected' },
            ]} />
          </div>
          <div className="flex items-start gap-2 rounded-md border border-slate-200 bg-slate-50 p-3 text-xs text-slate-500">
            <Award className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
            Selected placements are included in reports and the placement percentage calculation.
          </div>
        </form>
      </Modal>
    </div>
  )
}
