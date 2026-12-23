import Link from 'next/link'
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Bell,
  Briefcase,
  Building2,
  CalendarDays,
  FileText,
  GraduationCap,
  LayoutDashboard,
  Mail,
  MapPin,
  Mic2,
  ShieldCheck,
  Trophy,
  UserRound,
  Users,
} from 'lucide-react'

const features = [
  {
    icon: Users,
    title: 'Student management',
    description: 'Maintain academic profiles, skills, resumes and eligibility in one searchable directory.',
  },
  {
    icon: Building2,
    title: 'Company & drive management',
    description: 'Register recruiters, publish placement drives and control eligibility rules for every role.',
  },
  {
    icon: FileText,
    title: 'Applications & documents',
    description: 'Track every application stage and keep resumes, certificates and offer letters organised.',
  },
  {
    icon: Mic2,
    title: 'Interview scheduling',
    description: 'Schedule interview rounds, share joining links or venues and record round outcomes.',
  },
  {
    icon: Trophy,
    title: 'Placement results',
    description: 'Publish offers, record packages and keep the institution placement percentage up to date.',
  },
  {
    icon: BarChart3,
    title: 'Reports & announcements',
    description: 'Generate department-wise insights and broadcast placement news to the right students.',
  },
]

const steps = [
  {
    title: 'Create your profile',
    description: 'Students sign in, complete academic details and upload a verified resume.',
    icon: UserRound,
  },
  {
    title: 'Discover opportunities',
    description: 'Browse live drives with transparent CGPA, backlog and department eligibility checks.',
    icon: Briefcase,
  },
  {
    title: 'Apply and interview',
    description: 'Apply in one click, receive interview schedules and follow each round from the portal.',
    icon: CalendarDays,
  },
  {
    title: 'Get placed',
    description: 'Placement results and offer letters are published directly to the student dashboard.',
    icon: Trophy,
  },
]

const snapshot = [
  ['Students placed', '4'],
  ['Active drives', '4'],
  ['Applications', '12'],
  ['Interviews', '5'],
]

const offers = [
  ['Tech Mahindra', 'Software Engineer', '₹6.5 LPA'],
  ['Accenture', 'Technology Analyst', '₹7.2 LPA'],
  ['Infosys', 'Systems Engineer', '₹5.5 LPA'],
]

const portalBullets = {
  admin: ['Student & company records', 'Drive and eligibility setup', 'Interview and result tracking', 'Reports and announcements'],
  student: ['Eligibility-aware opportunities', 'One-click applications', 'Interview schedule & reminders', 'Documents and notifications'],
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="sticky top-0 z-40 border-b border-rule bg-paper/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/" className="flex min-h-11 items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-md bg-oxblood text-white">
              <GraduationCap className="h-5 w-5" />
            </span>
            <span>
              <span className="block font-display text-sm font-semibold leading-tight text-ink">Campus Placement ERP</span>
              <span className="mt-0.5 block font-mono text-[10px] uppercase tracking-[0.1em] text-slate-500">
                Sunrise Institute of Technology
              </span>
            </span>
          </Link>
          <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex" aria-label="Primary">
            <a href="#features" className="transition-colors duration-150 hover:text-ink">Features</a>
            <a href="#process" className="transition-colors duration-150 hover:text-ink">How it works</a>
            <a href="#portals" className="transition-colors duration-150 hover:text-ink">Portals</a>
          </nav>
          <div className="flex items-center gap-2">
            <Link
              href="/login/student"
              className="hidden min-h-11 items-center rounded-md px-3 text-sm font-semibold text-slate-600 transition-colors duration-150 hover:bg-slate-100 hover:text-ink sm:inline-flex"
            >
              Student login
            </Link>
            <Link
              href="/login/admin"
              className="inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-md bg-ink px-4 text-sm font-semibold text-white transition-[transform,background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-slate-800 active:scale-[0.98]"
            >
              <ShieldCheck className="h-4 w-4" /> Admin login
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="border-b border-rule bg-paper">
          <div className="mx-auto grid max-w-6xl items-end gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:py-24">
            <div className="lg:col-span-7">
              <p className="inline-flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-slate-600">
                <span className="h-2 w-2 rounded-[1px] bg-saffron" aria-hidden="true" />
                Placement season 2026–27 is open
              </p>
              <h1 className="mt-6 font-display text-5xl font-semibold leading-[0.98] tracking-tight text-ink sm:text-6xl lg:text-7xl">
                One campus.
                <br />
                Every placement.
              </h1>
              <p className="mt-6 max-w-xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
                A focused Campus Placement ERP that connects students, recruiters and the placement cell.
                Manage drives, applications, interviews and results from one shared record.
              </p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  href="/login/student"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-oxblood px-6 text-sm font-semibold text-white transition-[transform,background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-oxblood/90 active:scale-[0.98]"
                >
                  <GraduationCap className="h-4 w-4" />
                  Student portal
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/login/admin"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md border border-ink/25 bg-surface px-6 text-sm font-semibold text-ink transition-[transform,background-color,border-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:border-ink/50 hover:bg-white active:scale-[0.98]"
                >
                  <ShieldCheck className="h-4 w-4 text-oxblood" />
                  Admin portal
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="w-full rounded-md border border-rule bg-surface">
                <div className="flex items-start justify-between gap-4 border-b border-rule px-5 py-4">
                  <div>
                    <p className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-slate-500">Placement register</p>
                    <p className="mt-1 font-display text-lg font-semibold leading-tight text-ink">2026–27 season</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-[2px] border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.06em] text-emerald-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" aria-hidden="true" />
                    Live
                  </span>
                </div>

                <div className="grid grid-cols-2 divide-x divide-y divide-rule border-b border-rule [&>*:nth-child(-n+2)]:border-t-0 [&>*:nth-child(2n)]:border-r-0">
                  {snapshot.map(([label, value]) => (
                    <div key={label} className="border-t border-rule px-5 py-4">
                      <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-slate-500">{label}</p>
                      <p className="mt-1.5 font-display text-3xl font-semibold leading-none tabular-nums text-ink">{value}</p>
                    </div>
                  ))}
                </div>

                <div>
                  {offers.map(([company, role, ctc]) => (
                    <div key={company} className="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-3">
                      <div>
                        <p className="text-sm font-semibold text-ink">{company}</p>
                        <p className="mt-0.5 text-xs text-slate-500">{role}</p>
                      </div>
                      <span className="shrink-0 font-mono text-xs font-medium tabular-nums text-oxblood">{ctc}</span>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between gap-3 px-5 py-3.5">
                  <p className="flex items-center gap-2 text-xs text-slate-600">
                    <Bell className="h-3.5 w-3.5 shrink-0 text-saffron" />
                    Interview reminder sent
                  </p>
                  <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-slate-500">Today</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Ledger strip */}
        <section aria-label="Placement numbers" className="bg-ink text-white">
          <div className="mx-auto grid max-w-6xl grid-cols-2 divide-x divide-y divide-white/10 px-4 sm:px-6 md:grid-cols-4 md:divide-y-0">
            {[
              ['10', 'Student profiles'],
              ['6', 'Partner companies'],
              ['6', 'Placement drives'],
              ['4', 'Offers rolled out'],
            ].map(([value, label]) => (
              <div key={label} className="px-4 py-6 first:pl-0 sm:px-6">
                <p className="font-display text-4xl font-semibold leading-none tabular-nums text-white">{value}</p>
                <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.1em] text-on-dark-muted">{label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Features */}
        <section id="features" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:py-28">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-4">
              <h2 className="max-w-md font-display text-3xl font-semibold leading-[1.08] tracking-tight text-ink sm:text-4xl">
                Everything the placement cell needs, without the clutter
              </h2>
              <p className="mt-5 max-w-prose text-base leading-7 text-slate-600">
                Built around the real placement workflow: publish drives, screen applicants, run interview rounds
                and publish results — all inside one shared record.
              </p>
            </div>
            <div className="lg:col-span-8">
              <ul className="border-t border-rule">
                {features.map((feature) => {
                  const Icon = feature.icon
                  return (
                    <li
                      key={feature.title}
                      className="group grid gap-2 border-b border-rule py-6 sm:grid-cols-[2rem_14rem_1fr] sm:items-baseline sm:gap-4"
                    >
                      <Icon className="hidden h-5 w-5 shrink-0 text-oxblood sm:block" aria-hidden="true" />
                      <h3 className="text-base font-semibold text-ink">{feature.title}</h3>
                      <p className="max-w-prose text-sm leading-6 text-slate-600">{feature.description}</p>
                    </li>
                  )
                })}
              </ul>
            </div>
          </div>
        </section>

        {/* Process */}
        <section id="process" className="bg-ink text-white">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:py-28">
            <div className="max-w-2xl">
              <h2 className="font-display text-3xl font-semibold leading-[1.08] tracking-tight text-white sm:text-4xl">
                From profile to offer letter in four steps
              </h2>
              <p className="mt-4 max-w-prose text-base leading-7 text-slate-300">
                Every stage is visible to the student and the placement cell at the same time.
              </p>
            </div>
            <ol className="mt-12 grid gap-x-8 gap-y-10 border-t border-white/15 pt-8 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map((step, index) => {
                const Icon = step.icon
                return (
                  <li key={step.title}>
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-display text-4xl font-semibold leading-none text-oxblood-300" aria-hidden="true">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <Icon className="h-5 w-5 text-on-dark-muted" aria-hidden="true" />
                    </div>
                    <h3 className="mt-5 font-display text-xl font-semibold leading-tight text-white">{step.title}</h3>
                    <p className="mt-2 max-w-prose text-sm leading-6 text-slate-300">{step.description}</p>
                  </li>
                )
              })}
            </ol>
          </div>
        </section>

        {/* Portals */}
        <section id="portals" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:py-28">
          <h2 className="max-w-xl font-display text-3xl font-semibold leading-[1.08] tracking-tight text-ink sm:text-4xl">
            Two portals, one placement record
          </h2>
          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            <div className="flex flex-col rounded-md bg-oxblood p-8 text-white sm:p-10">
              <div className="flex items-center justify-between gap-4 border-b border-white/20 pb-5">
                <span className="inline-flex items-center gap-2 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-white/80">
                  <ShieldCheck className="h-4 w-4" /> Administrator portal
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-white/60">Sunrise Institute</span>
              </div>
              <h3 className="mt-7 max-w-sm font-display text-3xl font-semibold leading-[1.06] tracking-tight">
                Run the season from one desk.
              </h3>
              <p className="mt-4 max-w-md text-sm leading-6 text-white/80">
                Manage students, companies, drives, applications, interviews, offers, documents and
                announcements from a single operations dashboard.
              </p>
              <ul className="mt-8 flex-1 border-t border-white/20">
                {portalBullets.admin.map((item) => (
                  <li key={item} className="flex items-center gap-3 border-b border-white/20 py-3 text-sm text-white/90">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-[1px] bg-white/70" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
              <Link
                href="/login/admin"
                className="mt-8 inline-flex min-h-12 items-center justify-between gap-4 rounded-md bg-white px-5 text-sm font-semibold text-oxblood transition-[transform,background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-paper active:scale-[0.98]"
              >
                Open admin login
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="flex flex-col rounded-md bg-pine p-8 text-white sm:p-10">
              <div className="flex items-center justify-between gap-4 border-b border-white/20 pb-5">
                <span className="inline-flex items-center gap-2 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-white/80">
                  <GraduationCap className="h-4 w-4" /> Student portal
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-white/60">Sunrise Institute</span>
              </div>
              <h3 className="mt-7 max-w-sm font-display text-3xl font-semibold leading-[1.06] tracking-tight">
                Your next opportunity starts here.
              </h3>
              <p className="mt-4 max-w-md text-sm leading-6 text-white/80">
                A personal placement workspace to discover eligible drives, apply, track interviews and
                collect offer letters.
              </p>
              <ul className="mt-8 flex-1 border-t border-white/20">
                {portalBullets.student.map((item) => (
                  <li key={item} className="flex items-center gap-3 border-b border-white/20 py-3 text-sm text-white/90">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-[1px] bg-white/70" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
              <Link
                href="/login/student"
                className="mt-8 inline-flex min-h-12 items-center justify-between gap-4 rounded-md bg-white px-5 text-sm font-semibold text-pine transition-[transform,background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-paper active:scale-[0.98]"
              >
                Open student login
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="border-t border-rule bg-surface">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 py-14 sm:px-6 lg:flex-row lg:items-center">
            <div>
              <h2 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                Ready to explore the demo?
              </h2>
              <p className="mt-2 max-w-prose text-sm leading-6 text-slate-600">
                Use the seeded demo accounts on the login pages to explore both portals immediately.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                href="/login/admin"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-ink px-5 text-sm font-semibold text-white transition-[transform,background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-slate-800 active:scale-[0.98]"
              >
                <LayoutDashboard className="h-4 w-4" /> Admin demo
              </Link>
              <Link
                href="/login/student"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md border border-ink/25 bg-surface px-5 text-sm font-semibold text-ink transition-[transform,background-color,border-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:border-ink/50 hover:bg-white active:scale-[0.98]"
              >
                <GraduationCap className="h-4 w-4" /> Student demo
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-ink text-on-dark">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-md bg-oxblood text-white">
                <GraduationCap className="h-5 w-5" />
              </span>
              <div>
                <p className="font-display text-sm font-semibold text-white">Campus Placement ERP</p>
                <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-on-dark-muted">Sunrise Institute of Technology</p>
              </div>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-6">
              A functional demonstration of a modern campus placement management system. Built with
              Next.js, TypeScript, Tailwind CSS and Zod-validated JSON data.
            </p>
          </div>
          <div>
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-on-dark-muted">Portals</p>
            <ul className="mt-4 space-y-1 text-sm">
              <li><Link href="/login/admin" className="inline-flex min-h-9 items-center transition-colors duration-150 hover:text-white">Admin login</Link></li>
              <li><Link href="/login/student" className="inline-flex min-h-9 items-center transition-colors duration-150 hover:text-white">Student login</Link></li>
              <li><Link href="/admin" className="inline-flex min-h-9 items-center transition-colors duration-150 hover:text-white">Admin dashboard</Link></li>
              <li><Link href="/student" className="inline-flex min-h-9 items-center transition-colors duration-150 hover:text-white">Student dashboard</Link></li>
            </ul>
          </div>
          <div>
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-on-dark-muted">Placement cell</p>
            <ul className="mt-4 space-y-2 text-sm">
              <li className="flex items-center gap-2"><Mail className="h-4 w-4 shrink-0 text-on-dark-muted" /> placements@campusplacement.edu</li>
              <li className="flex items-center gap-2"><MapPin className="h-4 w-4 shrink-0 text-on-dark-muted" /> Placement Block, Main Campus</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-2 px-4 py-5 font-mono text-[10px] uppercase tracking-[0.08em] sm:flex-row sm:items-center sm:px-6">
            <p>© {new Date().getFullYear()} Campus Placement ERP. Demo application.</p>
            <p>Built for demonstration purposes.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
