"use client"

import React, { useState } from 'react'
import Link from 'next/link'
import { Bell, GraduationCap, LogOut, Menu, ShieldCheck, X } from 'lucide-react'
import { cn, initials } from '@/lib/utils'

export interface ShellNavItem {
  id: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  badge?: number
}

export function DashboardShell({
  portal,
  navItems,
  active,
  onNavigate,
  sessionName,
  sessionEmail,
  institution,
  notificationCount,
  onNotifications,
  onLogout,
  children,
}: {
  portal: 'admin' | 'student'
  navItems: ShellNavItem[]
  active: string
  onNavigate: (id: string) => void
  sessionName: string
  sessionEmail: string
  institution: string
  notificationCount: number
  onNotifications?: () => void
  onLogout: () => void
  children: React.ReactNode
}) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const activeItem = navItems.find((item) => item.id === active)
  const isAdmin = portal === 'admin'
  const accentText = isAdmin ? 'text-indigo-300' : 'text-emerald-300'
  const accentBg = isAdmin ? 'bg-indigo-600' : 'bg-emerald-600'
  const accentRing = isAdmin ? 'ring-indigo-500/30' : 'ring-emerald-500/30'

  const sidebar = (
    <div className="flex h-full flex-col bg-slate-950">
      <div className="flex items-center gap-3 border-b border-white/10 px-5 py-5">
        <div className={cn('flex h-10 w-10 items-center justify-center rounded-xl text-white', accentBg)}>
          <GraduationCap className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-white">{institution}</p>
          <p className={cn('text-xs font-medium uppercase tracking-wide', accentText)}>
            {isAdmin ? 'Admin Portal' : 'Student Portal'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="ml-auto rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
          aria-label="Close navigation"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = item.id === active
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onNavigate(item.id)
                setMobileOpen(false)
              }}
              className={cn(
                'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition',
                isActive
                  ? cn('bg-white/10 text-white ring-1', accentRing)
                  : 'text-slate-400 hover:bg-white/5 hover:text-white'
              )}
            >
              <Icon className={cn('h-4 w-4', isActive && accentText)} />
              <span className="flex-1 text-left">{item.label}</span>
              {item.badge ? (
                <span className={cn('rounded-full px-2 py-0.5 text-[10px] font-semibold text-white', accentBg)}>
                  {item.badge}
                </span>
              ) : null}
            </button>
          )
        })}
      </nav>

      <div className="border-t border-white/10 p-4">
        <div className="mb-3 flex items-center gap-3">
          <div className={cn('flex h-9 w-9 items-center justify-center rounded-full text-xs font-semibold text-white', accentBg)}>
            {initials(sessionName || 'User')}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-white">{sessionName}</p>
            <p className="truncate text-xs text-slate-400">{sessionEmail}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-400 transition hover:bg-white/5 hover:text-white"
        >
          <LogOut className="h-4 w-4" /> Sign out
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-slate-50">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 lg:block">{sidebar}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-slate-900/60" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85vw]">{sidebar}</aside>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-900">{activeItem?.label || 'Dashboard'}</p>
              <p className="hidden text-xs text-slate-500 sm:block">
                {isAdmin ? 'Manage campus placements end to end' : 'Track your placement journey'}
              </p>
            </div>
            <span
              className={cn(
                'hidden items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium sm:inline-flex',
                isAdmin ? 'bg-indigo-50 text-indigo-700' : 'bg-emerald-50 text-emerald-700'
              )}
            >
              {isAdmin ? <ShieldCheck className="h-3.5 w-3.5" /> : <GraduationCap className="h-3.5 w-3.5" />}
              {isAdmin ? 'Administrator' : 'Student'}
            </span>
            <button
              type="button"
              onClick={onNotifications}
              className="relative rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
              aria-label="Notifications"
            >
              <Bell className="h-5 w-5" />
              {notificationCount > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold text-white">
                  {notificationCount > 9 ? '9+' : notificationCount}
                </span>
              )}
            </button>
            <Link
              href="/"
              className="hidden rounded-lg px-3 py-1.5 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 sm:inline-flex"
            >
              Public site
            </Link>
          </div>
        </header>

        <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  )
}
