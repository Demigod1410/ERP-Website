import type { Metadata } from 'next'
import { LoginForm } from '@/components/auth/LoginForm'

export const metadata: Metadata = {
  title: 'Admin Login',
  description: 'Sign in to the Campus Placement ERP administrator portal.',
}

export default function AdminLoginPage() {
  return <LoginForm role="admin" />
}
