"use client"

import { useMemo, useState } from 'react'
import { Bell, Megaphone, Plus, Search, Trash2 } from 'lucide-react'
import type { Announcement } from '@/types'
import { useStore } from '@/lib/store'
import { ANNOUNCEMENT_TYPES, DEPARTMENTS, labelize, selectOptions } from '@/lib/constants'
import { formatDateTime } from '@/lib/utils'
import { PageHeader } from '@/components/ui/page-header'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Modal } from '@/components/ui/modal'
import { EmptyState } from '@/components/ui/empty-state'

interface AnnouncementFormState {
  title: string
  message: string
  type: Announcement['type']
  audience: Announcement['audience']
  department: string
  studentId: string
}

const emptyForm: AnnouncementFormState = {
  title: '',
  message: '',
  type: 'general',
  audience: 'all',
  department: DEPARTMENTS[0],
  studentId: '',
}

export function AnnouncementsModule() {
  const { data, saveAnnouncement, deleteAnnouncement } = useStore()
  const [search, setSearch] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [form, setForm] = useState<AnnouncementFormState>(emptyForm)
  const [error, setError] = useState('')

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return data.announcements
      .filter((announcement) => !query || [announcement.title, announcement.message, announcement.type].join(' ').toLowerCase().includes(query))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  }, [data.announcements, search])

  const openCreate = () => {
    setForm({ ...emptyForm, studentId: data.students[0]?.id || '' })
    setError('')
    setFormOpen(true)
  }

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    setError('')
    try {
      saveAnnouncement({
        title: form.title,
        message: form.message,
        type: form.type,
        audience: form.audience,
        department: form.audience === 'department' ? form.department : null,
        studentId: form.audience === 'student' ? form.studentId : null,
      })
      setFormOpen(false)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to publish announcement.')
    }
  }

  const handleDelete = (announcement: Announcement) => {
    if (window.confirm(`Delete “${announcement.title}”?`)) deleteAnnouncement(announcement.id)
  }

  return (
    <div>
      <PageHeader
        title="Announcements"
        description={`${data.announcements.length} announcements published · targeted messages also create student notifications.`}
        actions={<Button onClick={openCreate}><Plus className="h-4 w-4" /> New announcement</Button>}
      />

      <Card className="mb-4">
        <div className="relative p-4">
          <Search className="pointer-events-none absolute left-7 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search announcements" className="pl-9" />
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState icon={<Megaphone className="h-6 w-6" />} title="No announcements" description="Publish an announcement to notify students about drives, deadlines or results." action={<Button onClick={openCreate}><Plus className="h-4 w-4" /> New announcement</Button>} />
      ) : (
        <div className="space-y-3">
          {filtered.map((announcement) => (
            <Card key={announcement.id} className="p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-slate-100 text-amber-700">
                    <Megaphone className="h-5 w-5" />
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold text-slate-900">{announcement.title}</h3>
                      <Badge variant="primary">{labelize(announcement.type)}</Badge>
                      <Badge variant="info">
                        {announcement.audience === 'all'
                          ? 'All students'
                          : announcement.audience === 'department'
                            ? announcement.department
                            : data.students.find((student) => student.id === announcement.studentId)?.fullName || 'Individual'}
                      </Badge>
                    </div>
                    <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">{announcement.message}</p>
                    <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-400">
                      <Bell className="h-3.5 w-3.5" /> {formatDateTime(announcement.createdAt)}
                    </p>
                  </div>
                </div>
                <button onClick={() => handleDelete(announcement)} className="inline-flex h-11 w-11 items-center justify-center rounded-md text-slate-400 hover:bg-red-50 hover:text-red-600" title="Delete announcement">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title="Publish an announcement"
        description="Targeted announcements send an in-app notification to the selected students."
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setFormOpen(false)}>Cancel</Button>
            <Button type="submit" form="announcement-form"><Megaphone className="h-4 w-4" /> Publish</Button>
          </>
        }
      >
        <form id="announcement-form" onSubmit={submit} className="space-y-4">
          {error && <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
          <Input label="Title" required value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="Application deadline approaching" />
          <Textarea label="Message" required rows={4} value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} placeholder="Write the announcement students should see." />
          <div className="grid gap-4 sm:grid-cols-2">
            <Select label="Type" value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value as Announcement['type'] })} options={selectOptions(ANNOUNCEMENT_TYPES)} />
            <Select label="Audience" value={form.audience} onChange={(event) => setForm({ ...form, audience: event.target.value as Announcement['audience'] })} options={[
              { value: 'all', label: 'All students' },
              { value: 'department', label: 'A department' },
              { value: 'student', label: 'One student' },
            ]} />
            {form.audience === 'department' && (
              <Select label="Department" value={form.department} onChange={(event) => setForm({ ...form, department: event.target.value })} options={DEPARTMENTS.map((department) => ({ value: department, label: department }))} />
            )}
            {form.audience === 'student' && (
              <Select label="Student" value={form.studentId} onChange={(event) => setForm({ ...form, studentId: event.target.value })} options={data.students.map((student) => ({ value: student.id, label: `${student.fullName} · ${student.studentId}` }))} />
            )}
          </div>
        </form>
      </Modal>
    </div>
  )
}
