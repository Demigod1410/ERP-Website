"use client"

import { useState } from 'react'
import { Database, RotateCcw, Save, Settings as SettingsIcon, ShieldCheck } from 'lucide-react'
import type { AppSettings } from '@/types'
import { useStore } from '@/lib/store'
import { PageHeader } from '@/components/ui/page-header'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardBody, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export function SettingsModule() {
  const { data, session, updateSettings, resetDemoData } = useStore()
  const [form, setForm] = useState<AppSettings>(data.settings)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const admin = data.users.find((user) => user.id === session?.userId)

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    setError('')
    setMessage('')
    try {
      updateSettings(form)
      setMessage('Settings saved.')
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to save settings.')
    }
  }

  const reset = () => {
    if (window.confirm('Reset all demo data to the original seed? Local changes will be lost.')) {
      resetDemoData()
      setMessage('Demo data has been reset. Reloading…')
      window.setTimeout(() => window.location.reload(), 600)
    }
  }

  const counts = [
    ['Students', data.students.length],
    ['Companies', data.companies.length],
    ['Drives', data.drives.length],
    ['Applications', data.applications.length],
    ['Interviews', data.interviews.length],
    ['Placements', data.placements.length],
    ['Documents', data.documents.length],
    ['Announcements', data.announcements.length],
  ]

  return (
    <div>
      <PageHeader title="Settings" description="Institution preferences, demo data controls and administrator profile." />

      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <h2 className="text-sm font-semibold text-slate-900">Institution settings</h2>
            <p className="text-xs text-slate-500">Shown across the landing page and placement reports.</p>
          </CardHeader>
          <CardBody>
            <form onSubmit={submit} className="space-y-4">
              {message && <div className="rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</div>}
              {error && <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
              <div className="grid gap-4 sm:grid-cols-2">
                <Input label="Institution name" required value={form.institutionName} onChange={(event) => setForm({ ...form, institutionName: event.target.value })} />
                <Input label="Placement email" type="email" required value={form.placementEmail} onChange={(event) => setForm({ ...form, placementEmail: event.target.value })} />
                <Input label="Academic year" required value={form.academicYear} onChange={(event) => setForm({ ...form, academicYear: event.target.value })} placeholder="2026–27" />
                <Input label="Minimum eligible CGPA" type="number" step="0.1" min={0} max={10} value={form.minimumCgpa} onChange={(event) => setForm({ ...form, minimumCgpa: Number(event.target.value) })} />
              </div>
              <label className="flex items-center gap-3 rounded-md border border-slate-200 px-4 py-3">
                <input
                  type="checkbox"
                  checked={form.allowMultipleOffers}
                  onChange={(event) => setForm({ ...form, allowMultipleOffers: event.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                <span>
                  <span className="block text-sm font-medium text-slate-900">Allow multiple offers</span>
                  <span className="block text-xs text-slate-500">When enabled, students may accept more than one placement offer.</span>
                </span>
              </label>
              <div className="flex justify-end">
                <Button type="submit"><Save className="h-4 w-4" /> Save settings</Button>
              </div>
            </form>
          </CardBody>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <h2 className="text-sm font-semibold text-slate-900">Administrator profile</h2>
              <p className="text-xs text-slate-500">The account used for this session</p>
            </CardHeader>
            <CardBody className="space-y-3 text-sm">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--house)] text-sm font-semibold text-white">
                  {(admin?.name || 'A').slice(0, 2).toUpperCase()}
                </span>
                <div>
                  <p className="font-semibold text-slate-900">{admin?.name || 'Administrator'}</p>
                  <p className="text-xs text-slate-500">{admin?.email}</p>
                </div>
              </div>
              <div className="flex items-center justify-between rounded-md bg-slate-50 px-3 py-2">
                <span className="text-xs text-slate-500">Role</span>
                <Badge variant="primary"><ShieldCheck className="mr-1 h-3 w-3" /> Admin</Badge>
              </div>
              <div className="flex items-center justify-between rounded-md bg-slate-50 px-3 py-2">
                <span className="text-xs text-slate-500">Account status</span>
                <Badge variant="success">Active</Badge>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <h2 className="text-sm font-semibold text-slate-900">Demo data</h2>
              <p className="text-xs text-slate-500">Stored in your browser after first load</p>
            </CardHeader>
            <CardBody>
              <div className="grid grid-cols-2 gap-2">
                {counts.map(([label, count]) => (
                  <div key={label} className="rounded-md bg-slate-50 px-3 py-2">
                    <p className="text-[11px] uppercase tracking-wide text-slate-500">{label}</p>
                    <p className="text-sm font-semibold text-slate-900">{count}</p>
                  </div>
                ))}
              </div>
              <Button variant="outline" className="mt-4 w-full" onClick={reset}>
                <RotateCcw className="h-4 w-4" /> Reset demo data
              </Button>
              <p className="mt-2 flex items-center gap-1.5 text-[11px] text-slate-400">
                <Database className="h-3.5 w-3.5" /> Resets data to the JSON seed files.
              </p>
            </CardBody>
          </Card>
        </div>
      </div>

      <Card className="mt-6">
        <CardBody className="flex items-start gap-3">
          <SettingsIcon className="mt-0.5 h-5 w-5 text-slate-400" />
          <div>
            <p className="text-sm font-medium text-slate-900">Demonstration application</p>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              This project stores demo entities in JSON seed files and persists changes in the browser.
              Passwords use a deterministic demo hash. Replace the storage layer and password hashing before
              using this in a real institution.
            </p>
          </div>
        </CardBody>
      </Card>
    </div>
  )
}
