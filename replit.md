# TaskFlow - Task Management Application

## Overview
TaskFlow is a full-stack task management application for organizing work with nested categories, priority tracking, and productivity analytics. Built with Next.js App Router and TypeScript.

## Tech Stack
- **Framework**: Next.js 16 (App Router) with TypeScript
- **Styling**: Tailwind CSS v4
- **Database**: PostgreSQL (Neon-backed via Replit)
- **Auth**: iron-session (cookie-based sessions) with bcryptjs password hashing
- **Validation**: Zod schemas
- **Data Fetching**: TanStack React Query
- **Charts**: Recharts
- **Icons**: Lucide React
- **Dates**: date-fns
- **Theme**: next-themes (light/dark mode)

## Project Structure
```
/
├── app/
│   ├── layout.tsx            # Root layout with providers
│   ├── globals.css           # Tailwind CSS + custom utilities
│   ├── page.tsx              # Root redirect (→ login/dashboard)
│   ├── login/page.tsx        # Login/register page
│   ├── onboarding/page.tsx   # Onboarding wizard
│   ├── (protected)/
│   │   ├── layout.tsx        # Protected layout with sidebar
│   │   ├── dashboard/page.tsx
│   │   ├── tasks/page.tsx
│   │   ├── tasks/[id]/page.tsx
│   │   ├── categories/page.tsx
│   │   ├── search/page.tsx
│   │   ├── settings/page.tsx
│   │   └── archive/page.tsx
│   └── api/
│       ├── auth/             # Auth endpoints (login/register/guest/me/logout)
│       ├── tasks/            # Task CRUD + bulk actions + archive + import
│       ├── categories/       # Category CRUD + bulk actions
│       ├── dashboard/        # Dashboard stats & activity
│       ├── search/           # Search endpoint
│       └── cron/             # Recurring task processor
├── components/
│   ├── providers.tsx         # QueryClient + ThemeProvider + AuthProvider
│   └── auth-context.tsx      # Auth context with useAuth hook
├── lib/
│   ├── api.ts                # Client-side API wrapper functions
│   ├── db.ts                 # PostgreSQL connection pool
│   ├── session.ts            # iron-session configuration
│   ├── validations.ts        # Zod schemas for all inputs
│   ├── recurring.ts          # Recurring task processor
│   └── init-db.ts            # Database schema initializer
├── schema.sql                # Database schema
├── next.config.ts            # Next.js configuration
├── tsconfig.json             # TypeScript configuration
├── postcss.config.mjs        # PostCSS/Tailwind config
└── package.json
```

## Key Features
- User auth (sign in, register, guest access)
- Onboarding wizard with demo data import
- Dashboard with stats, pie chart, activity feed, upcoming tasks
- Task CRUD with priority, status, due dates, recurring rules
- Recurring task logic (auto-resets Done recurring tasks to Todo with next due date)
- Nested category tree with bulk actions
- Bulk task operations (select multiple, change status/priority, archive, delete)
- Search with filters
- Archive/restore tasks
- Settings page with theme toggle (light/dark) and default view preference
- Comprehensive input validation with Zod schemas
- Accessibility: semantic HTML, ARIA labels, keyboard navigation

## Database Tables
- users, categories, tasks, activity_log, session

## Testing
- **All tests**: `npm test` (runs backend + frontend)
- **Backend only**: `npm run test:backend` (84 tests - API integration + Zod validation)
- **Frontend only**: `npm run test:frontend` (28 tests - component rendering + interactions)
- **Test framework**: Jest 30 with ts-jest, @testing-library/react, @testing-library/user-event
- Backend tests run against the live dev server (requires app running on port 5000)
- Frontend tests use jsdom with mocked dependencies

### Test Files
- `__tests__/api/auth.test.ts` - Auth endpoints (register, login, guest, logout, onboarding)
- `__tests__/api/tasks.test.ts` - Task CRUD, filtering, bulk actions, archive, import
- `__tests__/api/categories.test.ts` - Category CRUD, archive, delete
- `__tests__/api/dashboard.test.ts` - Dashboard stats + Search API
- `__tests__/api/validations.test.ts` - Zod schema validation (all schemas)
- `__tests__/components/login.test.tsx` - Login page rendering and interactions
- `__tests__/components/settings.test.tsx` - Settings page, theme toggle, preferences
- `__tests__/components/auth-context.test.tsx` - AuthProvider and useAuth hook

## Running on Replit
- Development: `npm run dev` (Next.js on port 5000)
- Production: `npm run build && npm start` (port 5000)

## Running Locally
1. **Prerequisites**: Node.js (v18+) and a PostgreSQL database.
2. **Set up environment**: Create a `.env` file in the project root:
   ```
   DATABASE_URL=postgresql://username:password@localhost:5432/taskflow
   ```
3. **Install dependencies**:
   ```
   npm install
   ```
4. **Development mode**:
   ```
   npm run dev
   ```
   Starts the Next.js dev server on port 5000. The database schema is created automatically on the first API request.
5. **Production mode**:
   ```
   npm run build
   npm start
   ```
   Builds the optimized bundle and serves it on port 5000.
6. **Run tests** (requires the dev server to be running for backend tests):
   ```
   npm test
   ```
