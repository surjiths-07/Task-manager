# TaskFlow — Full-Stack Task Management Application

TaskFlow is a modern, multi-user task management web application built with **React**, **TypeScript**, **Tailwind CSS** (Kinetic Clarity design system), **Node.js / Express**, **Prisma ORM**, and **Supabase (Auth, PostgreSQL, Row Level Security & Realtime)**.

---

## Architecture

```text
Browser (React + Vite + Tailwind)
  ├── Supabase Auth (Email/Password + optional Google OAuth)
  ├── Supabase Realtime (user-scoped postgres_changes on tasks)
  └── Axios REST Client (Bearer JWT access_token)
          │
          ▼
Express.js REST API (backend/)
  ├── Auth Middleware (verifies Supabase JWT on every protected route)
  ├── Zod Request Validation & Centralized Error Handler
  ├── Services (strict userId ownership enforcement)
  └── Prisma ORM ──► Supabase PostgreSQL (RLS enabled on all tables)
```

---

## Technology Stack

- **Frontend**: React 19, TypeScript, Vite 6, Tailwind CSS 3, `@supabase/supabase-js`, Axios
- **Backend**: Node.js, Express 4, TypeScript (`tsx`), Zod, Helmet, CORS
- **Database & ORM**: Supabase PostgreSQL, Prisma ORM (`@prisma/client`)
- **Authentication**: Supabase Auth (JWT verification on Express, automatic token refresh)

---

## Folder Structure

```text
Task Manager/
├── .env.example                 # Frontend environment template
├── vercel.json                  # Vercel multi-service configuration (app + backend)
├── index.html
├── package.json
├── tailwind.config.js
├── src/
│   ├── lib/
│   │   ├── supabase.ts          # Supabase client initialization
│   │   └── api.ts               # Axios client with Bearer JWT & 401 interceptor
│   ├── context/
│   │   └── TaskFlowContext.tsx  # Auth session, API integration, Realtime & migration
│   ├── components/
│   │   ├── SignInPage.tsx
│   │   ├── OverviewDashboard.tsx
│   │   ├── TaskBoardView.tsx
│   │   ├── CalendarView.tsx
│   │   ├── SettingsView.tsx
│   │   ├── TaskDetailDrawer.tsx
│   │   ├── NewTaskModal.tsx
│   │   ├── CommandPalette.tsx
│   │   ├── Sidebar.tsx
│   │   └── TopBar.tsx
│   └── types/taskflow.ts
└── backend/
    ├── .env.example             # Backend environment template
    ├── package.json
    ├── tsconfig.json
    ├── prisma/
    │   ├── schema.prisma        # UserProfile, Project, Task, Subtask, ActivityHistory, UserPreference
    │   ├── migrations/
    │   │   └── 0001_init/migration.sql
    │   └── rls_policies.sql     # PostgreSQL Row Level Security + Realtime publication
    ├── src/
    │   ├── config/              # env.ts, prisma.ts, supabase.ts
    │   ├── controllers/         # auth, task, project, subtask, dashboard, settings
    │   ├── middleware/          # auth.ts, validate.ts, errorHandler.ts
    │   ├── routes/              # index.ts
    │   ├── services/            # business logic & userId ownership checks
    │   ├── validators/          # Zod schemas
    │   ├── utils/               # AppError.ts, asyncHandler.ts, apiResponse.ts
    │   ├── app.ts
    │   ├── index.ts             # Vercel Express serverless entrypoint
    │   └── server.ts            # Local standalone HTTP server
    └── tests/
        └── api.test.ts          # Automated API auth, validation & isolation tests
```

---

## Prerequisites

- **Node.js** `>= 20` and **npm** `>= 10`
- A **Supabase** project (free tier works great)

---

## Supabase Project Setup

1. Create a project at [supabase.com](https://supabase.com).
2. In **Project Settings → API**, copy:
   - `Project URL` (`SUPABASE_URL` / `VITE_SUPABASE_URL`)
   - `anon public` key (`SUPABASE_ANON_KEY` / `VITE_SUPABASE_ANON_KEY`)
   - `service_role` secret key (`SUPABASE_SERVICE_ROLE_KEY` — **backend only, never put this in frontend `.env`**)
3. In **Project Settings → Database**, copy:
   - Pooled connection string (`DATABASE_URL`, port `6543` with `?pgbouncer=true`)
   - Direct connection string (`DIRECT_URL`, port `5432`)
4. *(Optional)* To enable **Google OAuth**, go to **Authentication → Providers → Google**, enable it, and configure your Google Cloud OAuth Client ID & Secret with redirect URL `https://<YOUR_PROJECT_REF>.supabase.co/auth/v1/callback`.

---

## Environment Variables

### 1. Frontend (`.env` in root directory)
Copy `.env.example` to `.env`:
```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
VITE_API_BASE_URL=/api
```

### 2. Backend (`backend/.env`)
Copy `backend/.env.example` to `backend/.env`:
```env
PORT=4000
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173

SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY=YOUR_SUPABASE_SERVICE_ROLE_KEY

DATABASE_URL="postgresql://postgres.YOUR_PROJECT_REF:YOUR_DB_PASSWORD@aws-0-REGION.pooler.supabase.com:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres:YOUR_DB_PASSWORD@db.YOUR_PROJECT_REF.supabase.com:5432/postgres"
```

---

## Installation & Database Migration

### Backend setup
```bash
cd backend
npm install
npx prisma generate
npx prisma migrate deploy
```
Then apply PostgreSQL Row Level Security (RLS) policies and enable Realtime replication by executing `backend/prisma/rls_policies.sql` in the **Supabase SQL Editor** (or via `psql "$DIRECT_URL" -f prisma/rls_policies.sql`).

### Frontend setup
```bash
# From project root
npm install
```

---

## Development Commands

Run the backend API server (Terminal 1):
```bash
cd backend
npm run dev
```

Run the frontend Vite dev server (Terminal 2):
```bash
npm run dev
```

Run automated checks & builds:
```bash
# Backend type-check & tests
cd backend && npm run build && npm test

# Frontend type-check & production build
npm run build
```

---

## API Endpoint Documentation

All endpoints under `/api` (except `/api/health`) require `Authorization: Bearer <supabase_access_token>`.

### Health & Auth
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service health check (public) |
| `GET` | `/api/auth/me` | Get verified user profile & preferences (auto-provisions on first login) |
| `PUT` | `/api/auth/me` | Update `fullName`, `role`, `avatarUrl` |

### Tasks
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/tasks` | List tasks with `search`, `status`, `priority`, `projectId`, `dueDate`, `isMilestone`, `sortBy`, `sortOrder`, `page`, `limit` |
| `POST` | `/api/tasks` | Create a new task (auto-generates code & logs activity) |
| `GET` | `/api/tasks/:id` | Get task details with subtasks |
| `PUT` | `/api/tasks/:id` | Update task fields |
| `PATCH` | `/api/tasks/:id/status` | Update task status (`todo`, `in_progress`, `in_review`, `completed`) |
| `DELETE` | `/api/tasks/:id` | Delete a task |

### Projects & Subtasks
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/projects` | List user's projects |
| `POST` | `/api/projects` | Create project |
| `GET` | `/api/projects/:id` | Get single project |
| `PUT` | `/api/projects/:id` | Update project |
| `DELETE` | `/api/projects/:id` | Delete project & cascade tasks |
| `GET` | `/api/tasks/:taskId/subtasks` | List subtasks for a task |
| `POST` | `/api/tasks/:taskId/subtasks` | Create subtask |
| `PUT` | `/api/subtasks/:id` | Update subtask (`title`, `completed`, `position`) |
| `DELETE` | `/api/subtasks/:id` | Delete subtask |

### Dashboard, Activity, Settings & Migration
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/dashboard/stats` | Real-time counts, completion %, priority distribution, sprint points & 7-day productivity |
| `GET` | `/api/activity` | Recent activity history for the authenticated user |
| `GET` | `/api/settings` | Get workspace & sprint preferences |
| `PUT` | `/api/settings` | Update workspace & sprint preferences |
| `POST` | `/api/migration/import-local` | Explicit one-time import of legacy `taskflow_app_state_v1` browser tasks |

---

## Deployment Instructions

### One-Project Multi-Service Deploy on Vercel (`app` + `backend`)

This repository is configured for **Vercel Multi-Service Deployment** via `vercel.json`:

- **`app` service** (`root: "."`, `framework: "vite"`): Builds the React SPA into `dist/` and handles client-side SPA routing (`/(.*) -> /index.html`).
- **`backend` service** (`root: "backend"`, `framework: "express"`, `entrypoint: "src/index.ts"`): Generates Prisma Client, compiles TypeScript (`prisma generate && tsc`), bundles Prisma runtime files, and serves all `/api/*` routes.
- **Public routing**: `/api/(.*)` → `backend`, `/(.*)` → `app`. No internal service bindings are needed.

1. **Database first**: Run `cd backend && npx prisma migrate deploy` and execute `backend/prisma/rls_policies.sql` in the **Supabase SQL Editor**.
2. **Import repository in Vercel** (Root Directory: `.` — `vercel.json` configures both services automatically).
3. **Add Environment Variables in Vercel Project Settings**:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_API_BASE_URL` = `/api`
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` *(optional)*
   - `DATABASE_URL` (Supabase pooled connection string with `?pgbouncer=true`)
   - `DIRECT_URL` (Supabase direct/session connection string on port `5432`, required for `prisma generate`)
   - `CORS_ORIGIN` = `https://your-app.vercel.app`
4. **Deploy**: Visit `/api/health` on your deployed domain to verify `supabaseConfigured: true` and `databaseConfigured: true`.
5. **Supabase Auth Redirect URL**: In **Supabase → Authentication → URL Configuration**, add `https://your-app.vercel.app/**` to Redirect URLs (required for OAuth / email confirmation links).
