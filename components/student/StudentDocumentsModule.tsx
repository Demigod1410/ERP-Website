"use client"

import { useRef, useState } from 'react'
import { FileText, FolderOpen, Loader2, Plus, Trash2, Upload } from 'lucide-react'
import { useStore } from '@/lib/store'
import { DOCUMENT_TYPES, labelize, selectOptions } from '@/lib/constants'
import { formatDate } from '@/lib/utils'
import { PageHeader } from '@/components/ui/page-header'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/select'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Modal } from '@/components/ui/modal'
import { EmptyState } from '@/components/ui/empty-state'
import { ResumeScanner } from '@/components/student/ResumeScanner'

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function StudentDocumentsModule() {
  const { data, session, saveDocument, saveResumeWithScan, deleteDocument } = useStore()
  const student = data.students.find((entry) => entry.userId === session?.userId)
  const [open, setOpen] = useState(false)
  const [type, setType] = useState<(typeof DOCUMENT_TYPES)[number]>('resume')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [fileName, setFileName] = useState('')
  const [fileSize, setFileSize] = useState(0)
  const [scanning, setScanning] = useState(false)
  const [error, setError] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  if (!student) {
    return <EmptyState title="Profile not found" description="No student record is linked to this login." />
  }

  const documents = data.documents
    .filter((document) => document.ownerId === student.id)
    .sort((a, b) => new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime())

  const handleFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    setSelectedFile(file)
    setFileName(file.name)
    setFileSize(file.size)
  }

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError('')
    try {
      if (!fileName) throw new Error('Choose a file to upload.')
      const docInput = {
        name: fileName.replace(/\.[^.]+$/, ''),
        size: fileSize,
        url: `storage/uploads/${Date.now()}-${fileName}`,
      }

      if (type === 'resume' && selectedFile) {
        setScanning(true)
        const formData = new FormData()
        formData.append('file', selectedFile)
        const response = await fetch('/api/resume/scan', { method: 'POST', body: formData })
        const payload = await response.json()
        if (response.ok && payload.parsed) {
          saveResumeWithScan(docInput, payload.parsed, student.id)
        } else {
          saveDocument({ ...docInput, type }, student.id)
        }
      } else {
        saveDocument({ ...docInput, type }, student.id)
      }

      setOpen(false)
      setSelectedFile(null)
      setFileName('')
      setFileSize(0)
      if (fileRef.current) fileRef.current.value = ''
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to upload document.')
    } finally {
      setScanning(false)
    }
  }

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`Delete “${name}”?`)) deleteDocument(id)
  }

  return (
    <div>
      <PageHeader
        title="My Documents"
        description={`${documents.length} documents uploaded · keep your resume and academic records current.`}
        actions={<Button onClick={() => { setOpen(true); setError(''); setSelectedFile(null); setFileName(''); setFileSize(0) }}><Plus className="h-4 w-4" /> Upload document</Button>}
      />

      <div className="mb-6">
        <ResumeScanner student={student} />
      </div>

      {!student.resumeId && (
        <div className="mb-4 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          You have not uploaded a resume yet. A resume is required by most placement drives.
        </div>
      )}

      {documents.length === 0 ? (
        <EmptyState
          icon={<FolderOpen className="h-6 w-6" />}
          title="No documents uploaded"
          description="Upload your resume, academic marksheets and certificates to complete your profile."
          action={<Button onClick={() => setOpen(true)}><Upload className="h-4 w-4" /> Upload document</Button>}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {documents.map((document) => (
            <Card key={document.id} className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-md bg-slate-100 text-emerald-700">
                    <FileText className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">{document.name}</h3>
                    <p className="text-xs text-slate-500">{formatSize(document.size)} · {formatDate(document.uploadDate)}</p>
                  </div>
                </div>
                <button onClick={() => handleDelete(document.id, document.name)} className="inline-flex h-11 w-11 items-center justify-center rounded-md text-slate-400 hover:bg-red-50 hover:text-red-600" title="Delete document">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <Badge variant="primary">{labelize(document.type)}</Badge>
                {student.resumeId === document.id && <Badge variant="success">Primary resume</Badge>}
              </div>
              <p className="mt-3 truncate text-[11px] text-slate-400">{document.url}</p>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Upload a document"
        description="Resumes are automatically scanned to extract and auto-save profile details."
        footer={
          <>
            <Button variant="outline" onClick={() => setOpen(false)} disabled={scanning}>Cancel</Button>
            <Button type="submit" form="student-document-form" disabled={scanning}>
              {scanning ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
              {scanning ? 'Scanning…' : 'Save document'}
            </Button>
          </>
        }
      >
        <form id="student-document-form" onSubmit={submit} className="space-y-4">
          {error && <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
          <Select label="Document type" value={type} onChange={(event) => setType(event.target.value as (typeof DOCUMENT_TYPES)[number])} options={selectOptions(DOCUMENT_TYPES)} />
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Choose file</label>
            <input
              ref={fileRef}
              type="file"
              onChange={handleFile}
              className="block w-full cursor-pointer rounded-md border border-dashed border-slate-300 bg-slate-50 px-3 py-6 text-sm text-slate-500 file:mr-3 file:rounded-md file:border-0 file:bg-emerald-600 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-white hover:bg-slate-100"
            />
            {fileName && <p className="mt-2 text-xs text-slate-500">Selected: {fileName} ({formatSize(fileSize)})</p>}
          </div>
          {type === 'resume' && (
            <p className="rounded-md bg-emerald-50 p-3 text-xs text-emerald-800">
              Uploading a resume sets it as your primary resume, scans it for details (name, email, phone, department, graduation year, CGPA, backlogs, skills), and auto-saves them to your profile.
            </p>
          )}
        </form>
      </Modal>
    </div>
  )
}
