"use client"

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  BarChart3,
  Briefcase,
  Building2,
  CalendarDays,
  ClipboardList,
  FolderOpen,
  LayoutDashboard,
  Megaphone,
  Mic2,
  Settings,
  Trophy,
  Users,
} from 'lucide-react'
import { useStore } from '@/lib/store'
import { DashboardShell, type ShellNavItem } from '@/components/layout/DashboardShell'
import { AdminDashboard } from '@/components/admin/AdminDashboard'
import { StudentsModule } from '@/components/admin/StudentsModule'
import { CompaniesModule } from '@/components/admin/CompaniesModule'
import { DrivesModule } from '@/components/admin/DrivesModule'
import { ApplicationsModule } from '@/components/admin/ApplicationsModule'
import { InterviewsModule } from '@/components/admin/InterviewsModule'
import { PlacementsModule } from '@/components/admin/PlacementsModule'
import { DocumentsModule } from '@/components/admin/DocumentsModule'
import { AnnouncementsModule } from '@/components/admin/AnnouncementsModule'
import { ReportsModule } from '@/components/admin/ReportsModule'
import { SettingsModule } from '@/components/admin/SettingsModule'
import { OnboardingTour } from '@/components/onboarding/OnboardingTour'
import { adminTourSteps } from '@/lib/onboarding'

export function AdminPortal() {
  const { data, session, logout } = useStore()
  const router = useRouter()
  const [active, setActive] = useState('dashboard')
  const [tourSignal, setTourSignal] = useState(0)

  const pendingApplications = data.applications.filter((application) =>
    ['applied', 'under-review', 'on-hold'].includes(application.status)
  ).length

  const navItems: ShellNavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'students', label: 'Student Management', icon: Users },
    { id: 'companies', label: 'Company Management', icon: Building2 },
    { id: 'drives', label: 'Placement Drives', icon: Briefcase },
    { id: 'applications', label: 'Applications', icon: ClipboardList, badge: pendingApplications || undefined },
    { id: 'interviews', label: 'Interview Management', icon: Mic2 },
    { id: 'placements', label: 'Placement Results', icon: Trophy },
    { id: 'documents', label: 'Document Management', icon: FolderOpen },
    { id: 'announcements', label: 'Announcements', icon: Megaphone },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ]

  const unread = data.notifications.filter(
    (notification) => notification.userId === session?.userId && !notification.read
  ).length

  const handleLogout = () => {
    logout()
    router.push('/login/admin')
  }

  const renderModule = () => {
    switch (active) {
      case 'students':
        return <StudentsModule />
      case 'companies':
        return <CompaniesModule />
      case 'drives':
        return <DrivesModule />
      case 'applications':
        return <ApplicationsModule />
      case 'interviews':
        return <InterviewsModule />
      case 'placements':
        return <PlacementsModule />
      case 'documents':
        return <DocumentsModule />
      case 'announcements':
        return <AnnouncementsModule />
      case 'reports':
        return <ReportsModule />
      case 'settings':
        return <SettingsModule />
      default:
        return <AdminDashboard onNavigate={setActive} />
    }
  }

  return (
    <>
      <DashboardShell
        portal="admin"
        navItems={navItems}
        active={active}
        onNavigate={setActive}
        sessionName={session?.name || 'Administrator'}
        sessionEmail={session?.email || ''}
        institution={data.settings.institutionName}
        notificationCount={unread}
        onNotifications={() => setActive('dashboard')}
        onStartTour={() => setTourSignal((value) => value + 1)}
        onLogout={handleLogout}
      >
        {renderModule()}
      </DashboardShell>
      <OnboardingTour
        portal="admin"
        userId={session?.userId}
        steps={adminTourSteps}
        startSignal={tourSignal}
      />
    </>
  )
}
