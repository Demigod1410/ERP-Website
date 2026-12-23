import React from 'react'
import { cn } from '@/lib/utils'

export interface BadgeProps {
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info'
  className?: string
  children: React.ReactNode
}

const variants = {
  default: 'border-rule bg-slate-100 text-slate-700',
  primary: 'border-indigo-200 bg-indigo-50 text-indigo-700',
  success: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  warning: 'border-amber-300 bg-amber-50 text-amber-800',
  danger: 'border-red-200 bg-red-50 text-red-700',
  info: 'border-sky-200 bg-sky-50 text-sky-700',
}

export function Badge({ variant = 'default', className, children }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center whitespace-nowrap rounded-[2px] border px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.06em]',
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  )
}
