"use client"

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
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
    <div className="flex min-h-screen bg-slate-50">
      {/* Brand panel */}
      <div className={`relative hidden w-1/2 overflow-hidden lg:flex ${isAdmin ? 'bg-slate-950' : 'bg-emerald-950'}`}>
        <div
          className={`absolute inset-0 ${
            isAdmin
              ? 'bg-[radial-gradient(circle_at_top_right,rgba(99,102,241,0.4),transparent_50%),radial-gradient(circle_at_bottom_left,rgba(56,189,248,0.15),transparent_45%)]'
              : 'bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.35),transparent_50%),radial-gradient(circle_at_bottom_left,rgba(45,212,191,0.15),transparent_45%)]'
          }`}
        />
        <div className="relative flex w-full flex-col justify-between p-12">
          <Link href="/" className="flex items-center gap-3 text-white">
            <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${isAdmin ? 'bg-indigo-600' : 'bg-emerald-600'}`}>
              <GraduationCap className="h-5 w-5" />
            </span>
            <span>
              <span className="block text-sm font-bold">Campus Placement ERP</span>
              <span className="block text-xs text-white/60">Sunrise Institute of Technology</span>
            </span>
          </Link>

          <div className="max-w-md">
            <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium ${
              isAdmin ? 'border-indigo-400/30 bg-indigo-400/10 text-indigo-200' : 'border-emerald-400/30 bg-emerald-400/10 text-emerald-200'
            }`}>
              {isAdmin ? <ShieldCheck className="h-3.5 w-3.5" /> : <GraduationCap className="h-3.5 w-3.5" />}
              {isAdmin ? 'Administrator access' : 'Student access'}
            </span>
            <h1 className="mt-5 text-4xl font-bold leading-tight text-white">
              {isAdmin ? 'Run the placement season with clarity.' : 'Your next opportunity starts here.'}
            </h1>
            <p className="mt-4 text-sm leading-6 text-white/70">
              {isAdmin
                ? 'Manage students, recruiters, drives, interviews and placement results from one operations dashboard.'
                : 'Track eligible drives, applications, interviews and offer letters from your personal placement workspace.'}
            </p>
            <div className="mt-8 space-y-3">
              {(isAdmin
                ? ['Student & company records', 'Drive and eligibility management', 'Applications and interview tracking', 'Reports, announcements and settings']
                : ['Eligibility-aware placement drives', 'Application status tracking', 'Interview schedules and reminders', 'Documents and placement results']
              ).map((item) => (
                <p key={item} className="flex items-center gap-2 text-sm text-white/80">
                  <CheckCircle2 className={`h-4 w-4 ${isAdmin ? 'text-indigo-300' : 'text-emerald-300'}`} />
                  {item}
                </p>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-white/40">
            <Building2 className="h-4 w-4" /> Campus Placement ERP · Demo build
          </div>
        </div>
      </div>

      {/* Form panel */}
      <div className="flex w-full flex-col justify-center px-4 py-10 sm:px-8 lg:w-1/2">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 flex items-center justify-between lg:hidden">
            <Link href="/" className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <span className={`flex h-8 w-8 items-center justify-center rounded-lg text-white ${isAdmin ? 'bg-indigo-600' : 'bg-emerald-600'}`}>
                <GraduationCap className="h-4 w-4" />
              </span>
              Campus Placement ERP
            </Link>
          </div>

          <Link href="/" className="mb-6 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition hover:text-slate-800">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to home
          </Link>

          <div>
            <p className={`text-xs font-semibold uppercase tracking-wide ${isAdmin ? 'text-indigo-600' : 'text-emerald-600'}`}>
              {isAdmin ? 'Administrator' : 'Student'} sign in
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              {isAdmin ? 'Welcome back, officer' : 'Welcome back'}
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              {isAdmin
                ? 'Sign in with your placement cell administrator account.'
                : 'Sign in with your college email to access your placement portal.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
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
              <Mail className="pointer-events-none absolute left-3 top-[38px] h-4 w-4 text-slate-400" />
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
                className="pl-10 pr-10"
              />
              <LockKeyhole className="pointer-events-none absolute left-3 top-[38px] h-4 w-4 text-slate-400" />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                className="absolute right-3 top-[34px] rounded p-1 text-slate-400 transition hover:text-slate-600"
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

          <div className="mt-6 rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Demo account</p>
                <p className="mt-1 text-sm font-medium text-slate-900">
                  {isAdmin ? 'admin@campusplacement.edu' : 'john.carter@campusplacement.edu'}
                </p>
                <p className="text-xs text-slate-500">Password: {isAdmin ? 'admin123' : 'student123'}</p>
              </div>
              <Button variant="outline" size="sm" onClick={fillDemo}>
                Fill
              </Button>
            </div>
          </div>

          <div className="mt-8 border-t border-slate-200 pt-5 text-center text-sm text-slate-500">
            {isAdmin ? (
              <>
                Looking for the student portal?{' '}
                <Link href="/login/student" className="font-semibold text-emerald-600 hover:text-emerald-700">
                  Student login
                </Link>
              </>
            ) : (
              <>
                Placement cell staff?{' '}
                <Link href="/login/admin" className="font-semibold text-indigo-600 hover:text-indigo-700">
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
