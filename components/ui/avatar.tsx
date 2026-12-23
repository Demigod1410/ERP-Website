"use client"

import { ReactNode } from 'react'

export interface AvatarProps {
  className?: string
  size?: 'sm' | 'md' | 'lg'
  src?: string
  fallback?: string
}

export function Avatar({ className, size = 'md', src, fallback }: AvatarProps) {
  const sizeMap = { sm: 'w-8 h-8', md: 'w-10 h-10', lg: 'w-12 h-12' }

  return (
    <div
      className={`flex items-center justify-center overflow-hidden rounded-full border border-rule bg-slate-100 text-slate-700 ${sizeMap[size]} ${className ?? ''}`}
      style={{
        backgroundImage: src ? `url(${src})` : undefined,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {fallback ? (
        <span className="flex items-center justify-center text-xs font-semibold">{fallback}</span>
      ) : (
        <span className="flex items-center justify-center text-sm font-semibold">{fallback}</span>
      )}
    </div>
  )
}
