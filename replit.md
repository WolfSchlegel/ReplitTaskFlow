# TaskFlow - Task Management Application

## Overview
TaskFlow is a full-stack task management application for organizing work with nested categories, priority tracking, and productivity analytics.

## Tech Stack
- **Frontend**: React + Vite (client/)
- **Backend**: Node.js + Express v5 (server/)
- **Database**: PostgreSQL (Neon-backed via Replit)
- **Auth**: Session-based with bcrypt password hashing

## Project Structure
```
/
├── server/
│   ├── index.js          # Express server entry point (port 5000)
│   ├── db.js             # PostgreSQL connection pool
│   ├── schema.sql        # Database schema
│   ├── middleware/
│   │   └── auth.js       # Authentication middleware
│   └── routes/
│       ├── auth.js       # Auth endpoints (login/register/guest)
│       ├── tasks.js      # Task CRUD + import demo
│       ├── categories.js # Category CRUD + bulk actions
│       ├── dashboard.js  # Dashboard stats & activity
│       └── search.js     # Search endpoint
├── client/
│   ├── src/
│   │   ├── App.jsx       # Main app with routing
│   │   ├── App.css       # Global styles
│   │   ├── api.js        # API client
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── components/
│   │   │   └── Layout.jsx
│   │   └── pages/
│   │       ├── LoginPage.jsx
│   │       ├── OnboardingPage.jsx
│   │       ├── Dashboard.jsx
│   │       ├── TasksPage.jsx
│   │       ├── TaskDetailPage.jsx
│   │       ├── CategoriesPage.jsx
│   │       ├── SearchPage.jsx
│   │       ├── ArchivePage.jsx
│   │       └── SettingsPage.jsx
│   └── vite.config.js
├── package.json
└── requirements/         # Original design screenshots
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
- Comprehensive input validation (title, priority, status, date, recurring rule)
- Accessibility: semantic HTML, ARIA labels, keyboard navigation, focus indicators

## Database Tables
- users, categories, tasks, activity_log, session

## Testing
- **Backend**: Jest + Supertest (54 tests) - `npm run test:backend`
  - Auth: register, login, guest, me, logout, validation
  - Tasks: CRUD, filtering, sorting, validation, duplication, archive/unarchive, bulk actions
  - Categories: CRUD, mark-all-done, change-status
  - Dashboard: stats, activity, upcoming tasks
  - Search: query, filters, edge cases
- **Frontend**: Vitest + React Testing Library (19 tests) - `npm run test:frontend`
  - App: rendering, theme initialization
  - Layout: navigation, semantics, ARIA landmarks
  - SettingsPage: theme toggle, default view, profile display
- **All tests**: `npm test`

## Running
- Frontend builds to client/dist/, served by Express on port 5000
- Workflow: `cd client && npx vite build && cd .. && node server/index.js`
