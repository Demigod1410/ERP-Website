"use client"

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Bell,
  Briefcase,
  CalendarDays,
  ClipboardList,
  FileText,
  LayoutDashboard,
  UserRound,
} from 'lucide-react'
import { useStore } from '@/lib/store'
import { DashboardShell, type ShellNavItem } from '@/components/layout/DashboardShell'
import { StudentDashboard } from '@/components/student/StudentDashboard'
import { StudentProfileModule } from '@/components/student/StudentProfileModule'
import { StudentOpportunitiesModule } from '@/components/student/StudentOpportunitiesModule'
import { StudentApplicationsModule } from '@/components/student/StudentApplicationsModule'
import { StudentInterviewsModule } from '@/components/student/StudentInterviewsModule'
import { StudentDocumentsModule } from '@/components/student/StudentDocumentsModule'
import { StudentNotificationsModule } from '@/components/student/StudentNotificationsModule'
import { OnboardingTour } from '@/components/onboarding/OnboardingTour'
import { studentTourSteps } from '@/lib/onboarding'

export function StudentPortal() {
  const { data, session, logout } = useStore()
  const router = useRouter()
  const [active, setActive] = useState('dashboard')
  const [tourSignal, setTourSignal] = useState(0)

  const unread = data.notifications.filter(
    (notification) => notification.userId === session?.userId && !notification.read
  ).length

  const navItems: ShellNavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'profile', label: 'My Profile', icon: UserRound },
    { id: 'opportunities', label: 'Placement Opportunities', icon: Briefcase },
    { id: 'applications', label: 'My Applications', icon: ClipboardList },
    { id: 'interviews', label: 'Interview Schedule', icon: CalendarDays },
    { id: 'documents', label: 'My Documents', icon: FileText },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: unread || undefined },
  ]

  const handleLogout = () => {
    logout()
    router.push('/login/student')
  }

  const renderModule = () => {
    switch (active) {
      case 'profile':
        return <StudentProfileModule />
      case 'opportunities':
        return <StudentOpportunitiesModule />
      case 'applications':
        return <StudentApplicationsModule onNavigate={setActive} />
      case 'interviews':
        return <StudentInterviewsModule />
      case 'documents':
        return <StudentDocumentsModule />
      case 'notifications':
        return <StudentNotificationsModule />
      default:
        return <StudentDashboard onNavigate={setActive} />
    }
  }

  return (
    <>
      <DashboardShell
        portal="student"
        navItems={navItems}
        active={active}
        onNavigate={setActive}
        sessionName={session?.name || 'Student'}
        sessionEmail={session?.email || ''}
        institution={data.settings.institutionName}
        notificationCount={unread}
        onNotifications={() => setActive('notifications')}
        onStartTour={() => setTourSignal((value) => value + 1)}
        onLogout={handleLogout}
      >
        {renderModule()}
      </DashboardShell>
      <OnboardingTour
        portal="student"
        userId={session?.userId}
        steps={studentTourSteps}
        startSignal={tourSignal}
      />
    </>
  )
}
