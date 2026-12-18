import type { Metadata } from 'next'
import { ProtectedRoute } from '@/components/auth/ProtectedRoute'
import { AdminPortal } from '@/components/admin/AdminPortal'

export const metadata: Metadata = {
  title: 'Admin Dashboard',
  description: 'Campus Placement ERP administrator portal.',
}

export default function AdminPage() {
  return (
    <ProtectedRoute role="admin">
      <AdminPortal />
    </ProtectedRoute>
  )
}
