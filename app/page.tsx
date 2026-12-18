import Link from 'next/link'
import {
  ArrowRight,
  BarChart3,
  Bell,
  Briefcase,
  Building2,
  CalendarDays,
  CheckCircle2,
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
import GradientASCII from '@/components/GradientASCII'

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

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <GraduationCap className="h-5 w-5" />
            </span>
            <span>
              <span className="block text-sm font-bold text-slate-900">Campus Placement ERP</span>
              <span className="block text-[11px] font-medium text-slate-500">Sunrise Institute of Technology</span>
            </span>
          </Link>
          <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex">
            <a href="#features" className="transition hover:text-indigo-600">Features</a>
            <a href="#process" className="transition hover:text-indigo-600">How it works</a>
            <a href="#portals" className="transition hover:text-indigo-600">Portals</a>
          </nav>
          <div className="flex items-center gap-2">
            <Link
              href="/login/student"
              className="hidden rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 sm:inline-flex"
            >
              Student login
            </Link>
            <Link
              href="/login/admin"
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700"
            >
              <ShieldCheck className="h-4 w-4" /> Admin login
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="relative flex min-h-[calc(100vh-4rem)] items-center overflow-hidden border-b border-white/10 bg-slate-950">
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            <GradientASCII
              colors={['#0f172a', '#1e3a8a', '#4f46e5', '#38bdf8']}
              shape="rise"
              cellSize={16}
              density={0.82}
              glyphOpacity={0.9}
              glow={0.35}
              flicker={0.18}
              softness={0.55}
              flow={0.45}
              speed={0.85}
              gradientOpacity={0.82}
              grain={0.04}
              mouseInteraction
              clickEffect="wave"
              dpr={undefined}
              style={undefined}
            />
          </div>
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/55 to-slate-950/35"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-slate-950/80 to-transparent"
            aria-hidden="true"
          />

          <div className="relative mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
            <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
              <div className="text-left lg:col-span-7">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-slate-900/75 px-3.5 py-1.5 text-xs font-medium text-slate-200 backdrop-blur-md">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  Placement season 2026–27 is open
                </span>

                <h1 className="mt-6 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl lg:leading-[1.06]">
                  One campus.
                  <br />
                  Every placement.
                </h1>

                <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                  A focused Campus Placement ERP that connects students, recruiters and the placement cell.
                  Manage drives, applications, interviews and results from one clean dashboard.
                </p>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <Link
                    href="/login/student"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-slate-950 shadow-sm transition hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
                  >
                    <GraduationCap className="h-4 w-4" />
                    Student portal
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/login/admin"
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-slate-900/75 px-6 py-3 text-sm font-semibold text-white backdrop-blur-md transition hover:border-white/30 hover:bg-slate-800/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
                  >
                    <ShieldCheck className="h-4 w-4 text-indigo-300" />
                    Admin portal
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="mx-auto w-full max-w-md rounded-2xl border border-white/15 bg-slate-900/75 p-5 shadow-2xl shadow-indigo-950/50 ring-1 ring-inset ring-white/10 backdrop-blur-md">
                  <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
                    <div>
                      <p className="text-xs font-medium text-slate-400">Placement snapshot</p>
                      <p className="mt-1 text-lg font-semibold text-white">2026–27 season</p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-500/15 px-2.5 py-1 text-xs font-medium text-emerald-300">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      Live
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3">
                    {[
                      ['Students placed', '4'],
                      ['Active drives', '4'],
                      ['Applications', '12'],
                      ['Interviews', '5'],
                    ].map(([label, value]) => (
                      <div
                        key={label}
                        className="rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-3"
                      >
                        <p className="text-xs text-slate-400">{label}</p>
                        <p className="mt-1 text-2xl font-bold tabular-nums text-white">{value}</p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 space-y-2.5">
                    {[
                      ['Tech Mahindra', 'Software Engineer', '₹6.5 LPA'],
                      ['Accenture', 'Technology Analyst', '₹7.2 LPA'],
                      ['Infosys', 'Systems Engineer', '₹5.5 LPA'],
                    ].map(([company, role, ctc]) => (
                      <div
                        key={company}
                        className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5"
                      >
                        <div>
                          <p className="text-sm font-medium text-white">{company}</p>
                          <p className="text-xs text-slate-400">{role}</p>
                        </div>
                        <span className="rounded-md bg-indigo-500/15 px-2 py-1 text-xs font-semibold tabular-nums text-sky-300">
                          {ctc}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 flex items-center justify-between rounded-xl border border-amber-400/20 bg-amber-500/10 px-3.5 py-2.5">
                    <p className="flex items-center gap-2 text-xs font-medium text-amber-200">
                      <Bell className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                      Interview reminder sent
                    </p>
                    <span className="text-[11px] text-amber-300/80">Updated today</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Stats strip */}
        <section className="border-b border-slate-200 bg-white">
          <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-8 sm:px-6 md:grid-cols-4">
            {[
              ['10', 'Student profiles'],
              ['6', 'Partner companies'],
              ['6', 'Placement drives'],
              ['4', 'Offers rolled out'],
            ].map(([value, label]) => (
              <div key={label} className="text-center">
                <p className="text-2xl font-bold text-slate-900">{value}</p>
                <p className="mt-1 text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Features */}
        <section id="features" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">Platform features</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Everything the placement cell needs, without the clutter
            </h2>
            <p className="mt-4 text-base leading-7 text-slate-600">
              Built around the real placement workflow: publish drives, screen applicants, run interview rounds
              and publish results — all inside one shared dashboard.
            </p>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon
              return (
                <div key={feature.title} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-base font-semibold text-slate-900">{feature.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{feature.description}</p>
                </div>
              )
            })}
          </div>
        </section>

        {/* Process */}
        <section id="process" className="border-y border-slate-200 bg-slate-50">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold uppercase tracking-wide text-emerald-600">How it works</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                From profile to offer letter in four steps
              </h2>
            </div>
            <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
              {steps.map((step, index) => {
                const Icon = step.icon
                return (
                  <div key={step.title} className="relative rounded-xl border border-slate-200 bg-white p-6">
                    <span className="absolute right-4 top-4 text-3xl font-bold text-slate-100">{index + 1}</span>
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-900 text-white">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="mt-4 text-base font-semibold text-slate-900">{step.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-600">{step.description}</p>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        {/* Portals */}
        <section id="portals" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="relative overflow-hidden rounded-2xl bg-indigo-600 p-8 text-white shadow-xl">
              <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10" />
              <div className="absolute -bottom-12 -left-8 h-40 w-40 rounded-full bg-white/5" />
              <div className="relative">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
                  <ShieldCheck className="h-5 w-5" />
                </span>
                <h2 className="mt-5 text-2xl font-bold">Administrator portal</h2>
                <p className="mt-2 max-w-md text-sm leading-6 text-indigo-100">
                  Manage students, companies, drives, applications, interviews, offers, documents and
                  announcements from a single operations dashboard.
                </p>
                <ul className="mt-5 space-y-2 text-sm text-indigo-50">
                  {['Student & company records', 'Drive and eligibility setup', 'Interview and result tracking', 'Reports and announcements'].map((item) => (
                    <li key={item} className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-300" /> {item}</li>
                  ))}
                </ul>
                <Link
                  href="/login/admin"
                  className="mt-7 inline-flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-50"
                >
                  Open admin login <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="relative overflow-hidden rounded-2xl bg-slate-950 p-8 text-white shadow-xl">
              <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-emerald-500/10" />
              <div className="absolute -bottom-12 -left-8 h-40 w-40 rounded-full bg-white/5" />
              <div className="relative">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300">
                  <GraduationCap className="h-5 w-5" />
                </span>
                <h2 className="mt-5 text-2xl font-bold">Student portal</h2>
                <p className="mt-2 max-w-md text-sm leading-6 text-slate-300">
                  A personal placement workspace to discover eligible drives, apply, track interviews and
                  collect offer letters.
                </p>
                <ul className="mt-5 space-y-2 text-sm text-slate-300">
                  {['Eligibility-aware opportunities', 'One-click applications', 'Interview schedule & reminders', 'Documents and notifications'].map((item) => (
                    <li key={item} className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-400" /> {item}</li>
                  ))}
                </ul>
                <Link
                  href="/login/student"
                  className="mt-7 inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
                >
                  Open student login <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="border-t border-slate-200 bg-slate-50">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-4 py-14 text-center sm:px-6 lg:flex-row lg:text-left">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">Ready to explore the demo?</h2>
              <p className="mt-2 text-sm text-slate-600">
                Use the seeded demo accounts on the login pages to explore both portals immediately.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link href="/login/admin" className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700">
                <LayoutDashboard className="h-4 w-4" /> Admin demo
              </Link>
              <Link href="/login/student" className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100">
                <GraduationCap className="h-4 w-4" /> Student demo
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-slate-950 text-slate-400">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
                <GraduationCap className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-semibold text-white">Campus Placement ERP</p>
                <p className="text-xs text-slate-500">Sunrise Institute of Technology</p>
              </div>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-6">
              A functional demonstration of a modern campus placement management system. Built with
              Next.js, TypeScript, Tailwind CSS and Zod-validated JSON data.
            </p>
          </div>
          <div>
            <p className="text-sm font-semibold text-white">Portals</p>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link href="/login/admin" className="transition hover:text-white">Admin login</Link></li>
              <li><Link href="/login/student" className="transition hover:text-white">Student login</Link></li>
              <li><Link href="/admin" className="transition hover:text-white">Admin dashboard</Link></li>
              <li><Link href="/student" className="transition hover:text-white">Student dashboard</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-sm font-semibold text-white">Placement cell</p>
            <ul className="mt-3 space-y-2 text-sm">
              <li className="flex items-center gap-2"><Mail className="h-4 w-4 text-slate-500" /> placements@campusplacement.edu</li>
              <li className="flex items-center gap-2"><MapPin className="h-4 w-4 text-slate-500" /> Placement Block, Main Campus</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs sm:flex-row sm:px-6">
            <p>© {new Date().getFullYear()} Campus Placement ERP. Demo application.</p>
            <p>Built for demonstration purposes.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
