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
      className={`rounded-full ${sizeMap[size]} ${className}`} 
      style={{ backgroundImage: src ? `url(${src})` : undefined }}
    >
      {fallback ? (
        <span className="flex items-center justify-center text-xs font-medium">{fallback}</span>
      ) : (
        <span className="flex items-center justify-center text-sm font-medium">{fallback}</span>
      )}
    </div>
  )
}