"use client"

import { useMemo, useRef, useState } from 'react'
import { FileText, FolderOpen, Plus, Search, Trash2, Upload } from 'lucide-react'
import { useStore } from '@/lib/store'
import { DOCUMENT_TYPES, labelize, selectOptions } from '@/lib/constants'
import { formatDate } from '@/lib/utils'
import { PageHeader } from '@/components/ui/page-header'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Modal } from '@/components/ui/modal'
import { EmptyState } from '@/components/ui/empty-state'

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function DocumentsModule() {
  const { data, saveDocument, deleteDocument } = useStore()
  const [search, setSearch] = useState('')
  const [type, setType] = useState('all')
  const [uploadOpen, setUploadOpen] = useState(false)
  const [ownerId, setOwnerId] = useState('')
  const [documentType, setDocumentType] = useState<(typeof DOCUMENT_TYPES)[number]>('resume')
  const [fileName, setFileName] = useState('')
  const [fileSize, setFileSize] = useState(0)
  const [error, setError] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  const studentName = (id: string) => data.students.find((student) => student.id === id)?.fullName || 'Unknown student'

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return data.documents
      .filter((document) => {
        const matchesSearch =
          !query || [document.name, studentName(document.ownerId), document.type].join(' ').toLowerCase().includes(query)
        const matchesType = type === 'all' || document.type === type
        return matchesSearch && matchesType
      })
      .sort((a, b) => new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime())
  }, [data.documents, data.students, search, type])

  const openUpload = () => {
    setOwnerId(data.students[0]?.id || '')
    setDocumentType('resume')
    setFileName('')
    setFileSize(0)
    setError('')
    setUploadOpen(true)
  }

  const handleFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    setFileName(file.name)
    setFileSize(file.size)
  }

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    setError('')
    try {
      if (!ownerId) throw new Error('Select the student who owns this document.')
      if (!fileName) throw new Error('Choose a file to upload.')
      saveDocument(
        {
          name: fileName.replace(/\.[^.]+$/, ''),
          type: documentType,
          size: fileSize,
          url: `storage/uploads/${Date.now()}-${fileName}`,
        },
        ownerId
      )
      setUploadOpen(false)
      if (fileRef.current) fileRef.current.value = ''
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to upload document.')
    }
  }

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`Delete “${name}”?`)) deleteDocument(id)
  }

  return (
    <div>
      <PageHeader
        title="Document Management"
        description={`${data.documents.length} documents on record · resumes, certificates, academic files and offer letters.`}
        actions={<Button onClick={openUpload} disabled={data.students.length === 0}><Plus className="h-4 w-4" /> Upload document</Button>}
      />

      <Card className="mb-4">
        <div className="grid gap-3 p-4 md:grid-cols-[1fr_200px]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by file name or student" className="pl-9" />
          </div>
          <Select value={type} onChange={(event) => setType(event.target.value)} options={[{ value: 'all', label: 'All document types' }, ...selectOptions(DOCUMENT_TYPES)]} />
        </div>
      </Card>

      <Card>
        {filtered.length === 0 ? (
          <div className="p-6">
            <EmptyState icon={<FolderOpen className="h-6 w-6" />} title="No documents found" description="Uploaded student documents will be listed here." />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Document</th>
                  <th className="px-5 py-3 font-medium">Student</th>
                  <th className="px-5 py-3 font-medium">Type</th>
                  <th className="px-5 py-3 font-medium">Size</th>
                  <th className="px-5 py-3 font-medium">Uploaded</th>
                  <th className="px-5 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((document) => (
                  <tr key={document.id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 items-center justify-center rounded-md bg-slate-100 text-indigo-700">
                          <FileText className="h-4 w-4" />
                        </span>
                        <div>
                          <p className="font-medium text-slate-900">{document.name}</p>
                          <p className="text-xs text-slate-400">{document.url}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-slate-600">{studentName(document.ownerId)}</td>
                    <td className="px-5 py-3"><Badge variant="primary">{labelize(document.type)}</Badge></td>
                    <td className="px-5 py-3 text-xs text-slate-500">{formatSize(document.size)}</td>
                    <td className="px-5 py-3 text-xs text-slate-500">{formatDate(document.uploadDate)}</td>
                    <td className="px-5 py-3 text-right">
                      <button onClick={() => handleDelete(document.id, document.name)} className="inline-flex h-11 w-11 items-center justify-center rounded-md text-slate-400 hover:bg-red-50 hover:text-red-600" title="Delete document">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        title="Upload a document"
        description="This demo records document metadata only; no file is sent to a server."
        footer={
          <>
            <Button variant="outline" onClick={() => setUploadOpen(false)}>Cancel</Button>
            <Button type="submit" form="document-form"><Upload className="h-4 w-4" /> Save document</Button>
          </>
        }
      >
        <form id="document-form" onSubmit={submit} className="space-y-4">
          {error && <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
          <Select label="Student" required value={ownerId} onChange={(event) => setOwnerId(event.target.value)} options={data.students.map((student) => ({ value: student.id, label: `${student.fullName} · ${student.studentId}` }))} />
          <Select label="Document type" value={documentType} onChange={(event) => setDocumentType(event.target.value as (typeof DOCUMENT_TYPES)[number])} options={selectOptions(DOCUMENT_TYPES)} />
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Choose file</label>
            <input
              ref={fileRef}
              type="file"
              onChange={handleFile}
              className="block w-full cursor-pointer rounded-md border border-dashed border-slate-300 bg-slate-50 px-3 py-6 text-sm text-slate-500 file:mr-3 file:rounded-md file:border-0 file:bg-[var(--house)] file:px-3 file:py-2 file:text-xs file:font-semibold file:text-white hover:bg-slate-100"
            />
            {fileName && <p className="mt-2 text-xs text-slate-500">Selected: {fileName} ({formatSize(fileSize)})</p>}
          </div>
        </form>
      </Modal>
    </div>
  )
}
