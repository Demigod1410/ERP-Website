"use client"

import { useMemo, useState } from 'react'
import { Building2, Globe2, Mail, MapPin, Pencil, Phone, Plus, Search, Trash2 } from 'lucide-react'
import type { Company } from '@/types'
import { useStore } from '@/lib/store'
import { formatDate } from '@/lib/utils'
import { PageHeader } from '@/components/ui/page-header'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Modal } from '@/components/ui/modal'
import { EmptyState } from '@/components/ui/empty-state'

type CompanyForm = Omit<Company, 'id' | 'createdAt'>

const emptyForm: CompanyForm = {
  name: '',
  industry: '',
  website: '',
  description: '',
  hrContact: '',
  hrEmail: '',
  hrPhone: '',
  location: '',
}

export function CompaniesModule() {
  const { data, saveCompany, deleteCompany } = useStore()
  const [search, setSearch] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Company | null>(null)
  const [form, setForm] = useState<CompanyForm>(emptyForm)
  const [error, setError] = useState('')

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) return data.companies
    return data.companies.filter((company) =>
      [company.name, company.industry, company.location, company.hrContact].join(' ').toLowerCase().includes(query)
    )
  }, [data.companies, search])

  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm)
    setError('')
    setFormOpen(true)
  }

  const openEdit = (company: Company) => {
    setEditing(company)
    setForm({
      name: company.name,
      industry: company.industry,
      website: company.website,
      description: company.description,
      hrContact: company.hrContact,
      hrEmail: company.hrEmail,
      hrPhone: company.hrPhone,
      location: company.location,
    })
    setError('')
    setFormOpen(true)
  }

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    setError('')
    try {
      saveCompany(form, editing?.id)
      setFormOpen(false)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to save company.')
    }
  }

  const handleDelete = (company: Company) => {
    if (window.confirm(`Delete ${company.name}? Its drives, applications, interviews and placements will also be removed.`)) {
      deleteCompany(company.id)
    }
  }

  return (
    <div>
      <PageHeader
        title="Company Management"
        description={`${data.companies.length} recruiting partners registered with the placement cell.`}
        actions={<Button onClick={openCreate}><Plus className="h-4 w-4" /> Add company</Button>}
      />

      <Card className="mb-4">
        <div className="relative p-4">
          <Search className="pointer-events-none absolute left-7 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search companies by name, industry, location or HR contact"
            className="pl-9"
          />
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Building2 className="h-6 w-6" />}
          title="No companies found"
          description="Register a recruiter to start creating placement drives."
          action={<Button onClick={openCreate}><Plus className="h-4 w-4" /> Add company</Button>}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((company) => {
            const driveCount = data.drives.filter((drive) => drive.companyId === company.id).length
            const placementCount = data.placements.filter((placement) => placement.companyId === company.id && placement.status === 'selected').length
            return (
              <Card key={company.id} className="flex flex-col">
                <div className="flex items-start justify-between gap-3 p-5">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-md border border-rule bg-slate-100 text-sm font-bold text-ink">
                      {company.name.slice(0, 2).toUpperCase()}
                    </span>
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900">{company.name}</h3>
                      <p className="text-xs text-slate-500">{company.industry}</p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => openEdit(company)} className="inline-flex h-11 w-11 items-center justify-center rounded-md text-slate-400 hover:bg-indigo-50 hover:text-indigo-600" title="Edit company">
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button onClick={() => handleDelete(company)} className="inline-flex h-11 w-11 items-center justify-center rounded-md text-slate-400 hover:bg-red-50 hover:text-red-600" title="Delete company">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="flex-1 space-y-2 px-5 text-sm text-slate-600">
                  <p className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" /> {company.location}</p>
                  <p className="flex items-start gap-2"><Globe2 className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" /> {company.website || 'No website'}</p>
                  <p className="line-clamp-2 text-xs text-slate-500">{company.description || 'No description provided.'}</p>
                </div>

                <div className="mt-4 border-t border-slate-100 px-5 py-3">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>{driveCount} drive{driveCount === 1 ? '' : 's'}</span>
                    <span>{placementCount} offer{placementCount === 1 ? '' : 's'}</span>
                    <span>Since {formatDate(company.createdAt)}</span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2 text-xs">
                    <Badge variant="primary"><Mail className="mr-1 h-3 w-3" /> {company.hrEmail || 'No HR email'}</Badge>
                    <Badge><Phone className="mr-1 h-3 w-3" /> {company.hrPhone || 'No phone'}</Badge>
                  </div>
                  <p className="mt-2 text-xs text-slate-500">HR contact: {company.hrContact || '—'}</p>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Edit company' : 'Register a company'}
        description="Company details are reused across drives, applications and placements."
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setFormOpen(false)}>Cancel</Button>
            <Button type="submit" form="company-form">{editing ? 'Save changes' : 'Add company'}</Button>
          </>
        }
      >
        <form id="company-form" onSubmit={submit} className="space-y-4">
          {error && <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Company name" required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
            <Input label="Industry" required value={form.industry} onChange={(event) => setForm({ ...form, industry: event.target.value })} placeholder="Information Technology" />
            <Input label="Website" value={form.website} onChange={(event) => setForm({ ...form, website: event.target.value })} placeholder="https://example.com" />
            <Input label="Location" required value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} placeholder="Bengaluru, India" />
            <Input label="HR contact name" value={form.hrContact} onChange={(event) => setForm({ ...form, hrContact: event.target.value })} />
            <Input label="HR email" type="email" value={form.hrEmail} onChange={(event) => setForm({ ...form, hrEmail: event.target.value })} />
            <Input label="HR phone" value={form.hrPhone} onChange={(event) => setForm({ ...form, hrPhone: event.target.value })} />
          </div>
          <Textarea label="About the company" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} rows={3} />
        </form>
      </Modal>
    </div>
  )
}
