"use client"

import { useMemo, useState } from 'react'
import { CalendarDays, Clock, MapPin, Mic2, Video } from 'lucide-react'
import { useStore } from '@/lib/store'
import { formatDate } from '@/lib/utils'
import { PageHeader } from '@/components/ui/page-header'
import { Select } from '@/components/ui/select'
import { Card } from '@/components/ui/card'
import { StatusBadge } from '@/components/ui/status-badge'
import { EmptyState } from '@/components/ui/empty-state'

export function StudentInterviewsModule() {
  const { data, session } = useStore()
  const student = data.students.find((entry) => entry.userId === session?.userId)
  const [filter, setFilter] = useState('upcoming')

  const interviews = useMemo(() => {
    return data.interviews
      .filter((interview) => interview.studentId === student?.id)
      .filter((interview) => {
        const upcoming = new Date(interview.date).getTime() >= Date.now()
        if (filter === 'upcoming') return upcoming
        if (filter === 'past') return !upcoming
        return true
      })
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
  }, [data.interviews, student, filter])

  if (!student) {
    return <EmptyState title="Profile not found" description="No student record is linked to this login." />
  }

  return (
    <div>
      <PageHeader
        title="Interview Schedule"
        description={`${data.interviews.filter((interview) => interview.studentId === student.id).length} interviews scheduled for you.`}
        actions={
          <div className="w-44">
            <Select value={filter} onChange={(event) => setFilter(event.target.value)} options={[
              { value: 'upcoming', label: 'Upcoming' },
              { value: 'past', label: 'Past' },
              { value: 'all', label: 'All interviews' },
            ]} />
          </div>
        }
      />

      {interviews.length === 0 ? (
        <EmptyState
          icon={<Mic2 className="h-6 w-6" />}
          title="No interviews in this view"
          description="Interview rounds scheduled by the placement cell will appear here."
        />
      ) : (
        <div className="space-y-3">
          {interviews.map((interview) => {
            const company = data.companies.find((entry) => entry.id === interview.companyId)
            const drive = data.drives.find((entry) => entry.id === interview.driveId)
            const isUpcoming = new Date(interview.date).getTime() >= Date.now()
            return (
              <Card key={interview.id} className="p-5">
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                  <div className="flex items-start gap-3">
                    <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${isUpcoming ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-500'}`}>
                      <Mic2 className="h-5 w-5" />
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-semibold text-slate-900">{company?.name || 'Company'}</h3>
                        <StatusBadge status={interview.round} />
                        <StatusBadge status={interview.outcome} />
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500">{drive?.title} · {drive?.role}</p>
                      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
                        <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-3.5 w-3.5 text-slate-400" /> {formatDate(interview.date)}</span>
                        <span className="inline-flex items-center gap-1.5"><Clock className="h-3.5 w-3.5 text-slate-400" /> {interview.time}</span>
                        <span className="inline-flex items-center gap-1.5 capitalize"><Video className="h-3.5 w-3.5 text-slate-400" /> {interview.mode}</span>
                        <span className="inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-slate-400" /> {interview.location || 'Venue not specified'}</span>
                      </div>
                    </div>
                  </div>
                  {interview.mode === 'online' && interview.meetingLink && isUpcoming && (
                    <a
                      href={interview.meetingLink}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700"
                    >
                      <Video className="h-4 w-4" /> Join interview
                    </a>
                  )}
                </div>
                {interview.instructions && (
                  <p className="mt-3 rounded-lg bg-slate-50 p-3 text-xs leading-5 text-slate-600">{interview.instructions}</p>
                )}
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
