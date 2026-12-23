"use client"

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { Bell, Compass, GraduationCap, LogOut, Menu, ShieldCheck, X } from 'lucide-react'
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
  onStartTour,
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
  onStartTour?: () => void
  onLogout: () => void
  children: React.ReactNode
}) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const activeItem = navItems.find((item) => item.id === active)
  const isAdmin = portal === 'admin'

  useEffect(() => {
    if (!mobileOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [mobileOpen])

  const sidebar = (
    <div className="flex h-full flex-col bg-ink text-white">
      <div className="flex items-center gap-3 border-b border-white/10 px-5 py-5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[var(--house)] text-white">
          <GraduationCap className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="truncate font-display text-sm font-semibold leading-tight text-white">{institution}</p>
          <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--house-soft)]">
            {isAdmin ? 'Admin Portal' : 'Student Portal'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="ml-auto flex h-11 w-11 items-center justify-center rounded-md text-slate-300 hover:bg-white/10 hover:text-white lg:hidden"
          aria-label="Close navigation"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav
        className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4"
        aria-label="Portal sections"
        data-tour="nav-container"
      >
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
              aria-current={isActive ? 'page' : undefined}
              data-tour={`nav-${item.id}`}
              className={cn(
                'flex min-h-11 w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors duration-150',
                isActive
                  ? 'bg-white text-ink'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              )}
            >
              <Icon className={cn('h-4 w-4 shrink-0', isActive ? 'text-[var(--house)]' : 'text-on-dark-muted')} />
              <span className="flex-1 text-left">{item.label}</span>
              {item.badge ? (
                <span className="rounded-[2px] bg-[var(--house)] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white">
                  {item.badge}
                </span>
              ) : null}
            </button>
          )
        })}
      </nav>

      <div className="border-t border-white/10 p-4">
        <div className="mb-3 flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/20 font-mono text-[11px] font-semibold text-white">
            {initials(sessionName || 'User')}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-white">{sessionName}</p>
            <p className="truncate text-xs text-on-dark-muted">{sessionEmail}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="flex min-h-11 w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-slate-300 transition-colors duration-150 hover:bg-white/10 hover:text-white"
        >
          <LogOut className="h-4 w-4" /> Sign out
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-paper" data-portal={portal}>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 lg:block">{sidebar}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
          <div
            className="drawer-overlay absolute inset-0 bg-ink/60"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="drawer-panel absolute inset-y-0 left-0 w-72 max-w-[85vw] shadow-float">{sidebar}</aside>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 border-b border-rule bg-paper/95 backdrop-blur-sm">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="flex h-11 w-11 items-center justify-center rounded-md text-slate-600 transition-colors duration-150 hover:bg-slate-100 hover:text-ink lg:hidden"
              aria-label="Open navigation"
              aria-expanded={mobileOpen}
              data-tour="mobile-nav-toggle"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0 flex-1">
              <p className="truncate font-display text-base font-semibold leading-tight text-ink">
                {activeItem?.label || 'Dashboard'}
              </p>
              <p className="hidden text-xs text-slate-500 sm:block">
                {isAdmin ? 'Manage campus placements end to end' : 'Track your placement journey'}
              </p>
            </div>
            <span className="hidden items-center gap-1.5 rounded-[2px] border border-rule bg-surface px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-[var(--house)] sm:inline-flex">
              {isAdmin ? <ShieldCheck className="h-3.5 w-3.5" /> : <GraduationCap className="h-3.5 w-3.5" />}
              {isAdmin ? 'Administrator' : 'Student'}
            </span>
            <div className="flex items-center gap-1" data-tour="header-actions">
              {onStartTour && (
                <button
                  type="button"
                  onClick={onStartTour}
                  className="flex h-11 w-11 items-center justify-center rounded-md text-slate-600 transition-colors duration-150 hover:bg-slate-100 hover:text-ink"
                  aria-label="Replay portal tour"
                  title="Replay portal tour"
                >
                  <Compass className="h-5 w-5" />
                </button>
              )}
              <button
                type="button"
                onClick={onNotifications}
                className="relative flex h-11 w-11 items-center justify-center rounded-md text-slate-600 transition-colors duration-150 hover:bg-slate-100 hover:text-ink"
                aria-label={`Notifications${notificationCount > 0 ? `, ${notificationCount} unread` : ''}`}
              >
                <Bell className="h-5 w-5" />
                {notificationCount > 0 && (
                  <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 font-mono text-[9px] font-semibold text-white">
                    {notificationCount > 9 ? '9+' : notificationCount}
                  </span>
                )}
              </button>
            </div>
            <Link
              href="/"
              className="hidden min-h-11 items-center rounded-md px-3 text-xs font-semibold text-slate-500 transition-colors duration-150 hover:bg-slate-100 hover:text-ink sm:inline-flex"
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
