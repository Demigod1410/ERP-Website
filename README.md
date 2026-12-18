# Campus Placement ERP

A functional demonstration of a Campus Placement ERP built with Next.js 14 (App Router), React, TypeScript, Tailwind CSS and Zod.

The application has three experiences:

1. A public landing page.
2. An administrator portal.
3. A student portal.

Module switching happens inside each portal shell, so there is no separate URL for every module.

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Public landing page |
| `/login/admin` | Administrator login |
| `/login/student` | Student login |
| `/admin` | Admin dashboard and all admin modules |
| `/student` | Student dashboard and all student modules |

`/admin/dashboard` and `/student/dashboard` redirect to the main portal routes for compatibility.

## Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@campusplacement.edu` | `admin123` |
| Student | `john.carter@campusplacement.edu` | `student123` |

All seeded students use the password `student123`. The login pages include a “Fill” button for quick demo access.

## Getting started

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

Other scripts:

```bash
npm run build     # production build
npm start         # start the production server
npm run seed      # regenerate data/*.json from scripts/seed.mjs
```

## Admin modules

- Dashboard
- Student Management
- Company Management
- Placement Drives
- Applications
- Interview Management
- Placement Results
- Document Management
- Announcements
- Reports
- Settings

Each module is a component rendered inside the persistent admin sidebar layout. Creation and editing use dialogs, details use modals, and tables are searchable and filterable.

## Student modules

- Dashboard
- My Profile
- Placement Opportunities
- My Applications
- Interview Schedule
- My Documents
- Notifications

The student portal has its own emerald visual identity and sidebar.

## Authentication and route protection

- Authentication is role-based (`admin` / `student`).
- Login validates the email, password hash and expected role against `data/users.json`.
- `ProtectedRoute` redirects unauthenticated users to the correct login page.
- A signed-in student who opens `/admin` is redirected to `/student`, and vice versa.
- Logout is available from both portal sidebars.
- The landing page and login pages remain public.

## Data models

TypeScript interfaces live in `types/index.ts`:

`User`, `Student`, `Company`, `PlacementDrive`, `Application`, `Interview`, `Placement`, `Document`, `Notification`, `Announcement`, and `AppSettings`.

Design choices:

- Job information is embedded in `PlacementDrive`; there is no separate `Job` model.
- Departments are plain strings on student and drive records.
- Admins are represented by `User` with `role: "admin"`.
- Related records are linked by IDs.
- Zod schemas in `lib/schemas.ts` validate seed data and all forms.
- Seed data is stored in separate JSON files under `data/`.

## Demo persistence

`lib/store.tsx` is a client-side store that:

1. Imports and validates the JSON seed files.
2. Loads any previously saved state from `localStorage`.
3. Persists all mutations back to `localStorage`.
4. Keeps the signed-in session in `localStorage`.

This keeps the demo easy to run without a database or API server. The Settings module can reset the data back to the JSON seed.

> This is a demonstration application. Passwords use a deterministic demo hash and document uploads record metadata only. Replace the storage layer and password hashing before using it in a real institution.

## Project structure

```
app/                     Route entry points and global styles
components/admin/        Admin module screens
components/student/      Student module screens
components/auth/         Login form and protected-route guard
components/layout/       Shared portal shell with sidebar
components/ui/           Reusable UI primitives
lib/                     Store, schemas, constants and helpers
types/                   TypeScript data models
data/                    JSON seed data
scripts/seed.mjs         Seed data generator
```
