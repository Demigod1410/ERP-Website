import type { Metadata } from 'next'
import { ProtectedRoute } from '@/components/auth/ProtectedRoute'
import { StudentPortal } from '@/components/student/StudentPortal'

export const metadata: Metadata = {
  title: 'Student Dashboard',
  description: 'Campus Placement ERP student portal.',
}

export default function StudentPage() {
  return (
    <ProtectedRoute role="student">
      <StudentPortal />
    </ProtectedRoute>
  )
}
