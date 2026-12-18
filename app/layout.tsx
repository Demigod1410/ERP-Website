import type { Metadata } from 'next'
import './globals.css'
import { StoreProvider } from '@/lib/store'
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: {
    default: 'Campus Placement ERP',
    template: '%s · Campus Placement ERP',
  },
  description:
    'A campus placement management ERP demo for administrators, students, drives, applications, interviews and placement results.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="font-sans">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  )
}
