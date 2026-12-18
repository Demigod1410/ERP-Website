import type { Metadata } from 'next'
import { LoginForm } from '@/components/auth/LoginForm'

export const metadata: Metadata = {
  title: 'Student Login',
  description: 'Sign in to the Campus Placement ERP student portal.',
}

export default function StudentLoginPage() {
  return <LoginForm role="student" />
}
