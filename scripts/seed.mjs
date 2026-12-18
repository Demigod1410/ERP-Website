/**
 * Generates the JSON demo data used by the client-side store.
 * Run with: node scripts/seed.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dataDir = path.join(root, 'data')
fs.mkdirSync(dataDir, { recursive: true })

function hashPassword(password) {
  let h1 = 0xdeadbeef
  let h2 = 0x41c6ce57
  for (let i = 0; i < password.length; i++) {
    const ch = password.charCodeAt(i)
    h1 = Math.imul(h1 ^ ch, 2654435761)
    h2 = Math.imul(h2 ^ ch, 1597334677)
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909)
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909)
  return `demo$${(h2 >>> 0).toString(16).padStart(8, '0')}${(h1 >>> 0).toString(16).padStart(8, '0')}`
}

const now = Date.now()
const iso = (offsetDays = 0) => new Date(now + offsetDays * 86400000).toISOString()
const created = '2026-01-01T10:00:00.000Z'

const studentSeeds = [
  ['STU-001', 'USR-001', 'John Carter', 'john.carter@campusplacement.edu', '2027-CS-001', 'Computer Science', 2027, 8.8, 0, '+91 98765 10001', ['JavaScript', 'React', 'Node.js', 'Python'], 'not_placed'],
  ['STU-002', 'USR-002', 'Priya Patel', 'priya.patel@campusplacement.edu', '2027-IT-003', 'Information Technology', 2027, 9.2, 0, '+91 98765 10002', ['Java', 'Spring Boot', 'SQL', 'Angular'], 'not_placed'],
  ['STU-003', 'USR-003', 'Rohit Kumar', 'rohit.kumar@campusplacement.edu', '2027-EC-007', 'Electronics & Communication', 2027, 7.5, 1, '+91 98765 10003', ['Embedded C', 'Python', 'MATLAB'], 'not_placed'],
  ['STU-004', 'USR-004', 'Sneha Singh', 'sneha.singh@campusplacement.edu', '2027-CS-010', 'Computer Science', 2027, 9.0, 0, '+91 98765 10004', ['Full Stack Development', 'React', 'Node.js', 'Docker'], 'not_placed'],
  ['STU-005', 'USR-005', 'Vikram Sharma', 'vikram.sharma@campusplacement.edu', '2027-ME-015', 'Mechanical Engineering', 2027, 8.1, 0, '+91 98765 10005', ['AutoCAD', 'SolidWorks', 'MATLAB', 'Python'], 'not_placed'],
  ['STU-006', 'USR-006', 'Ananya Roy', 'ananya.roy@campusplacement.edu', '2027-CE-020', 'Civil Engineering', 2027, 8.3, 0, '+91 98765 10006', ['AutoCAD', 'Revit', 'Project Management'], 'not_placed'],
  ['STU-007', 'USR-007', 'Karan Mehta', 'karan.mehta@campusplacement.edu', '2027-EE-025', 'Electrical Engineering', 2027, 8.7, 0, '+91 98765 10007', ['C++', 'Python', 'Power Systems'], 'placed'],
  ['STU-008', 'USR-008', 'Neha Joshi', 'neha.joshi@campusplacement.edu', '2027-CS-030', 'Computer Science', 2027, 9.1, 0, '+91 98765 10008', ['React', 'Next.js', 'TypeScript', 'AWS'], 'placed'],
  ['STU-009', 'USR-009', 'Aditya Nair', 'aditya.nair@campusplacement.edu', '2028-IT-041', 'Information Technology', 2028, 7.9, 0, '+91 98765 10009', ['Python', 'Django', 'MySQL'], 'not_placed'],
  ['STU-010', 'USR-010', 'Meera Iyer', 'meera.iyer@campusplacement.edu', '2027-CS-044', 'Computer Science', 2027, 8.4, 0, '+91 98765 10010', ['Data Analysis', 'SQL', 'Tableau', 'Python'], 'placed'],
]

const users = [
  {
    id: 'USR-ADMIN-001',
    name: 'Placement Officer',
    email: 'admin@campusplacement.edu',
    passwordHash: hashPassword('admin123'),
    role: 'admin',
    isActive: true,
    createdAt: created,
  },
  ...studentSeeds.map(([id, userId, fullName, email]) => ({
    id: userId,
    name: fullName,
    email,
    passwordHash: hashPassword('student123'),
    role: 'student',
    isActive: true,
    createdAt: created,
  })),
]

const students = studentSeeds.map((row) => {
  const [id, userId, fullName, email, studentId, department, graduationYear, cgpa, backlogs, phone, skills, placementStatus] = row
  return {
    id,
    userId,
    fullName,
    email,
    studentId,
    department,
    graduationYear,
    cgpa,
    backlogs,
    phone,
    skills,
    resumeId: id === 'STU-001' ? 'DOC-001' : null,
    placementStatus,
    createdAt: created,
    updatedAt: iso(-2),
  }
})

const companies = [
  ['COMP-001', 'Tech Mahindra', 'Information Technology', 'https://www.techmahindra.com', 'Leading IT services and consulting company with a strong campus hiring programme.', 'Rohit Sharma', 'rohit.sharma@techmahindra.com', '+91 98765 43210', 'Mumbai, India'],
  ['COMP-002', 'Infosys', 'Information Technology', 'https://www.infosys.com', 'Global leader in next-generation digital services and consulting.', 'Priya Singh', 'priya.singh@infosys.com', '+91 98765 43211', 'Pune, India'],
  ['COMP-003', 'Wipro', 'Information Technology', 'https://www.wipro.com', 'Information technology, consulting and business process services company.', 'Amit Patel', 'amit.patel@wipro.com', '+91 98765 43212', 'Bengaluru, India'],
  ['COMP-004', 'Tata Consultancy Services', 'IT Services', 'https://www.tcs.com', 'IT services, consulting and business solutions organisation.', 'Sunita Rao', 'sunita.rao@tcs.com', '+91 98765 43213', 'Delhi, India'],
  ['COMP-005', 'Accenture', 'Consulting', 'https://www.accenture.com', 'Professional services company with capabilities in digital, cloud and security.', 'Vikram Singh', 'vikram.singh@accenture.com', '+91 98765 43214', 'Hyderabad, India'],
  ['COMP-006', 'Larsen & Toubro', 'Engineering & Construction', 'https://www.larsentoubro.com', 'Indian multinational conglomerate in engineering, construction and manufacturing.', 'Kavita Desai', 'kavita.desai@lnt.com', '+91 98765 43215', 'Chennai, India'],
].map(([id, name, industry, website, description, hrContact, hrEmail, hrPhone, location]) => ({
  id, name, industry, website, description, hrContact, hrEmail, hrPhone, location, createdAt: created,
}))

const drives = [
  {
    id: 'DRIVE-001', companyId: 'COMP-001', title: 'Tech Mahindra Campus Drive 2027', role: 'Software Engineer',
    description: 'Build and maintain modern web applications with the digital engineering team.',
    location: 'Mumbai', employmentType: 'full-time', ctc: 650000, minCgpa: 7.5, maxBacklogs: 2,
    eligibleDepartments: ['Computer Science', 'Information Technology', 'Electronics & Communication'],
    eligibleGraduationYears: [2027], requiredSkills: ['JavaScript', 'React', 'Node.js'],
    qualifications: 'B.Tech / B.E. in a relevant discipline', applicationOpeningDate: iso(-6), applicationClosingDate: iso(7),
    driveDate: iso(14), status: 'open', createdAt: iso(-10), updatedAt: iso(-1),
  },
  {
    id: 'DRIVE-002', companyId: 'COMP-002', title: 'Infosys Systems Engineer Hiring', role: 'Systems Engineer',
    description: 'Work on enterprise applications, cloud migration and digital transformation projects.',
    location: 'Pune', employmentType: 'full-time', ctc: 550000, minCgpa: 8.0, maxBacklogs: 1,
    eligibleDepartments: ['Computer Science', 'Information Technology', 'Electrical Engineering'],
    eligibleGraduationYears: [2027], requiredSkills: ['Java', 'Spring Boot', 'SQL'],
    qualifications: 'B.Tech / B.E. with 60% aggregate', applicationOpeningDate: iso(-3), applicationClosingDate: iso(10),
    driveDate: iso(21), status: 'open', createdAt: iso(-9), updatedAt: iso(-1),
  },
  {
    id: 'DRIVE-003', companyId: 'COMP-003', title: 'Wipro Elite National Talent Hunt', role: 'Project Engineer',
    description: 'A structured hiring programme for early-career engineers across technology teams.',
    location: 'Bengaluru', employmentType: 'full-time', ctc: 500000, minCgpa: 7.0, maxBacklogs: 2,
    eligibleDepartments: ['Electronics & Communication', 'Mechanical Engineering', 'Electrical Engineering'],
    eligibleGraduationYears: [2027, 2028], requiredSkills: ['C Programming', 'Data Structures'],
    qualifications: 'B.Tech / B.E.', applicationOpeningDate: iso(-2), applicationClosingDate: iso(5),
    driveDate: iso(10), status: 'open', createdAt: iso(-8), updatedAt: iso(-1),
  },
  {
    id: 'DRIVE-004', companyId: 'COMP-005', title: 'Accenture Technology Analyst Drive', role: 'Technology Analyst',
    description: 'Consulting and technology delivery role with exposure to cloud platforms.',
    location: 'Hyderabad', employmentType: 'full-time', ctc: 720000, minCgpa: 8.5, maxBacklogs: 0,
    eligibleDepartments: ['Computer Science', 'Information Technology'],
    eligibleGraduationYears: [2027], requiredSkills: ['Python', 'Cloud', 'SQL'],
    qualifications: 'B.Tech / B.E. with no active backlogs', applicationOpeningDate: iso(-1), applicationClosingDate: iso(12),
    driveDate: iso(24), status: 'open', createdAt: iso(-5), updatedAt: iso(-1),
  },
  {
    id: 'DRIVE-005', companyId: 'COMP-004', title: 'TCS Ninja Recruitment 2027', role: 'Assistant System Engineer',
    description: 'Entry-level software engineering role with TCS digital delivery units.',
    location: 'Delhi', employmentType: 'full-time', ctc: 600000, minCgpa: 7.5, maxBacklogs: 1,
    eligibleDepartments: ['Computer Science', 'Information Technology', 'Electronics & Communication'],
    eligibleGraduationYears: [2027], requiredSkills: ['Programming', 'Problem Solving', 'Communication'],
    qualifications: 'B.Tech / B.E.', applicationOpeningDate: iso(-20), applicationClosingDate: iso(-3),
    driveDate: iso(3), status: 'applications-closed', createdAt: iso(-25), updatedAt: iso(-3),
  },
  {
    id: 'DRIVE-006', companyId: 'COMP-006', title: 'L&T Graduate Engineer Trainee', role: 'Graduate Engineer Trainee',
    description: 'Site engineering and project execution role for civil and mechanical graduates.',
    location: 'Chennai', employmentType: 'full-time', ctc: 480000, minCgpa: 7.0, maxBacklogs: 1,
    eligibleDepartments: ['Civil Engineering', 'Mechanical Engineering'],
    eligibleGraduationYears: [2027], requiredSkills: ['AutoCAD', 'Project Management'],
    qualifications: 'B.Tech / B.E. in Civil or Mechanical', applicationOpeningDate: iso(-30), applicationClosingDate: iso(-10),
    driveDate: iso(-4), status: 'completed', createdAt: iso(-35), updatedAt: iso(-4),
  },
].map((drive) => ({ ...drive, createdAt: drive.createdAt, updatedAt: drive.updatedAt }))

const applications = [
  ['APP-001', 'STU-001', 'DRIVE-001', 'COMP-001', -5, 'under-review', 'Profile meets the eligibility criteria.'],
  ['APP-002', 'STU-002', 'DRIVE-002', 'COMP-002', -2, 'shortlisted', 'Strong academic record; moved to technical round.'],
  ['APP-003', 'STU-003', 'DRIVE-003', 'COMP-003', -1, 'applied', ''],
  ['APP-004', 'STU-004', 'DRIVE-001', 'COMP-001', -4, 'technical-interview', 'Cleared aptitude round.'],
  ['APP-005', 'STU-005', 'DRIVE-003', 'COMP-003', -1, 'applied', ''],
  ['APP-006', 'STU-006', 'DRIVE-006', 'COMP-006', -14, 'selected', 'Selected after final round.'],
  ['APP-007', 'STU-007', 'DRIVE-006', 'COMP-006', -13, 'selected', 'Offer rolled out.'],
  ['APP-008', 'STU-008', 'DRIVE-001', 'COMP-001', -3, 'selected', 'Offer rolled out.'],
  ['APP-009', 'STU-009', 'DRIVE-002', 'COMP-002', -2, 'under-review', ''],
  ['APP-010', 'STU-010', 'DRIVE-005', 'COMP-004', -8, 'selected', 'Selected in TCS Ninja.'],
  ['APP-011', 'STU-002', 'DRIVE-001', 'COMP-001', -2, 'shortlisted', 'Shortlisted for the technical round.'],
  ['APP-012', 'STU-004', 'DRIVE-004', 'COMP-005', -1, 'applied', ''],
].map(([id, studentId, driveId, companyId, offset, status, adminRemarks]) => ({
  id, studentId, driveId, companyId, appliedDate: iso(offset), resumeId: studentId === 'STU-001' ? 'DOC-001' : null,
  status, adminRemarks, lastUpdated: iso(-0.5),
}))

const interviews = [
  ['INT-001', 'STU-001', 'COMP-001', 'DRIVE-001', 'technical', iso(2), '10:00 AM', 'online', 'https://meet.example.com/techmahindra-john', 'Prepare data structures, React fundamentals and your project walkthrough.', 'pending'],
  ['INT-002', 'STU-002', 'COMP-002', 'DRIVE-002', 'technical', iso(3), '11:30 AM', 'offline', 'Seminar Hall 2, Placement Block', 'Carry two copies of your resume and college ID.', 'pending'],
  ['INT-003', 'STU-004', 'COMP-001', 'DRIVE-001', 'technical', iso(1), '02:00 PM', 'online', 'https://meet.example.com/techmahindra-sneha', 'Be ready 10 minutes early and test your microphone.', 'pending'],
  ['INT-004', 'STU-006', 'COMP-006', 'DRIVE-006', 'hr', iso(-5), '09:30 AM', 'offline', 'L&T Office, Chennai', 'Formal attire required.', 'pass'],
  ['INT-005', 'STU-008', 'COMP-001', 'DRIVE-001', 'final', iso(-2), '04:00 PM', 'online', 'https://meet.example.com/techmahindra-neha', 'Final discussion with the hiring manager.', 'pass'],
].map(([id, studentId, companyId, driveId, round, date, time, mode, location, instructions, outcome]) => ({
  id, studentId, companyId, driveId, round, date, time, mode, location, meetingLink: mode === 'online' ? location : '',
  instructions, outcome, createdAt: iso(-6), updatedAt: iso(-1),
}))

const placements = [
  ['PLAC-001', 'STU-006', 'COMP-006', 'DRIVE-006', 480000, 'Graduate Engineer Trainee', -4, 'selected', 'offer-letters/lnt-ananya.pdf'],
  ['PLAC-002', 'STU-007', 'COMP-006', 'DRIVE-006', 480000, 'Graduate Engineer Trainee', -4, 'selected', 'offer-letters/lnt-karan.pdf'],
  ['PLAC-003', 'STU-008', 'COMP-001', 'DRIVE-001', 650000, 'Software Engineer', -2, 'selected', 'offer-letters/techmahindra-neha.pdf'],
  ['PLAC-004', 'STU-010', 'COMP-004', 'DRIVE-005', 600000, 'Assistant System Engineer', -7, 'selected', 'offer-letters/tcs-meera.pdf'],
].map(([id, studentId, companyId, driveId, ctc, jobTitle, offset, status, offerLetter]) => ({
  id, studentId, companyId, driveId, ctc, jobTitle, selectionDate: iso(offset), offerLetter, status,
  createdAt: iso(offset), updatedAt: iso(offset),
}))

const documents = [
  ['DOC-001', 'John Carter Resume', 'resume', 248000, 'STU-001', 'storage/resumes/john-carter.pdf'],
  ['DOC-002', 'Priya Patel Resume', 'resume', 196000, 'STU-002', 'storage/resumes/priya-patel.pdf'],
  ['DOC-003', 'Sneha Singh Resume', 'resume', 312000, 'STU-004', 'storage/resumes/sneha-singh.pdf'],
  ['DOC-004', 'Semester Marksheet', 'academic', 540000, 'STU-001', 'storage/academic-documents/john-carter-marksheet.pdf'],
  ['DOC-005', 'Cloud Fundamentals Certificate', 'certificate', 420000, 'STU-008', 'storage/certificates/neha-cloud.pdf'],
  ['DOC-006', 'L&T Offer Letter', 'offer-letter', 180000, 'STU-007', 'storage/offer-letters/lnt-karan.pdf'],
  ['DOC-007', 'Aadhaar Verification', 'other', 240000, 'STU-006', 'storage/placement-documents/ananya-id.pdf'],
  ['DOC-008', 'Tech Mahindra Offer Letter', 'offer-letter', 190000, 'STU-008', 'storage/offer-letters/techmahindra-neha.pdf'],
].map(([id, name, type, size, ownerId, url], index) => ({
  id, name, type, size, ownerId, uploadDate: iso(-10 + index), url,
}))

const notifications = [
  ['NOTIF-001', 'USR-001', 'application-update', 'Application under review', 'Your application for Tech Mahindra is being reviewed by the placement team.', 'APP-001', false, -1],
  ['NOTIF-002', 'USR-001', 'interview-schedule', 'Technical interview scheduled', 'Your Tech Mahindra technical interview is scheduled in two days at 10:00 AM.', 'INT-001', false, -0.5],
  ['NOTIF-003', 'USR-002', 'application-update', 'You have been shortlisted', 'Infosys has shortlisted your application for the Systems Engineer role.', 'APP-002', true, -2],
  ['NOTIF-004', 'USR-004', 'interview-schedule', 'Interview reminder', 'Your technical interview with Tech Mahindra is tomorrow at 2:00 PM.', 'INT-003', false, -0.2],
  ['NOTIF-005', 'USR-006', 'placement-result', 'Congratulations on your placement', 'You have been placed at Larsen & Toubro. Your offer letter is available in documents.', 'PLAC-001', false, -3],
  ['NOTIF-006', 'USR-ADMIN-001', 'announcement', 'Weekly placement summary', '4 students placed this month. 12 applications are awaiting review.', null, false, -1],
].map(([id, userId, type, title, message, relatedId, read, offset]) => ({
  id, userId, type, title, message, relatedId, read, createdAt: iso(offset),
}))

const announcements = [
  {
    id: 'ANN-001', title: 'Tech Mahindra drive now open', message: 'Applications are open for the Tech Mahindra Software Engineer role. Eligible students from CSE, IT and ECE can apply before the deadline.',
    type: 'drive-announcement', audience: 'all', department: null, studentId: null, createdAt: iso(-5), createdBy: 'USR-ADMIN-001',
  },
  {
    id: 'ANN-002', title: 'Resume verification deadline', message: 'Upload your latest resume and get it verified by the placement cell before applying to upcoming drives.',
    type: 'general', audience: 'all', department: null, studentId: null, createdAt: iso(-3), createdBy: 'USR-ADMIN-001',
  },
  {
    id: 'ANN-003', title: 'Infosys application deadline approaching', message: 'The Infosys Systems Engineer application window closes in 10 days. Complete your profile and apply early.',
    type: 'deadline-reminder', audience: 'all', department: null, studentId: null, createdAt: iso(-1), createdBy: 'USR-ADMIN-001',
  },
  {
    id: 'ANN-004', title: 'Pre-placement talk for CSE students', message: 'A pre-placement talk for Computer Science students will be held on Friday at 11:00 AM in the auditorium.',
    type: 'general', audience: 'department', department: 'Computer Science', studentId: null, createdAt: iso(-2), createdBy: 'USR-ADMIN-001',
  },
]

const settings = {
  institutionName: 'Sunrise Institute of Technology',
  placementEmail: 'placements@campusplacement.edu',
  academicYear: '2026–27',
  allowMultipleOffers: false,
  minimumCgpa: 6.0,
}

const files = { users, students, companies, drives, applications, interviews, placements, documents, notifications, announcements, settings }
for (const [name, value] of Object.entries(files)) {
  fs.writeFileSync(path.join(dataDir, `${name}.json`), JSON.stringify(value, null, 2) + '\n')
}

console.log('Demo data written to data/:')
for (const [name, value] of Object.entries(files)) {
  console.log(`- ${name}.json (${Array.isArray(value) ? value.length : 1} record${Array.isArray(value) && value.length === 1 ? '' : 's'})`)
}
console.log('\nAdmin:   admin@campusplacement.edu / admin123')
console.log('Student: john.carter@campusplacement.edu / student123')
