"use client"

import React from 'react'
import { cn } from '@/lib/utils'

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success' | 'inverse' | 'inverseOutline'
  size?: 'sm' | 'md' | 'lg'
}

const variants: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary: 'bg-[var(--house)] text-white hover:bg-[var(--house-strong)] shadow-hairline',
  secondary: 'bg-ink text-white hover:bg-slate-800 shadow-hairline',
  outline: 'border border-rule bg-surface text-ink hover:bg-slate-100',
  ghost: 'text-slate-600 hover:bg-slate-100 hover:text-ink',
  danger: 'bg-red-600 text-white hover:bg-red-700 shadow-hairline',
  success: 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-hairline',
  inverse: 'bg-white text-ink hover:bg-slate-100 shadow-hairline',
  inverseOutline: 'border border-white/30 bg-white/5 text-white hover:bg-white/10',
}

const sizes: Record<NonNullable<ButtonProps['size']>, string> = {
  sm: 'h-10 px-3 text-xs',
  md: 'h-11 px-4 text-sm',
  lg: 'h-12 px-6 text-sm',
}

export function Button({ className, variant = 'primary', size = 'md', type = 'button', ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex select-none items-center justify-center gap-2 rounded-md font-semibold transition-[transform,background-color,border-color,color,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    />
  )
}
