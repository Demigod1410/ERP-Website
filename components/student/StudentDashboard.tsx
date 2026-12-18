"use client"

import {
  ArrowRight,
  Bell,
  Briefcase,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  FileText,
  GraduationCap,
  Sparkles,
  Trophy,
  UserRound,
} from 'lucide-react'
import { useStore } from '@/lib/store'
import { formatCurrency, formatDate, getEligibility, isDriveOpen, percent } from '@/lib/utils'
import { StatCard } from '@/components/ui/stat-card'
import { Card, CardBody, CardHeader } from '@/components/ui/card'
import { StatusBadge } from '@/components/ui/status-badge'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { EmptyState } from '@/components/ui/empty-state'

export function StudentDashboard({ onNavigate }: { onNavigate: (id: string) => void }) {
  const { data, session } = useStore()
  const student = data.students.find((entry) => entry.userId === session?.userId)

  if (!student) {
    return (
      <EmptyState
        title="Student profile not found"
        description="Your login is valid but no student record is linked to it. Contact the placement cell."
      />
    )
  }

  const myApplications = data.applications.filter((application) => application.studentId === student.id)
  const shortlisted = myApplications.filter((application) =>
    ['shortlisted', 'aptitude-test', 'technical-interview', 'hr-interview', 'selected'].includes(application.status)
  )
  const myInterviews = data.interviews
    .filter((interview) => interview.studentId === student.id)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
  const upcoming = myInterviews.filter(
    (interview) => new Date(interview.date).getTime() >= Date.now() && interview.outcome === 'pending'
  )
  const eligibleDrives = data.drives.filter(
    (drive) => isDriveOpen(drive) && getEligibility(student, drive).eligible
  )
  const appliedDriveIds = new Set(myApplications.map((application) => application.driveId))
  const recommended = eligibleDrives.filter((drive) => !appliedDriveIds.has(drive.id)).slice(0, 3)
  const announcements = data.announcements
    .filter((announcement) => {
      if (announcement.audience === 'all') return true
      if (announcement.audience === 'department') return announcement.department === student.department
      return announcement.studentId === student.id
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 3)

  const completionChecks = [
    Boolean(student.phone),
    student.skills.length > 0,
    Boolean(student.resumeId),
    student.cgpa > 0,
    Boolean(student.department && student.studentId),
  ]
  const completion = percent(completionChecks.filter(Boolean).length, completionChecks.length)

  return (
    <div className="space-y-6">
      <div className="overflow-hidden rounded-xl bg-gradient-to-r from-emerald-950 to-slate-950 p-6 text-white shadow-sm">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300">
              <GraduationCap className="h-6 w-6" />
            </span>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-emerald-300">Student placement portal</p>
              <h1 className="mt-1 text-2xl font-bold tracking-tight">Welcome, {student.fullName.split(' ')[0]}.</h1>
              <p className="mt-1 text-sm text-slate-300">
                {student.department} · {student.studentId} · CGPA {student.cgpa.toFixed(1)}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="success" onClick={() => onNavigate('opportunities')}>
              Explore opportunities
            </Button>
            <Button variant="inverseOutline" onClick={() => onNavigate('profile')}>
              Complete profile
            </Button>
          </div>
        </div>
        <div className="mt-6 max-w-md">
          <div className="mb-1 flex items-center justify-between text-xs">
            <span className="text-slate-300">Profile completion</span>
            <span className="font-semibold text-emerald-300">{completion}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-emerald-400" style={{ width: `${completion}%` }} />
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Eligible opportunities" value={eligibleDrives.length} icon={<Briefcase className="h-5 w-5" />} tone="emerald" hint={`${data.drives.filter((drive) => isDriveOpen(drive)).length} drives currently open`} />
        <StatCard label="Applications submitted" value={myApplications.length} icon={<ClipboardList className="h-5 w-5" />} tone="sky" hint={`${shortlisted.length} in active rounds`} />
        <StatCard label="Shortlisted" value={shortlisted.length} icon={<Sparkles className="h-5 w-5" />} tone="violet" hint="Across all applications" />
        <StatCard label="Upcoming interviews" value={upcoming.length} icon={<CalendarDays className="h-5 w-5" />} tone="amber" hint="Pending interview rounds" />
      </div>

      {student.placementStatus !== 'not_placed' && (
        <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
          <Trophy className="mt-0.5 h-5 w-5 text-emerald-600" />
          <div>
            <p className="text-sm font-semibold text-emerald-900">
              {student.placementStatus === 'placed_multiple' ? 'You have multiple placement offers' : 'You are placed'}
            </p>
            <p className="mt-1 text-xs text-emerald-700">Your offer details are available in My Documents and Placement results.</p>
          </div>
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Recommended for you</h2>
              <p className="text-xs text-slate-500">Open drives that match your eligibility</p>
            </div>
            <button onClick={() => onNavigate('opportunities')} className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:text-emerald-700">
              View all <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </CardHeader>
          <CardBody className="space-y-3">
            {recommended.length === 0 ? (
              <EmptyState
                title="No new recommendations"
                description="You have applied to every open drive that matches your profile, or no drives are currently open."
                action={<Button onClick={() => onNavigate('opportunities')}>Browse opportunities</Button>}
              />
            ) : (
              recommended.map((drive) => {
                const company = data.companies.find((entry) => entry.id === drive.companyId)
                return (
                  <div key={drive.id} className="flex flex-col justify-between gap-3 rounded-lg border border-slate-200 p-4 sm:flex-row sm:items-center">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold text-slate-900">{drive.role}</p>
                        <Badge variant="success">{formatCurrency(drive.ctc)}</Badge>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500">{company?.name} · {drive.location}</p>
                      <p className="mt-1 text-xs text-slate-400">Apply by {formatDate(drive.applicationClosingDate)}</p>
                    </div>
                    <Button size="sm" onClick={() => onNavigate('opportunities')}>View drive</Button>
                  </div>
                )
              })
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Upcoming interviews</h2>
              <p className="text-xs text-slate-500">Your next rounds</p>
            </div>
            <CalendarDays className="h-4 w-4 text-slate-400" />
          </CardHeader>
          <CardBody className="space-y-3">
            {upcoming.length === 0 ? (
              <p className="text-sm text-slate-500">No upcoming interviews. Keep applying!</p>
            ) : (
              upcoming.slice(0, 4).map((interview) => {
                const company = data.companies.find((entry) => entry.id === interview.companyId)
                return (
                  <div key={interview.id} className="rounded-lg border border-slate-100 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-medium text-slate-900">{company?.name}</p>
                      <Badge variant="info">{interview.round}</Badge>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">{formatDate(interview.date)} · {interview.time}</p>
                    <p className="text-xs text-slate-400">{interview.mode === 'online' ? 'Online interview' : interview.location}</p>
                  </div>
                )
              })
            )}
          </CardBody>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">My applications</h2>
              <p className="text-xs text-slate-500">Latest application updates</p>
            </div>
            <button onClick={() => onNavigate('applications')} className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:text-emerald-700">
              View all <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </CardHeader>
          <CardBody className="space-y-3">
            {myApplications.length === 0 ? (
              <p className="text-sm text-slate-500">You have not applied to any drives yet.</p>
            ) : (
              myApplications
                .sort((a, b) => new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime())
                .slice(0, 4)
                .map((application) => {
                  const drive = data.drives.find((entry) => entry.id === application.driveId)
                  const company = data.companies.find((entry) => entry.id === application.companyId)
                  return (
                    <div key={application.id} className="flex items-center justify-between gap-3 rounded-lg border border-slate-100 px-3 py-2.5">
                      <div>
                        <p className="text-sm font-medium text-slate-900">{company?.name || 'Company'}</p>
                        <p className="text-xs text-slate-500">{drive?.role} · Applied {formatDate(application.appliedDate)}</p>
                      </div>
                      <StatusBadge status={application.status} />
                    </div>
                  )
                })
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Announcements</h2>
              <p className="text-xs text-slate-500">From the placement cell</p>
            </div>
            <Bell className="h-4 w-4 text-slate-400" />
          </CardHeader>
          <CardBody className="space-y-3">
            {announcements.length === 0 ? (
              <p className="text-sm text-slate-500">No announcements yet.</p>
            ) : (
              announcements.map((announcement) => (
                <div key={announcement.id} className="rounded-lg border border-slate-100 p-3">
                  <p className="text-sm font-medium text-slate-900">{announcement.title}</p>
                  <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">{announcement.message}</p>
                  <p className="mt-1 text-[11px] text-slate-400">{formatDate(announcement.createdAt)}</p>
                </div>
              ))
            )}
          </CardBody>
        </Card>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { id: 'documents', title: 'My documents', description: `${data.documents.filter((document) => document.ownerId === student.id).length} files uploaded`, icon: FileText },
          { id: 'profile', title: 'My profile', description: `${completion}% complete`, icon: UserRound },
          { id: 'notifications', title: 'Notifications', description: `${data.notifications.filter((notification) => notification.userId === student.userId && !notification.read).length} unread`, icon: Bell },
        ].map((item) => {
          const Icon = item.icon
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:border-emerald-200 hover:bg-emerald-50/40"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                <Icon className="h-5 w-5" />
              </span>
              <span>
                <span className="block text-sm font-semibold text-slate-900">{item.title}</span>
                <span className="block text-xs text-slate-500">{item.description}</span>
              </span>
              <CheckCircle2 className="ml-auto h-4 w-4 text-slate-300" />
            </button>
          )
        })}
      </div>
    </div>
  )
}
