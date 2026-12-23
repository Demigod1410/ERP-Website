import React from 'react'
import { cn } from '@/lib/utils'

const positive = 'border-emerald-200 bg-emerald-50 text-emerald-700'
const positiveSolid = 'border-emerald-600 bg-emerald-600 text-white'
const active = 'border-amber-300 bg-amber-50 text-amber-800'
const negative = 'border-red-200 bg-red-50 text-red-700'
const negativeSolid = 'border-red-600 bg-red-600 text-white'
const neutral = 'border-slate-200 bg-slate-100 text-slate-600'

const statusClasses: Record<string, string> = {
  applied: active,
  'under-review': active,
  shortlisted: positive,
  'aptitude-test': active,
  'technical-interview': active,
  'hr-interview': active,
  selected: positiveSolid,
  rejected: negativeSolid,
  'on-hold': active,
  withdrawn: neutral,
  pending: active,
  pass: positive,
  fail: negative,
  'not-conducted': neutral,
  open: positive,
  draft: neutral,
  'applications-closed': active,
  'in-progress': active,
  completed: positive,
  cancelled: negative,
  placed: positiveSolid,
  placed_multiple: positiveSolid,
  not_placed: neutral,
  'full-time': positive,
  internship: active,
  online: active,
  offline: neutral,
}

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center whitespace-nowrap rounded-[2px] border px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.06em]',
        statusClasses[status] || neutral,
        className
      )}
    >
      {status.replace(/-/g, ' ').replace(/_/g, ' ')}
    </span>
  )
}
