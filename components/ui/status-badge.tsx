import React from 'react'
import { cn } from '@/lib/utils'

const statusClasses: Record<string, string> = {
  applied: 'bg-sky-50 text-sky-700',
  'under-review': 'bg-purple-50 text-purple-700',
  shortlisted: 'bg-emerald-50 text-emerald-700',
  'aptitude-test': 'bg-amber-50 text-amber-700',
  'technical-interview': 'bg-blue-50 text-blue-700',
  'hr-interview': 'bg-cyan-50 text-cyan-700',
  selected: 'bg-emerald-600 text-white',
  rejected: 'bg-red-600 text-white',
  'on-hold': 'bg-amber-100 text-amber-800',
  withdrawn: 'bg-slate-200 text-slate-600',
  pending: 'bg-amber-50 text-amber-700',
  pass: 'bg-emerald-50 text-emerald-700',
  fail: 'bg-red-50 text-red-700',
  'not-conducted': 'bg-slate-100 text-slate-500',
  open: 'bg-emerald-50 text-emerald-700',
  draft: 'bg-slate-100 text-slate-600',
  'applications-closed': 'bg-amber-50 text-amber-700',
  'in-progress': 'bg-blue-50 text-blue-700',
  completed: 'bg-indigo-50 text-indigo-700',
  cancelled: 'bg-red-50 text-red-700',
  placed: 'bg-emerald-600 text-white',
  placed_multiple: 'bg-indigo-600 text-white',
  not_placed: 'bg-slate-100 text-slate-600',
  'full-time': 'bg-indigo-50 text-indigo-700',
  internship: 'bg-sky-50 text-sky-700',
  online: 'bg-sky-50 text-sky-700',
  offline: 'bg-slate-100 text-slate-700',
}

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize',
        statusClasses[status] || 'bg-slate-100 text-slate-700',
        className
      )}
    >
      {status.replace(/-/g, ' ').replace(/_/g, ' ')}
    </span>
  )
}
