"use client"

import { useMemo, useState } from 'react'
import { Bell, BellRing, CheckCheck, ClipboardList, Megaphone, Mic2, Trophy } from 'lucide-react'
import { useStore } from '@/lib/store'
import { formatDateTime } from '@/lib/utils'
import { PageHeader } from '@/components/ui/page-header'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/select'
import { Card } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/empty-state'

const icons = {
  announcement: Megaphone,
  'application-update': ClipboardList,
  'interview-schedule': Mic2,
  'placement-result': Trophy,
}

export function StudentNotificationsModule() {
  const { data, session, markNotificationRead, markAllNotificationsRead } = useStore()
  const [filter, setFilter] = useState('all')

  const notifications = useMemo(() => {
    return data.notifications
      .filter((notification) => notification.userId === session?.userId)
      .filter((notification) => (filter === 'unread' ? !notification.read : true))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  }, [data.notifications, session, filter])

  const unreadCount = data.notifications.filter(
    (notification) => notification.userId === session?.userId && !notification.read
  ).length

  return (
    <div>
      <PageHeader
        title="Notifications"
        description={`${unreadCount} unread notification${unreadCount === 1 ? '' : 's'} · application updates, interviews, results and announcements.`}
        actions={
          <>
            <div className="w-36">
              <Select value={filter} onChange={(event) => setFilter(event.target.value)} options={[
                { value: 'all', label: 'All' },
                { value: 'unread', label: 'Unread' },
              ]} />
            </div>
            <Button variant="outline" onClick={() => session && markAllNotificationsRead(session.userId)} disabled={unreadCount === 0}>
              <CheckCheck className="h-4 w-4" /> Mark all read
            </Button>
          </>
        }
      />

      {notifications.length === 0 ? (
        <EmptyState
          icon={<Bell className="h-6 w-6" />}
          title="No notifications"
          description="Updates about applications, interviews and placement results will appear here."
        />
      ) : (
        <div className="space-y-3">
          {notifications.map((notification) => {
            const Icon = icons[notification.type] || Bell
            return (
              <Card key={notification.id} className={`p-5 ${notification.read ? '' : 'border-emerald-200 bg-emerald-50/30'}`}>
                <div className="flex items-start gap-3">
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${notification.read ? 'bg-slate-100 text-slate-500' : 'bg-emerald-50 text-emerald-600'}`}>
                    <Icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold text-slate-900">{notification.title}</h3>
                      {!notification.read && <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-semibold text-white">New</span>}
                    </div>
                    <p className="mt-1 text-sm leading-6 text-slate-600">{notification.message}</p>
                    <p className="mt-1 text-[11px] text-slate-400">{formatDateTime(notification.createdAt)}</p>
                  </div>
                  {!notification.read && (
                    <Button variant="ghost" size="sm" onClick={() => markNotificationRead(notification.id)}>
                      <BellRing className="h-3.5 w-3.5" /> Mark read
                    </Button>
                  )}
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
