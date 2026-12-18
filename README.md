# 1. TaskFlow – Smart Task Management System

A full-stack MERN task management application built for the Frigga Cloud Labs internship assessment. TaskFlow lets a user register, sign in, and manage their personal tasks through a real REST API backed by MongoDB: create, edit, search, filter, sort, paginate, complete, reopen, and delete tasks, track progress on a live dashboard, and manage their profile and password.

| | |
| --- | --- |
| **Stack** | MongoDB · Express.js · React (Vite) · Node.js |
| **Frontend** | React 18, React Router 6, Axios, Tailwind CSS 3, custom SVG icons |
| **Backend** | Express 4, Mongoose 8, JWT, bcryptjs, express-validator, Helmet, CORS, Morgan |
| **Verification** | 48/48 API integration tests passing · ESLint clean (server + client) · production build succeeds · browser E2E on the running app |

---

## 2. Overview

TaskFlow is a single-page web application with a separate Express REST API. Every number, task row, and deadline shown in the UI is fetched from the API and persisted in MongoDB — there is no mock data layer.

- **Accounts:** users register with name, email and password. Passwords are hashed with bcrypt, and the API returns a signed JWT (7-day expiry) used to protect every task, dashboard and account route.
- **Tasks:** each task belongs to exactly one user and has a title, description, category, priority, status and an optional due date. Backend queries are always scoped to the authenticated user, so one user can never read or modify another user's data.
- **Dashboard:** total, pending, in-progress, completed, overdue, completion rate, recent tasks, upcoming deadlines and priority breakdown are computed from the user's real tasks.
- **Profile & Settings:** view account info, update name/email, change password (current password required), and log out.
- **Design:** a responsive white/light "premium SaaS" interface with indigo accents, Inter typography, toast notifications, loading skeletons, error states, empty states, confirmation dialogs and accessible controls.

---

## 3. Problem Statement

Personal task management often breaks down because tasks are scattered across notes, chats and memory. Users need a simple, reliable place to capture work and see at a glance what is due, what is overdue, and how much has been completed.

For this assessment the goal was to design and build that place end to end:

1. A **secure authentication system** with hashed passwords and JWT-protected routes on both the frontend and backend.
2. **Complete task CRUD** with search by title, filters (status, priority, category), sorting (created date, due date, title, priority, last updated) and pagination.
3. A **data-driven dashboard** summarising the user's workload.
4. **Profile management** including a secure password change flow.
5. A **clean, responsive, production-quality UI** with proper loading, error, empty and success feedback.
6. **Verifiable quality**: validation on both sides, ownership enforcement, automated API tests, linting and honest documentation.

---

## 4. Features

### Authentication & account

- Register with full name, email address, password and password confirmation (client and server validation).
- Login with email and password; clear inline error message for invalid credentials.
- Passwords hashed with bcrypt (salt rounds = 10) and never returned by any endpoint; the Mongoose `toJSON` transform removes `password` and `__v`.
- JWT authentication (`Authorization: Bearer <token>`, 7-day expiry); session restored on page reload via `GET /api/auth/me`.
- Protected frontend routes: unauthenticated visitors to `/dashboard`, `/tasks`, `/tasks/:id` or `/profile` are redirected to `/login` and, after signing in, returned to the page they originally requested.
- Public-only routes: signed-in users visiting `/login` or `/register` are redirected to `/dashboard`.
- Logout clears the stored token and user; expired or revoked tokens trigger a single "session expired" flow.
- Show/hide password toggles on password fields.
- Profile & Settings page: update name/email (client + server validation, duplicate-email conflict handled with a clear message), change password (requires current password, confirmation match, 6–72 characters), log out.

### Task management

- Create tasks in a modal: title (required, ≤ 120 chars), description (optional, ≤ 1000 chars with counter), category (Work, Personal, Study, Health, Finance, Shopping, Other), priority (Low, Medium, High), status (Pending, In Progress, Completed), optional due date.
- Edit any task from the list or the Task Details page; the modal is pre-filled and supports partial updates.
- Delete a task from the list or Task Details with a confirmation dialog; deleting the last task on a page steps back one page.
- Quick complete / reopen directly from the task list, plus a Complete / Reopen button and a three-way status control on Task Details.
- Task Details page shows badges (status, priority, category, Overdue when applicable), full description, update-status workflow, due date with relative label, created and last-updated timestamps, Edit, Complete and Delete actions.
- Search tasks by title (case-insensitive substring match, regex special characters escaped), debounced in the UI to avoid a request per keystroke.
- Filter by status, priority and category; sort by created date, due date, title, priority or last updated, ascending or descending.
- Deadline sorting always places tasks **without a due date last**, in both ascending and descending order.
- Pagination (8 tasks per page in the UI; API supports `page` and `limit`).
- Overdue = an open (not Completed) task whose due date is before the start of today; overdue tasks are highlighted and flagged with a red "Overdue" badge.
- Responsive list: a full table on medium+ screens (the Created column appears at `xl` widths) and stacked cards under 768 px.
- Loading skeletons, retryable error states, distinct empty states for "no tasks yet" and "no tasks match your filters".

### Dashboard

- Time-aware greeting and today's date.
- Six live stat cards: Total tasks, Pending, In progress, Completed (with completion-rate sub-label), Overdue.
- Completion overview with an SVG progress ring and per-status counts.
- Recent tasks (5 newest) with status, priority/category and due date.
- Upcoming deadlines (up to 5 open tasks due today or later, ordered by soonest) with calendar tiles and relative due labels.
- Priority breakdown bars with counts and percentages.
- "New task" shortcuts link to `/tasks?new=1`, which opens the create modal automatically.

### UX & presentation

- Premium white/light SaaS visual design: indigo accent, soft shadows, rounded cards, Inter font (Google Fonts with system fallbacks).
- Custom split-screen auth layout: form on one side, indigo brand panel on large screens (`lg+`), collapsed to a single column on smaller screens.
- App shell: sticky top bar with page title, "New task" shortcut and avatar; fixed sidebar on `lg+`; slide-over navigation drawer with backdrop and Escape-to-close on smaller screens.
- Toast notifications (success / error / info) stacked bottom-right with auto-dismiss, manual close, `aria-live` region and appropriate icons.
- Accessible forms: labels, `aria-invalid`, `aria-describedby` error links, focus rings, dialog roles, keyboard Escape to close modals.
- 404 "Page not found" page for unknown routes.
- Each new page starts at the top (scroll restoration on route change).

### Backend quality & security

- Express app split into config, routes, controllers, middleware, validators, models and utilities.
- `express-validator` rules on every write endpoint and list query, returning HTTP 422 with `details: [{ field, message }]`; the frontend maps these to inline field errors.
- Centralised error handler normalising validation errors, bad ObjectIds, duplicate keys, malformed JSON and unknown routes; stack traces are never sent to clients and 5xx messages are masked in production.
- Strict per-user ownership on every task query/update/delete (another user's task returns `404 Task not found`).
- API response envelope `{ success, message?, data? }`.
- Security middleware: Helmet, CORS allow-list (`CLIENT_URL` plus localhost dev origins only when not in production), disabled `x-powered-by`, JSON body limit 1 MB, request logging with Morgan (off during tests).
- Environment variables validated at startup (`MONGODB_URI` and `JWT_SECRET` are required; the server fails fast if missing); no secrets committed to the repository.
- Graceful shutdown on `SIGINT`/`SIGTERM` and handling of unhandled rejections.

---

## 5. Technology Stack

| Layer | Technology | Version | Why it was chosen |
| --- | --- | --- | --- |
| Frontend framework | React | 18.3 | Component model, hooks, large ecosystem |
| Build tool | Vite + `@vitejs/plugin-react` | 6.0.7 / 4.3.4 | Fast dev server, HMR, production build, `/api` dev proxy |
| Routing | React Router DOM | 6.28 | Nested layouts, protected/public-only route wrappers |
| HTTP client | Axios | 1.7 | Interceptors for JWT header, timeout handling, centralised errors |
| Styling | Tailwind CSS + PostCSS + Autoprefixer | 3.4 / 8.4 / 10.4 | Consistent design tokens, responsive utilities |
| Icons | Custom inline SVG components | — | No icon dependency, single visual style |
| Linting | ESLint 9 (flat config) + `eslint-plugin-react`, `react-hooks`, `react-refresh` | 9.18 | Static analysis, hooks rules, JSX usage detection |
| Runtime | Node.js | ≥ 18 (tested on 24.22) | ESM support, built-in test runner |
| Backend framework | Express | 4.21 | Simple, well-understood REST routing and middleware |
| Database | MongoDB + Mongoose | 8.9 | Flexible documents, schema validation, indexes |
| Auth | jsonwebtoken, bcryptjs | 9.0 / 2.4 | Stateless JWT and password hashing |
| Validation | express-validator | 7.2 | Declarative request validation with field-level errors |
| Security middleware | Helmet, CORS | 8.0 / 2.8 | Secure headers and origin allow-listing |
| Logging | Morgan | 1.10 | HTTP request logs in development/production |
| Testing | `node:test` + Supertest | built-in / 7.0 | Real HTTP integration tests against a real MongoDB database |

> **Build note:** on the development machine, Windows Application Control blocked Rollup's native binary (`@rollup/rollup-win32-x64-msvc`). The client therefore aliases `rollup` to `@rollup/wasm-node@4.71.1` in `client/package.json` (`"rollup": "npm:@rollup/wasm-node@4.71.1"`). It is a drop-in substitute for Vite's bundling and can be removed on machines that allow the native binary.

---

## 6. Architecture

TaskFlow uses a classic three-tier architecture: a React SPA, an Express REST API and MongoDB. The frontend never talks to the database directly and holds no application secrets.

```
┌────────────────────────────────────────────────────────────────────┐
│                         Browser (user)                             │
│  React 18 SPA · React Router 6 · Tailwind CSS · Axios              │
│  AuthContext (user, login, register, logout) · ToastContext        │
│  Pages: Login, Register, Dashboard, Tasks, TaskDetails, Profile    │
└───────────────────────────────┬────────────────────────────────────┘
                                │ HTTPS/JSON  ·  Authorization: Bearer <JWT>
                                │  dev: /api proxied by Vite → http://localhost:5000
┌───────────────────────────────▼────────────────────────────────────┐
│                    Express REST API (server/)                      │
│  helmet · cors allow-list · express.json · morgan · /api/health    │
│                                                                    │
│  Routes            Middleware / Validators        Controllers      │
│  /api/auth      →  validate(express-validator) →  authController   │
│  /api/tasks     →  protect (JWT) + validate    →  taskController   │
│  /api/dashboard →  protect                     →  dashboardController
│  /api/users     →  protect + validate          →  userController   │
│                                                                    │
│  notFound → errorHandler (ApiError, CastError, ValidationError,    │
│              duplicate key, malformed JSON) → { success:false }    │
└───────────────────────────────┬────────────────────────────────────┘
                                │ Mongoose ODM
┌───────────────────────────────▼────────────────────────────────────┐
│                     MongoDB  ·  database: taskflow                  │
│   users  { name, email(unique), password(bcrypt, select:false),    │
│            createdAt, updatedAt }                                  │
│   tasks  { user(ref User, indexed), title, description, category,  │
│            priority, status, dueDate, createdAt, updatedAt }       │
│            indexes: { user, status }, { user, dueDate }            │
└────────────────────────────────────────────────────────────────────┘
```

### Request lifecycle (example: `PATCH /api/tasks/:id/status`)

1. React page calls `taskService.updateStatus(id, status)` → Axios attaches the JWT from `localStorage`.
2. `protect` middleware verifies the token, loads the user and sets `req.user`; invalid/expired tokens return `401`.
3. `updateStatusValidation` + `validate` check that `status` is one of `Pending | In Progress | Completed`; otherwise `422` with field details.
4. `taskController.updateTaskStatus` looks up `Task.findOne({ _id, user: req.user._id })`, so another user's task is indistinguishable from a missing one (`404`).
5. The task is saved and returned as `{ success: true, message, data: { task } }`.
6. The page updates local state and shows a toast; loading and error paths are handled with inline alerts or toasts.

### Data model

- **User** — `name` (2–60, required), `email` (unique, lowercase, required), `password` (bcrypt hash, `select: false`), timestamps. `password` and `__v` are stripped from JSON output.
- **Task** — `user` (ObjectId ref `User`, required, indexed), `title` (1–120, required), `description` (≤ 1000, default `""`), `category` (enum, default `Other`), `priority` (enum, default `Medium`), `status` (enum, default `Pending`), `dueDate` (`Date | null`, default `null`), timestamps. Compound indexes on `{ user, status }` and `{ user, dueDate }`.

### Derived business rules

| Rule | Definition |
| --- | --- |
| Overdue | `status !== 'Completed' && dueDate !== null && dueDate < startOfToday` (server local midnight) |
| Completion rate | `Math.round(completed / total * 100)`, `0` when there are no tasks |
| Upcoming deadlines | Open tasks with `dueDate >= startOfToday`, sorted ascending by due date, limit 5 |
| Recent tasks | The 5 newest tasks by `createdAt` descending |
| Priority breakdown | Counts per priority (`Low`, `Medium`, `High`) across all of the user's tasks |
| Deadline sort | Unscheduled tasks always sort last, ascending or descending (MongoDB aggregation) |

### Frontend state & error handling

- **AuthContext** restores the session on load using the stored token, reacts to a global `taskflow:unauthorized` event by clearing the session and showing one "session expired" toast, and exposes `login`, `register`, `logout`, `updateUser`.
- **ToastContext** manages timed, dismissible notifications in a fixed bottom-right stack.
- **`api.js`** attaches the JWT on every request. A `401` ends the session **except** for form-handled requests (`/auth/login`, `/auth/register`, `/users/change-password`) so a wrong current password shows an inline error instead of logging the user out. `getApiError()` normalises network, timeout and server errors into a single shape for the UI.
- **`useTasks`** fetches the paginated list with an `AbortController`, ignores cancelled/stale responses, and exposes `{ tasks, pagination, loading, error, refresh }`.

---

## 7. Folder Structure

```
Frigga/
├── client/                          # React + Vite frontend
│   ├── src/
│   │   ├── components/              # Reusable UI (22 components)
│   │   │   ├── Avatar.jsx           Badge.jsx (status/priority/category/overdue)
│   │   │   ├── Button.jsx           ConfirmDialog.jsx · Modal.jsx
│   │   │   ├── EmptyState.jsx       ErrorState.jsx · Loaders.jsx (skeletons)
│   │   │   ├── Icons.jsx            Input.jsx · Select.jsx · Textarea.jsx
│   │   │   ├── Logo.jsx             PageHeader.jsx · Pagination.jsx
│   │   │   ├── ProgressRing.jsx     Spinner.jsx · StatCard.jsx
│   │   │   ├── TaskFilters.jsx      TaskFormModal.jsx · TaskTable.jsx
│   │   ├── context/
│   │   │   ├── AuthContext.jsx      # Session state, login/register/logout/updateUser
│   │   │   └── ToastContext.jsx     # Toast provider + bottom-right stack
│   │   ├── hooks/
│   │   │   ├── useAuth.js  useToast.js  useDebounce.js  useTasks.js
│   │   ├── layouts/
│   │   │   ├── AuthLayout.jsx       # Split-screen auth shell
│   │   │   └── AppLayout.jsx        # Sidebar + topbar + mobile drawer
│   │   ├── pages/
│   │   │   ├── Login.jsx  Register.jsx  Dashboard.jsx
│   │   │   ├── Tasks.jsx  TaskDetails.jsx  Profile.jsx  NotFound.jsx
│   │   ├── services/
│   │   │   ├── api.js  authService.js  taskService.js
│   │   │   ├── dashboardService.js  userService.js
│   │   ├── utils/
│   │   │   ├── constants.js  format.js  buttonStyles.js
│   │   ├── App.jsx                  # Routes, ProtectedRoute, PublicOnlyRoute, ScrollToTop
│   │   ├── main.jsx                 # BrowserRouter + entry point
│   │   └── index.css                # Tailwind layers + base styles
│   ├── .env.example                 # VITE_API_URL example
│   ├── eslint.config.js  vite.config.js  tailwind.config.js  postcss.config.js
│   ├── index.html  package.json  package-lock.json
│   └── dist/                        # generated by `npm run build` (gitignored)
├── server/                          # Express + MongoDB API
│   ├── config/
│   │   ├── env.js                   # dotenv loading + fail-fast variable checks
│   │   └── db.js                    # Mongoose connect/disconnect
│   ├── controllers/
│   │   ├── authController.js  taskController.js
│   │   ├── dashboardController.js  userController.js
│   ├── middleware/
│   │   ├── authMiddleware.js        # JWT `protect` middleware
│   │   ├── errorMiddleware.js       # notFound + central errorHandler
│   │   └── validate.js              # express-validator result → 422
│   ├── models/
│   │   ├── User.js  Task.js
│   ├── routes/
│   │   ├── authRoutes.js  taskRoutes.js  dashboardRoutes.js  userRoutes.js
│   ├── utils/
│   │   ├── ApiError.js  asyncHandler.js  constants.js  generateToken.js
│   ├── validators/
│   │   ├── authValidators.js  taskValidators.js  userValidators.js
│   ├── tests/
│   │   └── api.test.js              # 48 integration tests (node:test + supertest)
│   ├── .env.example                 # PORT, MONGODB_URI, JWT_SECRET, ...
│   ├── app.js                       # Express app (exported for tests)
│   ├── server.js                    # HTTP listener + graceful shutdown
│   ├── eslint.config.js  package.json  package-lock.json
├── docs/
│   └── screenshots/                 # 6 real screenshots (see section 12)
├── .env.example                     # Documentation of all environment variables
├── .gitignore                       # Ignores node_modules, .env, dist, logs, etc.
├── package.json                     # Root convenience scripts
├── README.md                        # This file
└── CODE0_USAGE.md                   # AI-assistance / Code0 usage disclosure
```

---

## 8. Installation

### Prerequisites

- **Node.js 18 or newer** (verified with Node.js 24.22.0) and npm.
- **MongoDB** running locally (`mongodb://127.0.0.1:27017`) or a MongoDB Atlas connection string.
- A modern browser (verified in Chromium via the OpenCode in-app browser).

### Steps

```bash
# 1. Go to the project root
cd Frigga

# 2. Install dependencies for both apps (from the root)
npm run install:all
#    ...or manually:
#    cd server && npm install
#    cd client && npm install
```

### Configure environment files

Create local `.env` files from the provided examples (details in section 9):

```powershell
# Windows PowerShell
Copy-Item server\.env.example server\.env
Copy-Item client\.env.example client\.env
# then edit server\.env and set MONGODB_URI and JWT_SECRET
```

```bash
# macOS / Linux
cp server/.env.example server/.env
cp client/.env.example client/.env
# then edit server/.env and set MONGODB_URI and JWT_SECRET
```

No database migrations or seed scripts are needed: collections are created on first write, indexes are built by Mongoose, and you can start by registering an account.

> **Rollup note:** `client/package.json` pins `"rollup": "npm:@rollup/wasm-node@4.71.1"` because the native Rollup binary was blocked by an Application Control policy on the build machine. Running `npm install` in `client/` is all that is required; do not add the native optional dependency unless you also remove this alias.

---

## 9. Environment Configuration

All configuration lives in two git-ignored `.env` files. Examples are committed: `server/.env.example`, `client/.env.example`, and a root `.env.example` that documents every variable.

### `server/.env`

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `PORT` | No | `5000` | Port the Express API listens on. |
| `NODE_ENV` | No | `development` | `development`, `test` or `production`. In production, CORS only allows `CLIENT_URL` and 5xx messages are masked. |
| `MONGODB_URI` | **Yes** | — | MongoDB connection string, e.g. `mongodb://127.0.0.1:27017/taskflow` or an Atlas `mongodb+srv://...` URI. The server exits at startup if missing. |
| `JWT_SECRET` | **Yes** | — | Long random string used to sign JWTs. The server exits at startup if missing. |
| `JWT_EXPIRES_IN` | No | `7d` | JWT lifetime (any `jsonwebtoken` `expiresIn` value). |
| `CLIENT_URL` | No | `http://localhost:5173` | Comma-separated list of allowed frontend origins for CORS. In non-production, localhost/127.0.0.1 origins are also accepted for development convenience. |

Generate a strong secret with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### `client/.env`

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `VITE_API_URL` | No | `/api` | Base URL of the API. `/api` uses the Vite dev proxy (`/api` → `http://localhost:5000`). For a deployed backend set the full URL, e.g. `https://taskflow-api.example.com/api` (Vite embeds this at build time). |

### Test environment

The integration test file sets its own `JWT_SECRET` and connects to a dedicated `taskflow_test` database (`TEST_MONGODB_URI` overrides the default `mongodb://127.0.0.1:27017/taskflow_test`). The test database is dropped before and after the run and never touches the app database.

---

## 10. Running the Application

### Development (two terminals)

```bash
# Terminal 1 — API on http://localhost:5000
cd server
npm run dev          # nodemon server.js (or: npm start)

# Terminal 2 — React app on http://localhost:5173
cd client
npm run dev
```

Open **http://localhost:5173**. The Vite dev server proxies `/api/*` to `http://localhost:5000`, so the browser only talks to one origin. Quick API check: `GET http://localhost:5000/api/health` returns `{"success":true,"message":"TaskFlow API is running"}`.

### Production build

```bash
cd client
npm run build        # outputs static assets to client/dist
npm run preview      # optional local preview of the production build
```

Deploy `client/dist` to any static host, set `VITE_API_URL` to the deployed API URL **before building**, and set `CLIENT_URL` on the server to the deployed frontend origin. Start the backend with `NODE_ENV=production npm start`.

### Root convenience scripts

| Script | What it does |
| --- | --- |
| `npm run install:all` | Installs dependencies in `server/` and `client/`. |
| `npm run dev:server` | Starts the API with nodemon. |
| `npm run dev:client` | Starts the Vite dev server. |
| `npm run test:server` | Runs the backend test suite. |
| `npm run lint` | Lints `server/` and `client/` with ESLint. |
| `npm run build` | Builds the production client bundle. |

### Scripts inside each app

| Location | Script | Purpose |
| --- | --- | --- |
| `server/` | `npm start` / `npm run dev` | Start API / start with nodemon |
| `server/` | `npm test` | Run the 48 integration tests (`node --test --test-concurrency=1 tests/*.test.js`) |
| `server/` | `npm run lint` | ESLint over the server |
| `client/` | `npm run dev` / `npm run build` / `npm run preview` | Vite dev server / production build / preview |
| `client/` | `npm run lint` | ESLint over the client |

### Demo account

The local MongoDB `taskflow` database contains the account used for the browser verification described in section 13:

| Email | Password |
| --- | --- |
| `jordan.e2e.20261218@taskflow.dev` | `Taskflow456` |

The password started as `Taskflow123` and was changed to `Taskflow456` during the password-change test. This account exists only in that local database — register a new account or remove the data at any time. No credentials are hardcoded anywhere in the source.

---

## 11. API Documentation

- **Base URL (local):** `http://localhost:5000/api` (the frontend uses `/api` through the Vite proxy).
- **Content type:** `application/json`.
- **Authentication:** protected routes expect `Authorization: Bearer <JWT>`.
- **Success envelope:** `{ "success": true, "message"?: string, "data"?: object }`.
- **Error envelope:** `{ "success": false, "message": string, "details"?: [{ "field": string, "message": string }] }`.

### Endpoints

| # | Method | Endpoint | Auth | Description |
| --- | --- | --- | --- | --- |
| — | GET | `/api/health` | No | Service health check. |
| 1 | POST | `/api/auth/register` | No | Create an account; returns `{ token, user }`. `201`. |
| 2 | POST | `/api/auth/login` | No | Authenticate; returns `{ token, user }`. `200`. |
| 3 | GET | `/api/auth/me` | Yes | Return the currently authenticated user. |
| 4 | POST | `/api/tasks` | Yes | Create a task. `201`. |
| 5 | GET | `/api/tasks` | Yes | List the user's tasks with search, filters, sorting and pagination. |
| 6 | GET | `/api/tasks/:id` | Yes | Get one owned task. |
| 7 | PUT | `/api/tasks/:id` | Yes | Update an owned task (partial updates allowed). |
| 8 | DELETE | `/api/tasks/:id` | Yes | Delete an owned task. |
| 9 | PATCH | `/api/tasks/:id/status` | Yes | Change only the status of an owned task. |
| 10 | GET | `/api/dashboard/stats` | Yes | Dashboard statistics, recent tasks, upcoming deadlines and priority breakdown. |
| 11 | GET | `/api/users/profile` | Yes | Get the current user's profile. |
| 12 | PUT | `/api/users/profile` | Yes | Update name and/or email. |
| 13 | PUT | `/api/users/change-password` | Yes | Change password; requires `currentPassword`. |

### Valid values and limits

| Field | Values / limits |
| --- | --- |
| `status` | `Pending`, `In Progress`, `Completed` (default `Pending`) |
| `priority` | `Low`, `Medium`, `High` (default `Medium`) |
| `category` | `Work`, `Personal`, `Study`, `Health`, `Finance`, `Shopping`, `Other` (default `Other`) |
| `title` | Required on create; 1–120 characters, trimmed |
| `description` | Optional; string; max 1000 characters (default `""`) |
| `dueDate` | Optional ISO-8601 date string, or `null`/empty to clear |
| `name` | 2–60 characters (registration and profile update) |
| `email` | Valid email, stored lowercase and unique |
| Password | 6–72 characters on registration and password change; bcrypt input limit is 72 bytes |

### `GET /api/tasks` query parameters

| Parameter | Type | Default | Notes |
| --- | --- | --- | --- |
| `search` | string (≤ 100) | — | Case-insensitive substring match on `title` only. Regex metacharacters are escaped. |
| `status` | enum | — | Filter by status. |
| `priority` | enum | — | Filter by priority. |
| `category` | enum | — | Filter by category. |
| `sort` | `createdAt` \| `updatedAt` \| `dueDate` \| `title` \| `priority` | `createdAt` | Sort field. |
| `order` | `asc` \| `desc` | `desc` | Sort direction. |
| `page` | integer ≥ 1 | `1` | Page number. |
| `limit` | integer 1–100 | `20` (UI uses `8`) | Page size. |

When `sort=dueDate`, tasks with no due date always appear last, regardless of `order`. All list and mutation operations are restricted to `user = req.user._id`. Another user's task (or a non-existent task) returns `404 {"success":false,"message":"Task not found"}`; a malformed id returns `400` (`Invalid ID format`).

### Example requests and responses

**Register** — `POST /api/auth/register`

```json
{ "name": "Jordan Lee", "email": "jordan@example.com", "password": "Taskflow123" }
```

`201 Created`

```json
{
  "success": true,
  "message": "Account created successfully",
  "data": {
    "token": "<jwt>",
    "user": {
      "_id": "6b24f07a…",
      "name": "Jordan Lee",
      "email": "jordan@example.com",
      "createdAt": "2026-12-18T14:05:00.000Z",
      "updatedAt": "2026-12-18T14:05:00.000Z"
    }
  }
}
```

**Login** — `POST /api/auth/login`

```json
{ "email": "jordan@example.com", "password": "Taskflow123" }
```

`200 OK` → `{ "success": true, "message": "Logged in successfully", "data": { "token", "user" } }` (no `password` field). Invalid credentials → `401 {"success":false,"message":"Invalid email or password"}`.

**Create task** — `POST /api/tasks` (auth required)

```json
{
  "title": "Review sprint analytics report",
  "description": "Analyse velocity, cycle time and carry-over from the current sprint.",
  "category": "Work",
  "priority": "High",
  "status": "In Progress",
  "dueDate": "2026-12-20T23:59:00.000Z"
}
```

`201 Created` → `{ "success": true, "message": "Task created successfully", "data": { "task": { "_id": "…", "user": "…", "title": "Review sprint analytics report", "category": "Work", "priority": "High", "status": "In Progress", "dueDate": "2026-12-20T23:59:00.000Z", "createdAt": "…", "updatedAt": "…" } } }`. Omitted optional fields take their defaults.

**List tasks** — `GET /api/tasks?search=roadmap&status=Pending&sort=dueDate&order=asc&page=1&limit=8`

```json
{
  "success": true,
  "data": {
    "tasks": [ { "_id": "…", "title": "…" } ],
    "pagination": { "page": 1, "limit": 8, "total": 9, "totalPages": 2 }
  }
}
```

**Update task** — `PUT /api/tasks/:id` (auth required). Accepts any subset of `title`, `description`, `category`, `priority`, `status`, `dueDate`. Sending `dueDate: null` clears the deadline. `200` → `{ "success": true, "message": "Task updated successfully", "data": { "task" } }`.

**Update status** — `PATCH /api/tasks/:id/status`

```json
{ "status": "Completed" }
```

`200` → `{ "success": true, "message": "Task marked as Completed", "data": { "task" } }`.

**Delete task** — `DELETE /api/tasks/:id` → `200 { "success": true, "message": "Task deleted successfully", "data": { "id": "…" } }`.

**Dashboard stats** — `GET /api/dashboard/stats` (auth required)

```json
{
  "success": true,
  "data": {
    "stats": { "total": 8, "pending": 4, "inProgress": 2, "completed": 2, "overdue": 1, "completionRate": 25 },
    "recentTasks": [ { "_id": "…", "title": "…", "status": "Completed", "dueDate": null } ],
    "upcomingDeadlines": [ { "_id": "…", "title": "…", "dueDate": "2026-12-19T23:59:00.000Z" } ],
    "priorityBreakdown": { "Low": 4, "Medium": 2, "High": 2 }
  }
}
```

*(The numbers above are the actual values returned for the 8-task demo account described in section 13.)*

**Profile** — `GET /api/users/profile` → `{ "success": true, "data": { "user" } }`.

**Update profile** — `PUT /api/users/profile` with any of `name`, `email`. `200` → `{ "success": true, "message": "Profile updated successfully", "data": { "user" } }`. A duplicate email returns `409 {"success":false,"message":"An account with this email already exists"}`.

**Change password** — `PUT /api/users/change-password`

```json
{ "currentPassword": "Taskflow123", "newPassword": "Taskflow456" }
```

`200` → `{ "success": true, "message": "Password changed successfully" }`. Wrong current password → `401 {"success":false,"message":"Current password is incorrect"}` (the frontend shows this inline on the form and keeps the session). Missing/short new password → `422` with details.

### Status codes

| Code | When it is used |
| --- | --- |
| `200` | Successful reads, updates, login, password change, delete. |
| `201` | Registration and task creation. |
| `400` | Invalid ObjectId, malformed JSON body, Mongoose validation error. |
| `401` | Missing/invalid/expired JWT, wrong login credentials, wrong current password. |
| `403` | CORS origin not allowed. |
| `404` | Unknown route, or a task that does not exist / is not owned by the user. |
| `409` | Duplicate email (race-condition fallback) or profile email already in use. |
| `422` | Request validation failed (`details` lists each field and message). |
| `500` | Unexpected server error (generic message; stack traces are only logged server-side). |

---

## 12. Screenshots

All screenshots were captured on **18 December 2026** from the running application (Vite dev server + Express API + local MongoDB) with the demo account and its 8 persisted tasks. They were taken as full-page PNGs in a browser window **800 px wide**, which is below Tailwind's `lg` breakpoint (1024 px) — that is why the desktop sidebar is collapsed into the menu button in these images.

### Login page — `docs/screenshots/02-login.png`

![TaskFlow login page](docs/screenshots/02-login.png)

### Register page — `docs/screenshots/03-register.png`

![TaskFlow register page](docs/screenshots/03-register.png)

### Dashboard — `docs/screenshots/04-dashboard.png`

Real data for the demo account: Total 8, Pending 4, In progress 2, Completed 2, Overdue 1, 25% completion rate, priority breakdown High 2 / Medium 2 / Low 4, and 4 upcoming deadlines.

![TaskFlow dashboard](docs/screenshots/04-dashboard.png)

### My Tasks (list, search, filters, sort, pagination) — `docs/screenshots/05-my-tasks.png`

Eight tasks on one page with the default newest-first ordering, priority/status badges, due-date labels, overdue highlighting and row actions (view, complete/reopen, edit, delete).

![TaskFlow My Tasks page](docs/screenshots/05-my-tasks.png)

### Task Details — `docs/screenshots/06-task-details.png`

The overdue "Renew gym membership" task showing badges, description, the status workflow control, deadline metadata and edit/complete/delete actions.

![TaskFlow Task Details page](docs/screenshots/06-task-details.png)

### Profile & Settings — `docs/screenshots/07-profile.png`

Profile information, password change form and session/logout card.

![TaskFlow Profile & Settings page](docs/screenshots/07-profile.png)

> Not captured: the stacked mobile card list (viewport < 768 px), the navigation drawer open state, modals, toast states and the 404 page. Those states exist in the code and most were exercised functionally (dialogs, toasts) but are not illustrated here.

---

## 13. Testing Documentation

Everything below was actually executed on the development machine on 18 December 2026. No result is projected or assumed.

### Automated backend integration tests — **48/48 passing**

```bash
cd server
npm test
```

- Runner: Node's built-in `node:test` (`node --test --test-concurrency=1 tests/*.test.js`) with Supertest against the real Express app.
- Database: a real local MongoDB instance using the dedicated `taskflow_test` database, dropped before and after the run.
- Last result: **tests 48 · pass 48 · fail 0 · suites 7** (≈ 2.5 s).

| Suite | What it verifies |
| --- | --- |
| Authentication | Registration (201, hashed password in DB, no password in response), duplicate email, validation failures, login success/failure, `/auth/me`, protected-route rejection without/with bad tokens. |
| Tasks CRUD, search, filters and sorting | Create with defaults and full payload, read, update (including clearing/setting `dueDate`), delete, 404 after delete, invalid ids, validation errors, unauthenticated access rejected; search by title (case-insensitive, regex characters treated literally), status/priority/category filters, combined filters, sorting fields and orders, pagination metadata and page boundaries. |
| Multi-user isolation | A second user cannot read, update, delete or change the status of another user's task (all return 404) and cannot see it in lists. |
| Dashboard statistics | Counts by status, overdue rule, completion rate, recent tasks order/limit, upcoming deadlines window/order/limit, priority breakdown, empty-account values. |
| Profile & password | Get/update profile, validation, duplicate email conflict, wrong current password rejected, password actually re-hashed and old password no longer works. |
| Deadline sorting | Unscheduled tasks are placed last for both ascending and descending due-date sorting (regression tests added after a bug found during UI verification). |
| API error handling & persistence | Unknown routes 404, malformed JSON 400, and a fresh query confirming tasks are really persisted in MongoDB. |

### Linting and build

| Command | Location | Result |
| --- | --- | --- |
| `npm run lint` | `server/` | **Pass** — 0 errors, 0 warnings (ESLint 9 flat config). |
| `npm run lint` | `client/` | **Pass** — 0 errors, 0 warnings (React hooks, JSX usage and refresh rules configured). |
| `npm run build` | `client/` | **Success** — 134 modules transformed; `index.html` 1.44 kB (gzip 0.75 kB); CSS 35.61 kB (gzip 6.95 kB); JS 311.04 kB (gzip 98.30 kB). |

### Browser end-to-end verification (Chromium, running app)

Driven through the OpenCode in-app browser against the running Vite dev server, Express API and local MongoDB. The table lists every flow that was executed and what was observed.

| Area | Flow executed | Observed result |
| --- | --- | --- |
| Registration | Registered `jordan.e2e.20261218@taskflow.dev` ("Jordan Lee") through the Register form | Redirected to `/dashboard`; empty states rendered; toast "Account created. Welcome to TaskFlow!". |
| Register validation | Submitted empty form, then invalid values (1-char name, `bad@`, 3-char password, mismatched confirmation) | Client-side errors shown for each field; stayed on `/register`; no account/token created. |
| Login validation | Submitted empty form, then wrong password | Field errors for empty fields; "Invalid email or password" alert for wrong password; stayed on `/login`. |
| Login & redirect | Signed in with the correct password after first requesting `/tasks` while logged out | Redirected back to the originally requested `/tasks`; when logged out and signing in from a fresh `/login`, lands on `/dashboard`. |
| Route guards | Visited `/dashboard` and `/tasks` logged out; visited `/login` and `/register` while signed in | Logged out → redirected to `/login`; signed in → redirected to `/dashboard`. |
| Session persistence | Full page reload while signed in (on `/tasks` and `/profile`) | Session restored via `GET /api/auth/me`; still signed in. |
| Profile | Saved with no changes; cleared name + invalid email; renamed to "Jordan A. Lee"; restored "Jordan Lee" | Info toast "You have no unsaved profile changes"; inline errors "Name is required" / "Enter a valid email address"; heading updated + toast "Profile updated successfully" for both real updates. |
| Password change | Client validation (short new password, mismatch); wrong current password; correct current → new password | Inline validation errors; "Current password is incorrect" alert **without** being logged out; success toast "Password changed successfully" and fields cleared. Login with the old password was rejected and login with the new password succeeded. |
| Logout | Clicked "Log out" on Profile | Redirected to `/login`, token removed, toast "You have been logged out". |
| Task creation | Created 9 tasks through the "New task" modal with varied categories, priorities, statuses, due dates (future, overdue, none) and descriptions | Each created, toast "Task created successfully", list refreshed; 8 per page with pagination "Showing 1–8 of 9 tasks". |
| Edit | Edited "Renew gym membership" (priority → High, new description) from the row Edit action | Modal pre-filled with existing values; after save the row showed the new priority and description; toast "Task updated successfully". |
| Quick complete / reopen | Used the row action on "Book dentist appointment" to mark completed, then reopened it | Row changed to Completed, then back to Pending; toasts "Task marked as completed" / "Task reopened as pending". |
| Delete | Deleted "Prepare Q1 product roadmap" from page 2 with the confirmation dialog | Dialog showed the task title; after confirming, toast "Task deleted successfully", page stepped back to page 1, "Showing 1–8 of 8 tasks". |
| Search | Typed `roadmap` in the search box | Debounced request returned only "Prepare Q1 product roadmap"; "Clear filters" restored the full list. |
| Filters | Status = Completed; Priority = High | Completed → 2 tasks; High → 2 tasks; clearing restored all 8. |
| Sorting | Sort by Due date descending, then ascending, then cleared | Descending: latest deadline first, unscheduled tasks last; ascending: earliest/overdue first, unscheduled tasks last; clearing restored newest-created first. |
| Pagination | Clicked Next page then returned by deleting the only page-2 task | Page 2 showed "Showing 9–9 of 9 tasks" with the oldest task; after deletion the UI returned to page 1. |
| Task Details | Opened "Renew gym membership"; switched status to In Progress, then back to Pending | Badges (Pending, High, Health, Overdue), description and dates rendered; each status change updated the page with toasts "Task moved to In Progress" / "Task moved to Pending". Navigating from the scrolled list now opens the page at the top. |
| Dashboard | Loaded `/dashboard` after the tasks were created | Showed Total 8, Pending 4, In progress 2, Completed 2, Overdue 1, 25%, the 5 recent tasks, 4 upcoming deadlines and priority bars 2 / 2 / 4 — matching the API's `/api/dashboard/stats` response. |
| Task Details error state | *(not triggered in browser)* | Covered indirectly by API tests: foreign/missing tasks return 404. |

**Console check:** no uncaught JavaScript errors or unhandled promise rejections were observed in any flow above. Two non-error console notes were seen:

- React Router v6 logs development-only future-flag warnings (`v7_startTransition`, `v7_relativeSplatPath`) from the library itself.
- During the intentional wrong-current-password test, Chromium logged `Failed to load resource: the server responded with a status of 401 (Unauthorized)` for `/api/users/change-password` — the expected browser network log for the deliberate 401, which the UI handled with an inline alert.

### Defects found during verification and fixed

| # | Issue found | Fix |
| --- | --- | --- |
| 1 | Sorting by due date ascending put tasks **without** a due date first (null ranked as earliest). | Deadline sorting now uses an aggregation that always places unscheduled tasks last; two regression integration tests added; UI retested in both directions. |
| 2 | Toast notifications at the top-right overlapped the "New task" shortcut in the top bar at mid-sized widths, blocking clicks in the test. | Moved the toast stack to the bottom-right. |
| 3 | A wrong current password returns `401`, which the global Axios interceptor treated as an expired session and logged the user out. | Exempted form-handled endpoints (`/auth/login`, `/auth/register`, `/users/change-password`) from the global 401 session-expiry handler; retested wrong and correct password flows. |
| 4 | At ~800 px wide the task table clipped the Actions column, the sort select label was truncated, and date cells wrapped awkwardly. | Made the title column flexible, show the Created column only at `xl`, kept badges/dates non-wrapping, and rearranged the filter controls into a balanced grid below `xl`. Retested in browser; the table now fits without horizontal scrolling at 800 px. |
| 5 | Opening a task from a scrolled list kept the list's scroll offset, placing the status buttons under the sticky top bar. | Added a `ScrollToTop` component on route change; verified the details page opens at `scrollY = 0`. |
| 6 | Client lint reported false "unused variable" errors for JSX-only imports, and `Button.jsx` produced fast-refresh warnings for exporting helper functions. | Added `eslint-plugin-react` with `react/jsx-uses-vars`, and moved the shared button class helpers to `utils/buttonStyles.js`; client lint now passes with 0 warnings. |

### What was **not** verified

- No automated frontend unit/component/E2E test suite is checked in; the browser verification above was scripted and observed interactively during this session and is documented here rather than stored as a Playwright/Cypress suite.
- The stacked mobile card layout (< 768 px), the mobile navigation drawer, a real touch device, and browsers other than Chromium were not exercised.
- Accessibility was implemented deliberately (labels, roles, focus styles, aria attributes) but no formal audit (e.g., axe/Lighthouse) was run in this session.
- Production deployment (HTTPS hosting, Atlas, reverse proxy) was not performed; only the production client build was executed.

---

## 14. Known Limitations

- **Token storage:** JWTs live in `localStorage`, which is simple but readable by any injected script (XSS). HttpOnly, `SameSite` cookies with CSRF protection would be more robust.
- **No token revocation or refresh:** changing a password does not invalidate JWTs already issued; there are no refresh tokens, rotation or server-side session list.
- **No rate limiting / lockout:** repeated login attempts or password guesses are not throttled, and there is no CAPTCHA.
- **No email verification or password reset:** a forgotten password currently cannot be recovered through the app.
- **Single-user workspace:** tasks are private to one account; there is no sharing, assignment, comments or team collaboration.
- **No reminders or notifications:** "upcoming deadlines" is a read-only dashboard list; no emails or push notifications are sent.
- **Fixed categories and simple search:** categories are a fixed seven-value enum and search matches task titles only (not descriptions or categories).
- **Date semantics:** due dates are date-only in practice — the client submits local end-of-day (23:59) and overdue/upcoming calculations use the server's local start of day, so server and client time zones can shift day boundaries.
- **UI page size fixed at 8:** the API allows `limit` up to 100, but the list page always requests 8 per page.
- **No real-time updates:** two open tabs do not sync until reloaded; changes in one tab are not pushed to another.
- **Rollup WASM alias:** `@rollup/wasm-node` is used because of the machine's Application Control policy, which makes production builds slightly slower than the native binary. Revert the alias on unrestricted machines if desired.
- **Screenshot viewport:** screenshots were taken at 800 px width, so the desktop sidebar and the `xl` Created column are not shown in them.
- **No deployment configuration:** no Dockerfile, CI pipeline or hosting manifest is included; the app is run locally as described in section 10.

---

## 15. Code0 Experience

**No Code0 tooling was used to build TaskFlow.** No Code0 extension, CLI or service was available in this environment or invoked at any point, so there is no Code0 session, prompt list or generated output to describe. Nothing in `CODE0_USAGE.md` is fabricated to imply otherwise.

For transparency, the work was instead carried out with the help of an **AI coding agent (OpenCode, running DeepSeek V4.1 Flash)** which scaffolded files, implemented the application and tests from the assessment brief, ran commands (lint, tests, build, real-MongoDB integration tests) and drove the in-app browser for the end-to-end checks summarised in section 13. The agent also found and fixed the defects listed there. All claims in this README correspond to commands that were actually run and outputs that were actually observed; the detailed, honest breakdown is in [`CODE0_USAGE.md`](./CODE0_USAGE.md).

If Code0 is used on this project later (for example in VS Code), record the real prompts, outputs and which changes were independently verified in `CODE0_USAGE.md` at that time.

---

## 16. Future Improvements

1. **Stronger auth:** move tokens to HttpOnly, Secure, `SameSite` cookies; add refresh-token rotation, logout/revocation and session management.
2. **Abuse protection:** rate limiting on auth and write endpoints, account lockout/backoff, stronger password policy.
3. **Account recovery:** email verification, forgot/reset-password flow, and email change confirmation.
4. **Automated frontend tests & CI:** Vitest + React Testing Library for components, Playwright for the flows verified manually here, plus a GitHub Actions workflow running lint, tests and build on every push.
5. **Richer task model:** tags, subtasks/checklists, attachments, recurring tasks, notes, reminders (email/push) and calendar view.
6. **Productivity views:** Kanban board with drag-and-drop, bulk actions, saved filters, keyboard shortcuts and quick-add.
7. **Collaboration:** shared workspaces, assigned tasks, comments and activity history.
8. **Offline/PWA:** installable app, background sync and optimistic updates.
9. **Accessibility & polish:** formal accessibility audit, focus trapping inside modals, dark mode and internationalisation.
10. **Performance & deployment:** Docker Compose for app + MongoDB, Atlas for production, caching for dashboard aggregates, pagination controls with page-size selection, and error monitoring.

---

*Built for the Frigga Cloud Labs internship assessment. See [CODE0_USAGE.md](./CODE0_USAGE.md) for the honest record of AI assistance used during development.*
