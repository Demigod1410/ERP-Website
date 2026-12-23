export interface TourStep {
  id: string
  title: string
  description: string
  /** CSS selectors tried in order; the first visible element is highlighted. */
  targets: string[]
  placement?: 'auto' | 'top' | 'bottom' | 'left' | 'right'
}

export const studentTourSteps: TourStep[] = [
  {
    id: 'student-welcome',
    title: 'Welcome to your placement workspace',
    description:
      'This is your home base for the placement season. The profile completion bar at the top shows what is still missing — a complete profile unlocks more drives.',
    targets: ['[data-tour="student-hero"]'],
    placement: 'bottom',
  },
  {
    id: 'student-stats',
    title: 'Your season at a glance',
    description:
      'Four live counters track the drives you are eligible for, applications you have submitted, shortlists and upcoming interviews.',
    targets: ['[data-tour="student-stats"]'],
    placement: 'bottom',
  },
  {
    id: 'student-recommended',
    title: 'Opportunities picked for you',
    description:
      'Recommended drives match your CGPA, backlogs, department and graduation year. Open one to see why you qualify and apply in a click.',
    targets: ['[data-tour="student-recommended"]'],
    placement: 'auto',
  },
  {
    id: 'student-profile',
    title: 'Keep your profile sharp',
    description:
      'Your CGPA, backlogs, skills and resume decide eligibility. Update them in My Profile — or upload a resume in My Documents to auto-fill key details.',
    targets: ['[data-tour="nav-profile"]'],
    placement: 'right',
  },
  {
    id: 'student-opportunities',
    title: 'Find and apply to drives',
    description:
      'Placement Opportunities lists every drive with eligibility checkmarks and clear reasons when you do not qualify. Filter by eligible, open or applied.',
    targets: ['[data-tour="nav-opportunities"]'],
    placement: 'right',
  },
  {
    id: 'student-applications',
    title: 'Follow every application',
    description:
      'My Applications tracks each stage from applied to selected. Interview Schedule, My Documents and Notifications sit below it — the bell shows unread updates.',
    targets: ['[data-tour="nav-applications"]'],
    placement: 'right',
  },
  {
    id: 'student-header',
    title: 'Stay in the loop',
    description:
      'The bell alerts you to application updates, interview schedules and announcements. You can replay this tour anytime with the compass button.',
    targets: ['[data-tour="header-actions"]'],
    placement: 'bottom',
  },
]

export const adminTourSteps: TourStep[] = [
  {
    id: 'admin-welcome',
    title: 'Your placement command centre',
    description:
      'This dashboard summarises the season in real time: live drives, applications awaiting action and upcoming interviews. Jump straight into the most common tasks from here.',
    targets: ['[data-tour="admin-hero"]'],
    placement: 'bottom',
  },
  {
    id: 'admin-stats',
    title: 'Six live placement metrics',
    description:
      'Track registered students, partner companies, open drives, applications, placed students and the overall placement rate without running a report.',
    targets: ['[data-tour="admin-stats"]'],
    placement: 'bottom',
  },
  {
    id: 'admin-recent',
    title: 'See what needs attention',
    description:
      'Recent applications shows the latest student activity, while the pipeline panel breaks down every stage so you know where to intervene.',
    targets: ['[data-tour="admin-recent"]'],
    placement: 'auto',
  },
  {
    id: 'admin-students',
    title: 'Start with people and partners',
    description:
      'Student Management creates student logins automatically and tracks academic eligibility. Next door, Company Management stores recruiter contacts for every drive.',
    targets: ['[data-tour="nav-students"]'],
    placement: 'right',
  },
  {
    id: 'admin-drives',
    title: 'Publish drives, triage applications',
    description:
      'Placement Drives holds job details, eligibility rules and deadlines. Review incoming applications under Applications — the badge counts those still waiting for a decision.',
    targets: ['[data-tour="nav-drives"]'],
    placement: 'right',
  },
  {
    id: 'admin-interviews',
    title: 'Move students to offers',
    description:
      'Interview Management schedules rounds and notifies students automatically. Placement Results records offers, updates placement status and sends the good news.',
    targets: ['[data-tour="nav-interviews"]'],
    placement: 'right',
  },
  {
    id: 'admin-announcements',
    title: 'Communicate and report',
    description:
      'Publish targeted Announcements, manage Document records, export insights from Reports, and adjust institution preferences in Settings.',
    targets: ['[data-tour="nav-announcements"]'],
    placement: 'right',
  },
  {
    id: 'admin-header',
    title: 'Alerts and refresh',
    description:
      'The bell flags new applications and activity. Need a refresher? Use the compass button to replay this tour whenever you like.',
    targets: ['[data-tour="header-actions"]'],
    placement: 'bottom',
  },
]

export function tourStorageKey(portal: 'admin' | 'student', userId: string) {
  return `cpe-onboarding-v1:${portal}:${userId}`
}
