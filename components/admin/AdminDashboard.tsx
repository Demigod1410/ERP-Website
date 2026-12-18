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
      <div className="rounded-xl border border-slate-200 bg-gradient-to-r from-slate-950 to-indigo-950 p-6 text-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-indigo-300">Placement operations</p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight">
              Good to see you, {session?.name?.split(' ')[0] || 'Officer'}.
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-300">
              {openDrives} drives are live, {pendingApplications} applications need attention and{' '}
              {upcomingInterviews.length} interviews are coming up.
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="inverseOutline" onClick={() => onNavigate('applications')}>
              Review applications
            </Button>
            <Button variant="inverse" onClick={() => onNavigate('drives')}>
              Manage drives
            </Button>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        <StatCard label="Registered students" value={data.students.length} icon={<Users className="h-5 w-5" />} hint="Across all departments" />
        <StatCard label="Partner companies" value={data.companies.length} icon={<Building2 className="h-5 w-5" />} tone="sky" hint="Recruiter directory" />
        <StatCard label="Open drives" value={openDrives} icon={<Briefcase className="h-5 w-5" />} tone="violet" hint={`${data.drives.length} total drives`} />
        <StatCard label="Applications" value={data.applications.length} icon={<ClipboardList className="h-5 w-5" />} tone="amber" hint={`${pendingApplications} awaiting action`} />
        <StatCard label="Students placed" value={placed} icon={<Trophy className="h-5 w-5" />} tone="emerald" hint={`${data.placements.length} offers recorded`} />
        <StatCard label="Placement rate" value={`${percent(placed, data.students.length)}%`} icon={<GraduationCap className="h-5 w-5" />} tone="rose" hint="Of registered students" />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Recent applications</h2>
              <p className="text-xs text-slate-500">Latest student applications across all drives</p>
            </div>
            <button onClick={() => onNavigate('applications')} className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700">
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
                  <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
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
                        <tr key={application.id} className="hover:bg-slate-50/60">
                          <td className="px-5 py-3">
                            <p className="font-medium text-slate-900">{student?.fullName || 'Unknown student'}</p>
                            <p className="text-xs text-slate-500">{student?.department}</p>
                          </td>
                          <td className="px-5 py-3 text-slate-600">{company?.name || '—'}</td>
                          <td className="px-5 py-3"><StatusBadge status={application.status} /></td>
                          <td className="px-5 py-3 text-xs text-slate-500">{formatDate(application.lastUpdated)}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="text-sm font-semibold text-slate-900">Application pipeline</h2>
            <p className="text-xs text-slate-500">Current status distribution</p>
          </CardHeader>
          <CardBody className="space-y-3">
            {Object.keys(statusCounts).length === 0 ? (
              <p className="text-sm text-slate-500">No applications recorded.</p>
            ) : (
              Object.entries(statusCounts)
                .sort(([, a], [, b]) => b - a)
                .map(([status, count]) => (
                  <div key={status}>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="capitalize text-slate-600">{status.replace(/-/g, ' ')}</span>
                      <span className="font-semibold text-slate-900">{count}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-indigo-500"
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
              <h2 className="text-sm font-semibold text-slate-900">Upcoming interviews</h2>
              <p className="text-xs text-slate-500">Next scheduled rounds</p>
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
                  <div key={interview.id} className="rounded-lg border border-slate-100 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-medium text-slate-900">{student?.fullName || 'Student'}</p>
                      <Badge variant="info">{interview.round}</Badge>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">{company?.name} · {formatDate(interview.date)} · {interview.time}</p>
                  </div>
                )
              })
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="text-sm font-semibold text-slate-900">Department placement</h2>
            <p className="text-xs text-slate-500">Placed vs registered students</p>
          </CardHeader>
          <CardBody className="space-y-4">
            {departmentStats.map((stat) => (
              <div key={stat.department}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="text-slate-600">{stat.department}</span>
                  <span className="font-semibold text-slate-900">{stat.placed}/{stat.total}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-emerald-500" style={{ width: `${percent(stat.placed, stat.total)}%` }} />
                </div>
              </div>
            ))}
          </CardBody>
        </Card>

        <Card>
          <CardHeader className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Notifications</h2>
              <p className="text-xs text-slate-500">{unread.length} unread updates</p>
            </div>
            <Bell className="h-4 w-4 text-slate-400" />
          </CardHeader>
          <CardBody className="space-y-3">
            {data.notifications
              .filter((notification) => notification.userId === session?.userId)
              .slice(0, 4)
              .map((notification) => (
                <div key={notification.id} className="rounded-lg border border-slate-100 p-3">
                  <div className="flex items-start gap-2">
                    {!notification.read && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-indigo-500" />}
                    <div>
                      <p className="text-sm font-medium text-slate-900">{notification.title}</p>
                      <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">{notification.message}</p>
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
          <h2 className="text-sm font-semibold text-slate-900">Quick actions</h2>
          <p className="text-xs text-slate-500">Jump straight into the most common tasks</p>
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
                className="flex items-start gap-3 rounded-lg border border-slate-200 p-3 text-left transition hover:border-indigo-200 hover:bg-indigo-50/50"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                  <Icon className="h-4 w-4" />
                </span>
                <span>
                  <span className="block text-sm font-medium text-slate-900">{action.label}</span>
                  <span className="block text-xs text-slate-500">{action.description}</span>
                </span>
              </button>
            )
          })}
        </CardBody>
      </Card>
    </div>
  )
}
