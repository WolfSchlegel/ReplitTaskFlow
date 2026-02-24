## Technical Specification: Task Manager SPA (Next.js)

### 1. Core Overview

A single page application (SPA) task management tool built with Next.js, emphasizing high productivity via a fast, client-side UI, persistent storage (API or local/session storage), and nested organization. The app runs in the browser with client-side routing and optional server-side rendering or API routes.

### 2. Data Architecture

* **Storage Format:** JSON; persisted via REST/API, Next.js API routes, or client-side storage (e.g. `localStorage` / IndexedDB) as appropriate.
* **Structure:** Hierarchical/tree structure supporting nested categories and sub-categories.
* **Task Schema:**
  * `id`: Unique identifier (e.g. UUID or short id like `T101`).
  * `title`: String.
  * `category`: Path-based string (e.g. `"Work/Marketing/Social"`).
  * `priority`: Enum (Low, Medium, High).
  * `status`: Enum (Todo, In Progress, On Hold, Done).
  * `due_date`: ISO format string (YYYY-MM-DD).
  * `recurring`: Boolean or cron-style string.
  * `created_at`: Timestamp.

### 3. Key Functional Features

* **Persistence:** Auto-save/load via API or client storage; app settings manageable (e.g. theme, default view).
* **Priority & Sorting:** Automatic top-down sorting by priority (High > Medium > Low); user-sortable lists where needed.
* **Search & Retrieval:** Global keyword search across all categories, with instant or debounced results.
* **Safety Net:** An "Archive" or "Recycle Bin" for deleted tasks instead of immediate removal.
* **Recurring Logic:** Automatic reset or re-creation of tasks based on configured intervals.
* **Bulk Operations:** UI to select and modify entire categories or status groups at once (e.g. mark category as done).

### 4. Interface & Visuals

* **Interaction Style:** Single page with client-side navigation; primary actions (Create, List, Update, Search, Stats) available without full page reloads.
* **Visual Enhancements:** Clear typography, status badges, priority indicators, and overdue warnings; responsive layout for mobile and desktop.
* **Dashboard:** A stats or dashboard view with a 7-day productivity summary and status breakdown (e.g. charts or summary cards).
* **Accessibility:** Semantic HTML, keyboard navigation, and ARIA where needed for screen readers.

### 5. Logic & Validation

* **Strict Mode:** Comprehensive input validation for dates, priority, status, and form fields (client-side and optionally server-side).
* **ID Management:** Global unique IDs so tasks can be updated or deleted without category context.

### 6. Recommended Library Stack

| Library / Tech | Purpose |
| :--- | :--- |
| **Next.js** | React framework, routing, API routes, and build tooling. |
| **React** | UI components and client-side state. |
| **TypeScript** | Type safety and better editor support. |
| **Zod** (or similar) | Schema validation and parsing for forms and API. |
| **date-fns** or **dayjs** | Date formatting and recurring schedule logic. |
| **TanStack Query** (React Query) | Server/async state, caching, and refetching (if using an API). |
| **UI library** (e.g. **shadcn/ui**, **Tailwind UI**, **Radix**) | Consistent components and styling. |
| **Tailwind CSS** | Utility-first styling and responsive design. |

### 7. Application Structure & Features

The app should support the following primary flows and views:

* **Create:** Add task form (e.g. modal or dedicated view) with title, category, priority, due date, recurring flag; submit without leaving the current view.
* **List:** Task list view with optional filters (category, status); sort by priority, date, or status; display in a table or card layout.
* **Update:** Inline or form-based edit (e.g. change status, priority, due date); single task update by ID.
* **Bulk:** Select multiple tasks or a category and apply actions (e.g. mark as done, change status, delete to archive).
* **Search:** Search input with live or debounced results across all tasks/categories.
* **Stats / Dashboard:** Dedicated route or panel with a 7-day summary and status breakdown (e.g. counts, simple charts).

All primary actions should be reachable from a single page experience (tabs, sidebar, or sections) with client-side routing (e.g. Next.js `App Router` or `pages` with shallow routing) so the app feels like a SPA.
