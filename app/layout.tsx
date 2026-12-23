import type { Metadata } from 'next'
import { Fraunces, IBM_Plex_Mono, Manrope } from 'next/font/google'
import './globals.css'
import { StoreProvider } from '@/lib/store'

const sans = Manrope({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
})

const display = Fraunces({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
})

const mono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
  display: 'swap',
})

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
    <html lang="en" className={`${sans.variable} ${display.variable} ${mono.variable} font-sans`}>
      <body className="min-h-screen bg-paper text-ink antialiased">
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  )
}
