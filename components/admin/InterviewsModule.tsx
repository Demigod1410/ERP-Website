"use client"

import { useMemo, useState } from 'react'
import { CalendarDays, Clock, MapPin, Mic2, Pencil, Plus, Search, Trash2, Video } from 'lucide-react'
import type { Interview } from '@/types'
import { useStore } from '@/lib/store'
import { INTERVIEW_ROUNDS, labelize, selectOptions } from '@/lib/constants'
import { formatDate } from '@/lib/utils'
import { PageHeader } from '@/components/ui/page-header'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Card } from '@/components/ui/card'
import { StatusBadge } from '@/components/ui/status-badge'
import { Modal } from '@/components/ui/modal'
import { EmptyState } from '@/components/ui/empty-state'

interface InterviewFormState {
  studentId: string
  companyId: string
  driveId: string
  round: Interview['round']
  date: string
  time: string
  mode: Interview['mode']
  location: string
  meetingLink: string
  instructions: string
  outcome: Interview['outcome']
}

const emptyForm: InterviewFormState = {
  studentId: '',
  companyId: '',
  driveId: '',
  round: 'technical',
  date: new Date().toISOString().slice(0, 10),
  time: '10:00 AM',
  mode: 'online',
  location: '',
  meetingLink: '',
  instructions: '',
  outcome: 'pending',
}

export function InterviewsModule() {
  const { data, saveInterview, deleteInterview } = useStore()
  const [search, setSearch] = useState('')
  const [outcomeFilter, setOutcomeFilter] = useState('all')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Interview | null>(null)
  const [form, setForm] = useState<InterviewFormState>(emptyForm)
  const [error, setError] = useState('')

  const studentName = (id: string) => data.students.find((student) => student.id === id)?.fullName || 'Student'
  const companyName = (id: string) => data.companies.find((company) => company.id === id)?.name || 'Company'
  const driveTitle = (id: string) => data.drives.find((drive) => drive.id === id)?.title || 'Drive'

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return data.interviews
      .filter((interview) => {
        const matchesSearch =
          !query ||
          [studentName(interview.studentId), companyName(interview.companyId), driveTitle(interview.driveId), interview.round]
            .join(' ')
            .toLowerCase()
            .includes(query)
        const matchesOutcome = outcomeFilter === 'all' || interview.outcome === outcomeFilter
        return matchesSearch && matchesOutcome
      })
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
  }, [data.interviews, data.students, data.companies, data.drives, search, outcomeFilter])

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

  const openEdit = (interview: Interview) => {
    setEditing(interview)
    setForm({
      studentId: interview.studentId,
      companyId: interview.companyId,
      driveId: interview.driveId,
      round: interview.round,
      date: interview.date.slice(0, 10),
      time: interview.time,
      mode: interview.mode,
      location: interview.location,
      meetingLink: interview.meetingLink,
      instructions: interview.instructions,
      outcome: interview.outcome,
    })
    setError('')
    setFormOpen(true)
  }

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    setError('')
    try {
      const date = new Date(form.date)
      if (Number.isNaN(date.getTime())) throw new Error('Please select a valid interview date.')
      saveInterview(
        {
          studentId: form.studentId,
          companyId: form.companyId,
          driveId: form.driveId,
          round: form.round,
          date: date.toISOString(),
          time: form.time,
          mode: form.mode,
          location: form.mode === 'online' ? form.meetingLink || form.location : form.location,
          meetingLink: form.mode === 'online' ? form.meetingLink : '',
          instructions: form.instructions,
          outcome: form.outcome,
        },
        editing?.id
      )
      setFormOpen(false)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to save interview.')
    }
  }

  const handleDelete = (interview: Interview) => {
    if (window.confirm(`Delete the ${interview.round} interview for ${studentName(interview.studentId)}?`)) {
      deleteInterview(interview.id)
    }
  }

  return (
    <div>
      <PageHeader
        title="Interview Management"
        description={`${data.interviews.length} interviews scheduled · track rounds, venues, links and outcomes.`}
        actions={<Button onClick={openCreate} disabled={data.students.length === 0 || data.companies.length === 0}><Plus className="h-4 w-4" /> Schedule interview</Button>}
      />

      <Card className="mb-4">
        <div className="grid gap-3 p-4 md:grid-cols-[1fr_200px]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by student, company, drive or round" className="pl-9" />
          </div>
          <Select
            value={outcomeFilter}
            onChange={(event) => setOutcomeFilter(event.target.value)}
            options={[
              { value: 'all', label: 'All outcomes' },
              { value: 'pending', label: 'Pending' },
              { value: 'pass', label: 'Pass' },
              { value: 'fail', label: 'Fail' },
              { value: 'not-conducted', label: 'Not conducted' },
            ]}
          />
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState icon={<Mic2 className="h-6 w-6" />} title="No interviews found" description="Schedule an interview round for a shortlisted student." action={<Button onClick={openCreate}><Plus className="h-4 w-4" /> Schedule interview</Button>} />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {filtered.map((interview) => (
            <Card key={interview.id} className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-md bg-slate-100 text-indigo-700">
                    <Mic2 className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">{studentName(interview.studentId)}</h3>
                    <p className="text-xs text-slate-500">{companyName(interview.companyId)} · {driveTitle(interview.driveId)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => openEdit(interview)} className="inline-flex h-11 w-11 items-center justify-center rounded-md text-slate-400 hover:bg-indigo-50 hover:text-indigo-600" title="Edit interview"><Pencil className="h-4 w-4" /></button>
                  <button onClick={() => handleDelete(interview)} className="inline-flex h-11 w-11 items-center justify-center rounded-md text-slate-400 hover:bg-red-50 hover:text-red-600" title="Delete interview"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>

              <div className="mt-4 grid gap-2 text-xs text-slate-600 sm:grid-cols-2">
                <p className="flex items-center gap-1.5"><CalendarDays className="h-3.5 w-3.5 text-slate-400" /> {formatDate(interview.date)}</p>
                <p className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5 text-slate-400" /> {interview.time}</p>
                <p className="flex items-center gap-1.5 capitalize"><Video className="h-3.5 w-3.5 text-slate-400" /> {interview.mode}</p>
                <p className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-slate-400" /> {interview.location || 'Not specified'}</p>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <StatusBadge status={interview.round} />
                <StatusBadge status={interview.outcome} />
                {interview.meetingLink && (
                  <a href={interview.meetingLink} target="_blank" rel="noreferrer" className="text-xs font-medium text-indigo-600 hover:text-indigo-700">
                    Join link
                  </a>
                )}
              </div>

              {interview.instructions && <p className="mt-3 rounded-md bg-slate-50 p-3 text-xs leading-5 text-slate-600">{interview.instructions}</p>}
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Edit interview' : 'Schedule an interview'}
        description="Students receive an in-app notification when a new interview is scheduled."
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setFormOpen(false)}>Cancel</Button>
            <Button type="submit" form="interview-form">{editing ? 'Save changes' : 'Schedule interview'}</Button>
          </>
        }
      >
        <form id="interview-form" onSubmit={submit} className="space-y-4">
          {error && <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
          <div className="grid gap-4 sm:grid-cols-2">
            <Select label="Student" required value={form.studentId} onChange={(event) => setForm({ ...form, studentId: event.target.value })} options={data.students.map((student) => ({ value: student.id, label: `${student.fullName} · ${student.studentId}` }))} />
            <Select label="Company" required value={form.companyId} onChange={(event) => setForm({ ...form, companyId: event.target.value })} options={data.companies.map((company) => ({ value: company.id, label: company.name }))} />
            <Select label="Placement drive" required value={form.driveId} onChange={(event) => setForm({ ...form, driveId: event.target.value })} options={data.drives.map((drive) => ({ value: drive.id, label: drive.title }))} />
            <Select label="Round" value={form.round} onChange={(event) => setForm({ ...form, round: event.target.value as Interview['round'] })} options={selectOptions(INTERVIEW_ROUNDS)} />
            <Input label="Date" type="date" required value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} />
            <Input label="Time" required value={form.time} onChange={(event) => setForm({ ...form, time: event.target.value })} placeholder="10:00 AM" />
            <Select label="Mode" value={form.mode} onChange={(event) => setForm({ ...form, mode: event.target.value as Interview['mode'] })} options={[{ value: 'online', label: 'Online' }, { value: 'offline', label: 'Offline' }]} />
            <Select label="Outcome" value={form.outcome} onChange={(event) => setForm({ ...form, outcome: event.target.value as Interview['outcome'] })} options={[
              { value: 'pending', label: 'Pending' },
              { value: 'pass', label: 'Pass' },
              { value: 'fail', label: 'Fail' },
              { value: 'not-conducted', label: 'Not conducted' },
            ]} />
            {form.mode === 'online' ? (
              <Input label="Meeting link" value={form.meetingLink} onChange={(event) => setForm({ ...form, meetingLink: event.target.value })} placeholder="https://meet.example.com/..." />
            ) : (
              <Input label="Venue" value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} placeholder="Seminar Hall 2, Placement Block" />
            )}
          </div>
          <Textarea label="Instructions for the student" value={form.instructions} onChange={(event) => setForm({ ...form, instructions: event.target.value })} rows={3} />
        </form>
      </Modal>
    </div>
  )
}
