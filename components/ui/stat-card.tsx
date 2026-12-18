import React from 'react'
import { cn } from '@/lib/utils'

export function StatCard({
  label,
  value,
  icon,
  hint,
  tone = 'indigo',
}: {
  label: string
  value: string | number
  icon: React.ReactNode
  hint?: string
  tone?: 'indigo' | 'emerald' | 'amber' | 'sky' | 'rose' | 'violet'
}) {
  const tones = {
    indigo: 'bg-indigo-50 text-indigo-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
    sky: 'bg-sky-50 text-sky-600',
    rose: 'bg-rose-50 text-rose-600',
    violet: 'bg-violet-50 text-violet-600',
  }
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">{value}</p>
          {hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
        </div>
        <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-lg', tones[tone])}>
          {icon}
        </div>
      </div>
    </div>
  )
}
