# Apricot Rehab Platform (MVP)

Apricot is a role-based rehab-care platform built with Next.js fullstack (frontend + backend in one app).

It supports:
- Nurse/Admin workflows for logging vitals and care activities.
- Admin milestone management.
- Patient/Relative portal access to their own data only.
- Real-time timeline refresh via Server-Sent Events.
- Immutable-style audit records for write actions.

## Tech Stack

- Next.js App Router (`app/`)
- React + TypeScript
- Prisma ORM
- SQLite (free, local-first DB for this scenario)
- Zod for request validation

SQLite is used here as the best free, zero-infra choice for fast development and demos. You can later swap to Postgres by changing `prisma/schema.prisma` datasource.

## Data Model Summary

- `User` (`ADMIN` | `NURSE` | `PATIENT`)
- `Patient`
- `PatientAssignment` (nurse-to-patient scope)
- `VitalEntry` (includes core vitals + feed intake + notes)
- `CareActivity` (shareable flag)
- `RecoveryMilestone` (shareable flag)
- `AuditLog`

## API Routes

- `GET /api/users`
- `GET /api/patients?userId=...`
- `GET /api/patients/:patientId/timeline?userId=...`
- `POST /api/patients/:patientId/vitals`
- `POST /api/patients/:patientId/care-activities`
- `POST /api/patients/:patientId/milestones`
- `GET /api/stream` (SSE)

## Local Setup

1. Install dependencies

```bash
npm install
```

2. Create env file

```bash
cp .env.example .env
```

3. Generate Prisma client + push schema + seed

```bash
npm run db:generate
npm run db:push
npm run db:seed
```

4. Start the app

```bash
npm run dev
```

Open `http://localhost:3000`.

## Demo Users (from seed)

- `admin@apricot.local` (ADMIN)
- `nurse.a@apricot.local` (NURSE)
- `nurse.b@apricot.local` (NURSE)
- `rahul.family@apricot.local` (PATIENT/RELATIVE)
- `anita.family@apricot.local` (PATIENT/RELATIVE)

The UI includes an "Active User" selector for switching roles in local demo mode.

## Validation & Build

```bash
npm run lint
npm run build
```

## Notes

- Patient/Relative notifications are intentionally out of scope.
- Updates are visible when users log in / view the dashboard.
- Realtime is implemented for active sessions via SSE.
# Apricot
# Apricot
