"use client"

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Eye,
  EyeOff,
  GraduationCap,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from 'lucide-react'
import { useStore } from '@/lib/store'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export function LoginForm({ role }: { role: 'admin' | 'student' }) {
  const router = useRouter()
  const { login, session, status } = useStore()
  const [email, setEmail] = useState(role === 'admin' ? 'admin@campusplacement.edu' : 'john.carter@campusplacement.edu')
  const [password, setPassword] = useState(role === 'admin' ? 'admin123' : 'student123')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const isAdmin = role === 'admin'

  useEffect(() => {
    if (status === 'authenticated' && session) {
      router.replace(session.role === 'admin' ? '/admin' : '/student')
    }
  }, [status, session, router])

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    const result = login(email, password, role)
    setSubmitting(false)
    if (!result.ok) {
      setError(result.error || 'Unable to sign in.')
      return
    }
    router.push(role === 'admin' ? '/admin' : '/student')
  }

  const fillDemo = () => {
    setEmail(isAdmin ? 'admin@campusplacement.edu' : 'john.carter@campusplacement.edu')
    setPassword(isAdmin ? 'admin123' : 'student123')
    setError('')
  }

  return (
    <div className="flex min-h-screen bg-paper" data-portal={role}>
      {/* Brand panel */}
      <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-ink p-12 text-white lg:flex xl:p-16">
        <div className="flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3 text-white">
            <span className="flex h-10 w-10 items-center justify-center rounded-md bg-[var(--house)]">
              <GraduationCap className="h-5 w-5" />
            </span>
            <span>
              <span className="block font-display text-sm font-semibold leading-tight">Campus Placement ERP</span>
              <span className="mt-0.5 block font-mono text-[10px] uppercase tracking-[0.12em] text-on-dark-muted">
                Sunrise Institute of Technology
              </span>
            </span>
          </Link>
          <span className="inline-flex items-center gap-2 rounded-[2px] border border-white/20 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--house-soft)]">
            {isAdmin ? <ShieldCheck className="h-3.5 w-3.5" /> : <GraduationCap className="h-3.5 w-3.5" />}
            {isAdmin ? 'Administrator' : 'Student'}
          </span>
        </div>

        <div className="max-w-lg">
          <h1 className="font-display text-4xl font-semibold leading-[1.08] tracking-tight text-white xl:text-5xl">
            {isAdmin ? 'Run the placement season with clarity.' : 'Your next opportunity starts here.'}
          </h1>
          <p className="mt-5 max-w-md text-sm leading-6 text-slate-300">
            {isAdmin
              ? 'Manage students, recruiters, drives, interviews and placement results from one operations dashboard.'
              : 'Track eligible drives, applications, interviews and offer letters from your personal placement workspace.'}
          </p>
          <div className="mt-10 border-t border-white/10">
            {(isAdmin
              ? ['Student & company records', 'Drive and eligibility management', 'Applications and interview tracking', 'Reports, announcements and settings']
              : ['Eligibility-aware placement drives', 'Application status tracking', 'Interview schedules and reminders', 'Documents and placement results']
            ).map((item) => (
              <p key={item} className="border-b border-white/10 py-3 text-sm text-slate-200">
                {item}
              </p>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-on-dark-muted">
          <Building2 className="h-4 w-4" /> Campus Placement ERP · Demo build
        </div>
      </div>

      {/* Form panel */}
      <div className="flex w-full flex-col justify-center px-4 py-10 sm:px-8 lg:w-1/2">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 flex items-center justify-between lg:hidden">
            <Link href="/" className="flex items-center gap-2 text-sm font-semibold text-ink">
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[var(--house)] text-white">
                <GraduationCap className="h-4 w-4" />
              </span>
              Campus Placement ERP
            </Link>
          </div>

          <Link href="/" className="mb-8 inline-flex min-h-11 items-center gap-1.5 text-xs font-semibold text-slate-500 transition-colors duration-150 hover:text-ink">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to home
          </Link>

          <div>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-ink">
              {isAdmin ? 'Welcome back, officer' : 'Welcome back'}
            </h2>
            <p className="mt-2 max-w-prose text-sm leading-6 text-slate-500">
              {isAdmin
                ? 'Sign in with your placement cell administrator account.'
                : 'Sign in with your college email to access your placement portal.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            {error && (
              <div role="alert" className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <div className="relative">
              <Input
                label="Email address"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder={isAdmin ? 'admin@campusplacement.edu' : 'you@campusplacement.edu'}
                className="pl-10"
              />
              <Mail className="pointer-events-none absolute left-3 top-[36px] h-4 w-4 text-slate-400" />
            </div>

            <div className="relative">
              <Input
                label="Password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                className="pl-10 pr-12"
              />
              <LockKeyhole className="pointer-events-none absolute left-3 top-[36px] h-4 w-4 text-slate-400" />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                className="absolute right-1 top-[24px] flex h-10 w-10 items-center justify-center rounded-md text-slate-500 transition-colors duration-150 hover:bg-slate-100 hover:text-ink"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>

            <Button
              type="submit"
              size="lg"
              disabled={submitting}
              variant={isAdmin ? 'primary' : 'success'}
              className="w-full"
            >
              {submitting ? 'Signing in…' : 'Sign in'}
              {!submitting && <ArrowRight className="h-4 w-4" />}
            </Button>
          </form>

          <div className="mt-6 rounded-md border border-rule bg-surface p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-slate-500">Demo account</p>
                <p className="mt-1.5 truncate text-sm font-semibold text-ink">
                  {isAdmin ? 'admin@campusplacement.edu' : 'john.carter@campusplacement.edu'}
                </p>
                <p className="mt-0.5 font-mono text-xs text-slate-500">Password: {isAdmin ? 'admin123' : 'student123'}</p>
              </div>
              <Button variant="outline" size="sm" onClick={fillDemo}>
                Fill
              </Button>
            </div>
          </div>

          <div className="mt-8 border-t border-rule pt-5 text-center text-sm text-slate-500">
            {isAdmin ? (
              <>
                Looking for the student portal?{' '}
                <Link href="/login/student" className="inline-flex min-h-11 items-center font-semibold text-emerald-700 hover:text-emerald-800">
                  Student login
                </Link>
              </>
            ) : (
              <>
                Placement cell staff?{' '}
                <Link href="/login/admin" className="inline-flex min-h-11 items-center font-semibold text-indigo-700 hover:text-indigo-800">
                  Admin login
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
