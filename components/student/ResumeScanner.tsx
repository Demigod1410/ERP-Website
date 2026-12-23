"use client"

import { useRef, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileScan,
  FileText,
  Loader2,
  Upload,
} from 'lucide-react'
import type { Student } from '@/types'
import { useStore, type ResumeScanSaveResult, type ScannedProfileFields } from '@/lib/store'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

interface ScanApiResponse {
  fileName: string
  fileSize: number
  fileType: string
  parsed: ScannedProfileFields & {
    skills: string[]
    textPreview: string
    extractionSource: 'pdf' | 'docx' | 'text' | 'fallback'
    characterCount: number
  }
}

interface ScanOutcome {
  fileName: string
  fileSize: number
  extractionSource: 'pdf' | 'docx' | 'text' | 'fallback'
  textPreview: string
  result: ResumeScanSaveResult
}

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

const ACCEPTED_EXTENSIONS = '.pdf,.docx,.txt,.md'

export function ResumeScanner({
  student,
  compact = false,
  onSaved,
}: {
  student: Student
  compact?: boolean
  onSaved?: (result: ResumeScanSaveResult) => void
}) {
  const { saveResumeWithScan } = useStore()
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [scanning, setScanning] = useState(false)
  const [error, setError] = useState('')
  const [outcome, setOutcome] = useState<ScanOutcome | null>(null)
  const [showPreview, setShowPreview] = useState(false)

  const processFile = async (file: File) => {
    setError('')
    setOutcome(null)
    setShowPreview(false)
    setScanning(true)

    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch('/api/resume/scan', {
        method: 'POST',
        body: formData,
      })

      const payload = (await response.json()) as ScanApiResponse & { error?: string }
      if (!response.ok) {
        throw new Error(payload.error || 'Unable to scan this resume.')
      }

      const { parsed } = payload
      const result = saveResumeWithScan(
        {
          name: file.name.replace(/\.[^.]+$/, ''),
          size: file.size,
          url: `storage/uploads/${Date.now()}-${file.name}`,
        },
        {
          fullName: parsed.fullName,
          email: parsed.email,
          phone: parsed.phone,
          department: parsed.department,
          graduationYear: parsed.graduationYear,
          cgpa: parsed.cgpa,
          backlogs: parsed.backlogs,
          skills: parsed.skills,
        },
        student.id
      )

      setOutcome({
        fileName: file.name,
        fileSize: file.size,
        extractionSource: parsed.extractionSource,
        textPreview: parsed.textPreview,
        result,
      })
      onSaved?.(result)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to scan and save resume.')
    } finally {
      setScanning(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) void processFile(file)
  }

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setDragging(false)
    if (scanning) return
    const file = event.dataTransfer.files?.[0]
    if (file) void processFile(file)
  }

  return (
    <div className="rounded-md border border-emerald-200/80 bg-emerald-50/40 p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-emerald-600 text-white">
            <FileScan className="h-5 w-5" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-semibold text-slate-900">
                Attach &amp; auto-scan resume
              </h2>
              <Badge variant="success">Auto-saves profile</Badge>
            </div>
            <p className="mt-0.5 text-xs text-slate-600">
              Upload your resume (PDF, DOCX, or TXT). Details like name, email, phone, department,
              graduation year, CGPA, backlogs, and skills are extracted and saved to your profile automatically.
            </p>
          </div>
        </div>
        {!compact && (
          <Button
            type="button"
            variant="success"
            size="sm"
            disabled={scanning}
            onClick={() => inputRef.current?.click()}
            className="shrink-0"
          >
            {scanning ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            {scanning ? 'Scanning…' : 'Choose resume'}
          </Button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_EXTENSIONS}
        onChange={handleFileChange}
        className="hidden"
      />

      <div
        onDragOver={(event) => {
          event.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => {
          if (!scanning) inputRef.current?.click()
        }}
        role="button"
        tabIndex={0}
        onKeyDown={(event) => {
          if ((event.key === 'Enter' || event.key === ' ') && !scanning) {
            event.preventDefault()
            inputRef.current?.click()
          }
        }}
        className={`mt-4 flex cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed px-4 text-center transition ${
          compact ? 'py-5' : 'py-7'
        } ${
          dragging
            ? 'border-emerald-500 bg-emerald-100/60'
            : 'border-emerald-300 bg-white/80 hover:border-emerald-400 hover:bg-white'
        }`}
      >
        {scanning ? (
          <>
            <Loader2 className="h-6 w-6 animate-spin text-emerald-600" />
            <p className="mt-2 text-sm font-medium text-slate-800">
              Scanning resume &amp; auto-saving extracted details…
            </p>
            <p className="mt-0.5 text-xs text-slate-500">This only takes a moment.</p>
          </>
        ) : (
          <>
            <FileText className="h-6 w-6 text-emerald-600" />
            <p className="mt-2 text-sm font-medium text-slate-800">
              Drop your resume here or <span className="text-emerald-700 underline">browse files</span>
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              Supports PDF, DOCX, TXT, and MD up to 10 MB
            </p>
          </>
        )}
      </div>

      {error && (
        <div className="mt-3 flex items-start gap-2 rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {outcome && (
        <div className="mt-4 rounded-md border border-emerald-200 bg-white p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <p className="text-sm font-semibold text-slate-900">
                Resume attached &amp; auto-saved
              </p>
            </div>
            <span className="text-xs text-slate-500">
              {outcome.fileName} · {formatSize(outcome.fileSize)}
            </span>
          </div>

          {outcome.result.savedFields.length > 0 ? (
            <div className="mt-3">
              <p className="text-xs font-medium text-slate-600">
                Information noted and saved to your profile:
              </p>
              <dl className="mt-2 grid gap-2 sm:grid-cols-2">
                {outcome.result.savedFields.map((field) => (
                  <div
                    key={field.label}
                    className="rounded-md border border-slate-100 bg-slate-50 px-3 py-2"
                  >
                    <dt className="text-[11px] font-medium text-slate-500">{field.label}</dt>
                    <dd className="mt-0.5 break-words text-xs font-semibold text-slate-900">
                      {field.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : (
            <p className="mt-2 text-xs text-slate-600">
              Your resume is set as your primary resume, but no new text fields could be detected automatically.
              If it is an image-only PDF, try uploading a text-based PDF or DOCX, or edit your profile manually.
            </p>
          )}

          {outcome.result.warnings.length > 0 && (
            <div className="mt-3 space-y-1.5">
              {outcome.result.warnings.map((warning) => (
                <p
                  key={warning}
                  className="flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800"
                >
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  {warning}
                </p>
              ))}
            </div>
          )}

          {outcome.textPreview && (
            <div className="mt-3 border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => setShowPreview((value) => !value)}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900"
              >
                {showPreview ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                {showPreview ? 'Hide' : 'View'} extracted text preview
              </button>
              {showPreview && (
                <pre className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap rounded-md bg-slate-50 p-3 font-mono text-[11px] leading-relaxed text-slate-600">
                  {outcome.textPreview}
                </pre>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
