"use client"

import {
  ArrowRight,
  Bell,
  Briefcase,
  Building2,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  GraduationCap,
  Trophy,
  Users,
} from 'lucide-react'
import { useStore } from '@/lib/store'
import { formatDate, percent } from '@/lib/utils'
import { StatCard } from '@/components/ui/stat-card'
import { Card, CardBody, CardHeader } from '@/components/ui/card'
import { StatusBadge } from '@/components/ui/status-badge'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'

export function AdminDashboard({ onNavigate }: { onNavigate: (id: string) => void }) {
  const { data, session } = useStore()
  const placed = data.students.filter((student) => student.placementStatus !== 'not_placed').length
  const openDrives = data.drives.filter((drive) => drive.status === 'open').length
  const pendingApplications = data.applications.filter((application) =>
    ['applied', 'under-review', 'on-hold'].includes(application.status)
  ).length
  const unread = data.notifications.filter((notification) => notification.userId === session?.userId && !notification.read)

  const statusCounts = data.applications.reduce<Record<string, number>>((acc, application) => {
    acc[application.status] = (acc[application.status] || 0) + 1
    return acc
  }, {})

  const departmentStats = Array.from(new Set(data.students.map((student) => student.department))).map((department) => {
    const students = data.students.filter((student) => student.department === department)
    const placedStudents = students.filter((student) => student.placementStatus !== 'not_placed')
    return { department, total: students.length, placed: placedStudents.length }
  })

  const upcomingInterviews = [...data.interviews]
    .filter((interview) => new Date(interview.date).getTime() >= Date.now() && interview.outcome === 'pending')
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 4)

  const recentApplications = [...data.applications]
    .sort((a, b) => new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime())
    .slice(0, 5)

  return (
    <div className="space-y-6">
      <div className="rounded-md border border-ink bg-ink p-6 text-white" data-tour="admin-hero">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-display text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">
              Good to see you, {session?.name || 'Officer'}.
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">
              {openDrives} drives are live, {pendingApplications} applications need attention and{' '}
              {upcomingInterviews.length} interviews are coming up.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="inverseOutline" onClick={() => onNavigate('applications')}>
              Review applications
            </Button>
            <Button variant="inverse" onClick={() => onNavigate('drives')}>
              Manage drives
            </Button>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6" data-tour="admin-stats">
        <StatCard label="Registered students" value={data.students.length} icon={<Users className="h-4 w-4" />} hint="Across all departments" />
        <StatCard label="Partner companies" value={data.companies.length} icon={<Building2 className="h-4 w-4" />} tone="sky" hint="Recruiter directory" />
        <StatCard label="Open drives" value={openDrives} icon={<Briefcase className="h-4 w-4" />} tone="violet" hint={`${data.drives.length} total drives`} />
        <StatCard label="Applications" value={data.applications.length} icon={<ClipboardList className="h-4 w-4" />} tone="amber" hint={`${pendingApplications} awaiting action`} />
        <StatCard label="Students placed" value={placed} icon={<Trophy className="h-4 w-4" />} tone="emerald" hint={`${data.placements.length} offers recorded`} />
        <StatCard label="Placement rate" value={`${percent(placed, data.students.length)}%`} icon={<GraduationCap className="h-4 w-4" />} tone="rose" hint="Of registered students" />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2" data-tour="admin-recent">
          <Card className="h-full">
            <CardHeader className="flex items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-lg font-semibold leading-tight text-ink">Recent applications</h2>
                <p className="mt-0.5 text-xs text-slate-500">Latest student applications across all drives</p>
              </div>
            <button
              onClick={() => onNavigate('applications')}
              className="inline-flex min-h-11 items-center gap-1 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--house)] hover:text-[var(--house-strong)]"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </CardHeader>
          <CardBody className="p-0">
            {recentApplications.length === 0 ? (
              <div className="p-5">
                <EmptyState title="No applications yet" description="Applications will appear here once students start applying." />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-5 py-3 font-medium">Student</th>
                      <th className="px-5 py-3 font-medium">Company</th>
                      <th className="px-5 py-3 font-medium">Status</th>
                      <th className="px-5 py-3 font-medium">Updated</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {recentApplications.map((application) => {
                      const student = data.students.find((entry) => entry.id === application.studentId)
                      const company = data.companies.find((entry) => entry.id === application.companyId)
                      return (
                        <tr key={application.id} className="transition-colors duration-150 hover:bg-slate-50/70">
                          <td className="px-5 py-3">
                            <p className="font-medium text-ink">{student?.fullName || 'Unknown student'}</p>
                            <p className="text-xs text-slate-500">{student?.department}</p>
                          </td>
                          <td className="px-5 py-3 text-slate-600">{company?.name || '—'}</td>
                          <td className="px-5 py-3"><StatusBadge status={application.status} /></td>
                          <td className="px-5 py-3 font-mono text-xs text-slate-500">{formatDate(application.lastUpdated)}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
            </CardBody>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <h2 className="font-display text-lg font-semibold leading-tight text-ink">Application pipeline</h2>
            <p className="mt-0.5 text-xs text-slate-500">Current status distribution</p>
          </CardHeader>
          <CardBody className="space-y-4">
            {Object.keys(statusCounts).length === 0 ? (
              <p className="text-sm text-slate-500">No applications recorded.</p>
            ) : (
              Object.entries(statusCounts)
                .sort(([, a], [, b]) => b - a)
                .map(([status, count]) => (
                  <div key={status}>
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                      <span className="capitalize text-slate-600">{status.replace(/-/g, ' ')}</span>
                      <span className="font-mono font-medium tabular-nums text-ink">{count}</span>
                    </div>
                    <div className="h-1.5 overflow-hidden bg-slate-100">
                      <div
                        className="h-full bg-[var(--house)]"
                        style={{ width: `${percent(count, data.applications.length)}%` }}
                      />
                    </div>
                  </div>
                ))
            )}
          </CardBody>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card>
          <CardHeader className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-semibold leading-tight text-ink">Upcoming interviews</h2>
              <p className="mt-0.5 text-xs text-slate-500">Next scheduled rounds</p>
            </div>
            <CalendarDays className="h-4 w-4 text-slate-400" />
          </CardHeader>
          <CardBody className="space-y-3">
            {upcomingInterviews.length === 0 ? (
              <p className="text-sm text-slate-500">No interviews scheduled.</p>
            ) : (
              upcomingInterviews.map((interview) => {
                const student = data.students.find((entry) => entry.id === interview.studentId)
                const company = data.companies.find((entry) => entry.id === interview.companyId)
                return (
                  <div key={interview.id} className="rounded-md border border-slate-100 p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-medium text-ink">{student?.fullName || 'Student'}</p>
                      <Badge variant="info">{interview.round}</Badge>
                    </div>
                    <p className="mt-1.5 text-xs text-slate-500">{company?.name} · {formatDate(interview.date)} · {interview.time}</p>
                  </div>
                )
              })
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="font-display text-lg font-semibold leading-tight text-ink">Department placement</h2>
            <p className="mt-0.5 text-xs text-slate-500">Placed vs registered students</p>
          </CardHeader>
          <CardBody className="space-y-4">
            {departmentStats.map((stat) => (
              <div key={stat.department}>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="text-slate-600">{stat.department}</span>
                  <span className="font-mono font-medium tabular-nums text-ink">{stat.placed}/{stat.total}</span>
                </div>
                <div className="h-1.5 overflow-hidden bg-slate-100">
                  <div className="h-full bg-emerald-600" style={{ width: `${percent(stat.placed, stat.total)}%` }} />
                </div>
              </div>
            ))}
          </CardBody>
        </Card>

        <Card>
          <CardHeader className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-semibold leading-tight text-ink">Notifications</h2>
              <p className="mt-0.5 text-xs text-slate-500">{unread.length} unread updates</p>
            </div>
            <Bell className="h-4 w-4 text-slate-400" />
          </CardHeader>
          <CardBody className="space-y-3">
            {data.notifications
              .filter((notification) => notification.userId === session?.userId)
              .slice(0, 4)
              .map((notification) => (
                <div key={notification.id} className="rounded-md border border-slate-100 p-3.5">
                  <div className="flex items-start gap-2.5">
                    {!notification.read && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-[1px] bg-[var(--house)]" />}
                    <div>
                      <p className="text-sm font-medium text-ink">{notification.title}</p>
                      <p className="mt-0.5 line-clamp-2 text-xs leading-5 text-slate-500">{notification.message}</p>
                    </div>
                  </div>
                </div>
              ))}
            {data.notifications.filter((notification) => notification.userId === session?.userId).length === 0 && (
              <p className="text-sm text-slate-500">No notifications yet.</p>
            )}
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <h2 className="font-display text-lg font-semibold leading-tight text-ink">Quick actions</h2>
          <p className="mt-0.5 text-xs text-slate-500">Jump straight into the most common tasks</p>
        </CardHeader>
        <CardBody className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Add a student', description: 'Create a new student profile', id: 'students', icon: Users },
            { label: 'Register a company', description: 'Add a recruiting partner', id: 'companies', icon: Building2 },
            { label: 'Publish a drive', description: 'Open a new placement drive', id: 'drives', icon: Briefcase },
            { label: 'Publish a result', description: 'Record a placement offer', id: 'placements', icon: CheckCircle2 },
          ].map((action) => {
            const Icon = action.icon
            return (
              <button
                key={action.id}
                onClick={() => onNavigate(action.id)}
                className="lift-hover flex items-start gap-3 rounded-md border border-rule p-3.5 text-left hover:border-slate-300 hover:bg-white active:scale-[0.99]"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-slate-100 text-[var(--house)]">
                  <Icon className="h-4 w-4" />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-ink">{action.label}</span>
                  <span className="mt-0.5 block text-xs leading-5 text-slate-500">{action.description}</span>
                </span>
              </button>
            )
          })}
        </CardBody>
      </Card>
    </div>
  )
}
