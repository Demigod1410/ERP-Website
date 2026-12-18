"use client"

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { GraduationCap } from 'lucide-react'
import { useStore } from '@/lib/store'

export function ProtectedRoute({ role, children }: { role: 'admin' | 'student'; children: React.ReactNode }) {
  const { session, status } = useStore()
  const router = useRouter()

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.replace(role === 'admin' ? '/login/admin' : '/login/student')
      return
    }
    if (status === 'authenticated' && session && session.role !== role) {
      router.replace(session.role === 'admin' ? '/admin' : '/student')
    }
  }, [status, session, role, router])

  if (status === 'loading' || !session || session.role !== role) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3 text-slate-500">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-600 text-white">
            <GraduationCap className="h-6 w-6" />
          </div>
          <p className="text-sm">Checking your access…</p>
        </div>
      </div>
    )
  }

  return <>{children}</>
}
