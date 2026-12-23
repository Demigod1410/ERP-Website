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
    indigo: 'bg-[var(--house)]',
    emerald: 'bg-pine',
    amber: 'bg-saffron',
    sky: 'bg-steel-500',
    rose: 'bg-mauve-500',
    violet: 'bg-plum-500',
  }
  return (
    <div className="rounded-md border border-rule bg-surface p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-slate-500">
            <span className={cn('h-1.5 w-1.5 shrink-0 rounded-[1px]', tones[tone])} aria-hidden="true" />
            {label}
          </p>
          <p className="mt-2 font-display text-3xl font-semibold leading-none tracking-tight text-ink tabular-nums">
            {value}
          </p>
          {hint && <p className="mt-2 text-xs leading-4 text-slate-500">{hint}</p>}
        </div>
        <div className="shrink-0 text-slate-400" aria-hidden="true">
          {icon}
        </div>
      </div>
    </div>
  )
}
