"use client"

import { BarChart3, Download, TrendingUp, Trophy, Users } from 'lucide-react'
import { useStore } from '@/lib/store'
import { downloadCsv, formatCurrency, percent } from '@/lib/utils'
import { PageHeader } from '@/components/ui/page-header'
import { Button } from '@/components/ui/button'
import { Card, CardBody, CardHeader } from '@/components/ui/card'
import { StatCard } from '@/components/ui/stat-card'
import { StatusBadge } from '@/components/ui/status-badge'

export function ReportsModule() {
  const { data } = useStore()
  const placed = data.students.filter((student) => student.placementStatus !== 'not_placed')
  const selected = data.placements.filter((placement) => placement.status === 'selected')
  const packages = selected.map((placement) => placement.ctc)
  const highest = packages.length ? Math.max(...packages) : 0
  const average = packages.length ? Math.round(packages.reduce((sum, value) => sum + value, 0) / packages.length) : 0
  const departments = Array.from(new Set(data.students.map((student) => student.department)))

  const departmentRows = departments.map((department) => {
    const students = data.students.filter((student) => student.department === department)
    const placedStudents = students.filter((student) => student.placementStatus !== 'not_placed')
    return {
      department,
      total: students.length,
      placed: placedStudents.length,
      rate: percent(placedStudents.length, students.length),
    }
  })

  const companyRows = data.companies
    .map((company) => {
      const companyPlacements = selected.filter((placement) => placement.companyId === company.id)
      const applications = data.applications.filter((application) => application.companyId === company.id)
      return {
        company: company.name,
        drives: data.drives.filter((drive) => drive.companyId === company.id).length,
        applications: applications.length,
        offers: companyPlacements.length,
        averageCtc: companyPlacements.length
          ? Math.round(companyPlacements.reduce((sum, placement) => sum + placement.ctc, 0) / companyPlacements.length)
          : 0,
      }
    })
    .sort((a, b) => b.offers - a.offers)

  const statusRows = Object.entries(
    data.applications.reduce<Record<string, number>>((acc, application) => {
      acc[application.status] = (acc[application.status] || 0) + 1
      return acc
    }, {})
  ).sort(([, a], [, b]) => b - a)

  const exportDepartmentReport = () =>
    downloadCsv(
      'placement-report-by-department.csv',
      departmentRows.map((row) => ({
        Department: row.department,
        'Registered students': row.total,
        'Placed students': row.placed,
        'Placement rate': `${row.rate}%`,
      }))
    )

  return (
    <div>
      <PageHeader
        title="Reports & Analytics"
        description="Placement performance by department, company and application stage."
        actions={<Button variant="outline" onClick={exportDepartmentReport}><Download className="h-4 w-4" /> Export department report</Button>}
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Placement rate" value={`${percent(placed.length, data.students.length)}%`} icon={<TrendingUp className="h-5 w-5" />} hint={`${placed.length} of ${data.students.length} students`} />
        <StatCard label="Total offers" value={selected.length} icon={<Trophy className="h-5 w-5" />} tone="emerald" hint="Selected placements" />
        <StatCard label="Highest package" value={highest ? formatCurrency(highest) : '—'} icon={<BarChart3 className="h-5 w-5" />} tone="violet" hint="Annual CTC" />
        <StatCard label="Average package" value={average ? formatCurrency(average) : '—'} icon={<Users className="h-5 w-5" />} tone="amber" hint="Across published offers" />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <h2 className="text-sm font-semibold text-slate-900">Department-wise placement</h2>
            <p className="text-xs text-slate-500">Registered vs placed students</p>
          </CardHeader>
          <CardBody className="space-y-4">
            {departmentRows.map((row) => (
              <div key={row.department}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="text-slate-600">{row.department}</span>
                  <span className="font-semibold text-slate-900">{row.placed}/{row.total} · {row.rate}%</span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-indigo-500" style={{ width: `${row.rate}%` }} />
                </div>
              </div>
            ))}
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="text-sm font-semibold text-slate-900">Application pipeline</h2>
            <p className="text-xs text-slate-500">Every application by current status</p>
          </CardHeader>
          <CardBody className="space-y-3">
            {statusRows.length === 0 ? (
              <p className="text-sm text-slate-500">No applications recorded.</p>
            ) : (
              statusRows.map(([status, count]) => (
                <div key={status} className="flex items-center justify-between gap-3">
                  <StatusBadge status={status} />
                  <div className="flex flex-1 items-center gap-3">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-slate-700" style={{ width: `${percent(count, data.applications.length)}%` }} />
                    </div>
                    <span className="w-8 text-right text-xs font-semibold text-slate-900">{count}</span>
                  </div>
                </div>
              ))
            )}
          </CardBody>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader>
          <h2 className="text-sm font-semibold text-slate-900">Company hiring summary</h2>
          <p className="text-xs text-slate-500">Recruiter activity across drives, applications and offers</p>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3 font-medium">Company</th>
                <th className="px-5 py-3 font-medium">Drives</th>
                <th className="px-5 py-3 font-medium">Applications</th>
                <th className="px-5 py-3 font-medium">Offers</th>
                <th className="px-5 py-3 font-medium">Average CTC</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {companyRows.map((row) => (
                <tr key={row.company} className="hover:bg-slate-50/60">
                  <td className="px-5 py-3 font-medium text-slate-900">{row.company}</td>
                  <td className="px-5 py-3 text-slate-600">{row.drives}</td>
                  <td className="px-5 py-3 text-slate-600">{row.applications}</td>
                  <td className="px-5 py-3 text-slate-600">{row.offers}</td>
                  <td className="px-5 py-3 text-slate-600">{row.averageCtc ? formatCurrency(row.averageCtc) : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
