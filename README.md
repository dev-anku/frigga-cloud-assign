# JobTrail

JobTrail is a full-stack **job application tracker** built with the MERN stack. It gives job seekers a private workspace to record every application, move it through a hiring pipeline, and stay on top of follow-ups instead of juggling spreadsheets and notes.

## Problem

Job hunting means applying to many companies across job boards and emails. Candidates lose track of where they applied, what stage each application reached, and when to follow up. Missed follow-ups and forgotten interviews cost real opportunities.

## Solution

JobTrail stores each application with its key details and lets users move it through:

```
Wishlist → Applied → Interview → Offer → Rejected
```

Status changes are recorded in an append-only history, and a dashboard summarizes activity and upcoming follow-ups.

## Features

- **Private account and profile** — Register, sign in, review your profile, and log out. Each account has its own workspace, and only the signed-in user can view or change that user's applications.
- **Application tracking** — Add each role with its company, position, status, applied date, location, job link, salary range, follow-up date, and notes.
- **Hiring pipeline** — Move an application through Wishlist, Applied, Interview, Offer, and Rejected. Only valid next steps are offered, and every change is recorded in a dated history.
- **Search and organisation** — Search by company or role, filter by status, sort the list, and page through larger collections.
- **Application details** — Open any application to review its full details and history, edit its fields, update its status, or delete it with confirmation.
- **Follow-up planning** — Assign a follow-up date and see overdue and upcoming follow-ups on the dashboard.
- **Dashboard insights** — See total applications, active roles, interviews, offers, pipeline breakdown, eight-week activity, interview reach rate, and offer rate.
- **Responsive workspace** — Use the application table on desktop and a card layout on mobile, with labelled controls and keyboard-friendly navigation.
- **Demo workspace** — Load 17 sample applications covering every pipeline stage to explore the app immediately.
- **Clear feedback** — Forms show inline validation, actions report success or failure, and failed status changes roll back cleanly.

## Technologies

| Layer         | Technology                                                                         |
| ------------- | ---------------------------------------------------------------------------------- |
| Frontend      | React, Vite, Tailwind CSS v4, React Router, TanStack Query, react-hook-form, Zod   |
| Backend       | Node.js, Express, MongoDB, Mongoose, Zod, JWT, bcryptjs                            |
| Tooling       | ESLint, Prettier, Vitest, Testing Library, jsdom, Supertest, mongodb-memory-server |
| AI assistance | [Code0](https://www.frigga.cloud/codezero)                                         |

## Architecture

```
React (Vite)  ──HTTP/JSON──▶  Express API  ──Mongoose──▶  MongoDB
```

Request flow inside the API:

```
route → controller → service → model
                 ↘ validation (Zod)
                 ↘ ApiError → error middleware → JSON response
```

### API overview

| Method   | Endpoint                       | Description                              |
| -------- | ------------------------------ | ---------------------------------------- |
| `GET`    | `/api/health`                  | Service and database status              |
| `POST`   | `/api/auth/register`           | Create an account, returns a JWT         |
| `POST`   | `/api/auth/login`              | Authenticate, returns a JWT              |
| `GET`    | `/api/auth/me`                 | Current user (requires bearer JWT)       |
| `GET`    | `/api/applications`            | List the user's applications             |
| `POST`   | `/api/applications`            | Create an application                    |
| `GET`    | `/api/applications/:id`        | Get one application                      |
| `PATCH`  | `/api/applications/:id`        | Update editable fields                   |
| `DELETE` | `/api/applications/:id`        | Delete an application                    |
| `PATCH`  | `/api/applications/:id/status` | Move an application through the pipeline |
| `GET`    | `/api/dashboard/summary`       | Counts by status and total               |
| `GET`    | `/api/dashboard/activity`      | Applications created per week            |
| `GET`    | `/api/dashboard/followups`     | Upcoming and overdue follow-ups          |

All `/api/applications` and `/api/dashboard` routes require `Authorization: Bearer <token>` and operate only on the authenticated user's data.

`GET /api/applications` supports:

| Query    | Example            | Notes                                                                                                           |
| -------- | ------------------ | --------------------------------------------------------------------------------------------------------------- |
| `page`   | `?page=2`          | Default `1`                                                                                                     |
| `limit`  | `?limit=20`        | Default `10`, max `100`                                                                                         |
| `search` | `?search=acme`     | Case-insensitive match on company or role                                                                       |
| `status` | `?status=applied`  | One of the pipeline statuses                                                                                    |
| `sort`   | `?sort=-createdAt` | `createdAt`, `updatedAt`, `company`, `role`, `status`, `appliedDate`, `followUpDate`; prefix `-` for descending |

The list response includes `meta: { page, limit, total, totalPages }`. `GET /api/dashboard/activity` accepts `?weeks=8` (1–26). `GET /api/dashboard/followups` returns up to 10 items per group plus `totals: { overdue, upcoming }` for the full counts.

Status transitions: `wishlist → applied → interview → offer → rejected`, with `applied → offer`, `interview → rejected`, and other forward/rejection combinations allowed per the central transition map. `rejected` is terminal. `PATCH /api/applications/:id` rejects `status`; use the dedicated `/status` endpoint. Date-only fields are normalized to UTC midnight.

All core endpoints are implemented and covered by the automated suites.

### Project structure

```
frigga-cloud-assign/
├─ client/
│  ├─ src/
│  │  ├─ api/          # HTTP client and endpoint functions
│  │  ├─ components/   # shared UI components
│  │  ├─ context/      # auth and app-wide state
│  │  ├─ features/     # feature modules (auth, applications, dashboard)
│  │  ├─ hooks/        # custom hooks
│  │  ├─ lib/          # validators, formatters, constants
│  │  ├─ pages/        # route pages
│  │  ├─ routes/       # router and protected routes
│  │  └─ test/         # Vitest setup and render helpers
├─ server/
│  ├─ src/
│  │  ├─ config/       # environment and database config
│  │  ├─ controllers/  # request handlers
│  │  ├─ middleware/   # auth, validation, error handling
│  │  ├─ models/       # Mongoose schemas
│  │  ├─ routes/       # API routes
│  │  ├─ scripts/      # demo data seed
│  │  ├─ services/     # business logic
│  │  ├─ utils/        # ApiError, asyncHandler, helpers
│  │  ├─ validators/   # Zod schemas
│  │  ├─ app.js
│  │  └─ server.js
│  └─ tests/           # API integration tests
├─ docs/
│  └─ screenshots/     # README screenshots
├─ AGENTS.md
├─ DESIGN.md
├─ ROADMAP.md
├─ TESTING.md
└─ README.md
```

### API response shape

Success:

```json
{ "success": true, "message": "Optional message", "data": {} }
```

Error:

```json
{
  "success": false,
  "message": "Something went wrong",
  "errors": [{ "field": "email", "message": "Invalid email" }]
}
```

## Prerequisites

- **Node.js** 20+ and npm
- **MongoDB** 7+ running locally (or a MongoDB Atlas connection string)

## Setup and installation

### 1. Clone and install

```bash
git clone https://github.com/dev-anku/frigga-cloud-assign.git
cd frigga-cloud-assign
npm run install:all
```

`install:all` installs root tooling plus `client` and `server` dependencies.

### 2. Configure environment

```bash
cp server/.env.example server/.env
```

Edit `server/.env` and set a real `JWT_SECRET`.

Client config is optional; the Vite dev server proxies `/api` to the API, so no `.env` is needed for local development. To override the API URL:

```bash
cp client/.env.example client/.env
```

## Environment variables

### Server (`server/.env`)

| Variable         | Default                              | Description                                      |
| ---------------- | ------------------------------------ | ------------------------------------------------ |
| `NODE_ENV`       | `development`                        | Runtime mode                                     |
| `PORT`           | `5000`                               | API port                                         |
| `MONGO_URI`      | `mongodb://127.0.0.1:27017/jobtrail` | MongoDB connection string                        |
| `CLIENT_ORIGIN`  | `http://localhost:5173`              | Allowed CORS origin                              |
| `JWT_SECRET`     | dev fallback                         | Token signing secret; **required** in production |
| `JWT_EXPIRES_IN` | `7d`                                 | Token lifetime                                   |

### Client (`client/.env`, optional)

| Variable       | Default | Description                                             |
| -------------- | ------- | ------------------------------------------------------- |
| `VITE_API_URL` | `/api`  | API base URL; proxied by Vite during local development. |

## Running the application

### Local development

```bash
# Start MongoDB locally first, then:
npm run dev
```

- Client: http://localhost:5173
- API: http://localhost:5000
- Health check: http://localhost:5000/api/health

Run one side only:

```bash
npm run dev:server
npm run dev:client
```

### Demo data

With MongoDB running, load the demo account and 17 sample applications:

```bash
npm run seed
```

Log in with:

```
Email:    demo@jobtrail.dev
Password: demo12345
```

The seed is safe to rerun. It resets only the demo account's records and never touches other users. The script lives in `server/src/scripts/seed.js` and covers every pipeline stage, overdue and upcoming follow-ups, varied activity across eight weeks, and fully populated optional fields.

### Production build

```bash
npm run build          # builds client into client/dist
npm start              # runs the API from server/
```

## Testing

```bash
npm test               # backend + frontend suites
npm run test:server    # Vitest + Supertest
npm run test:client    # Vitest + Testing Library (jsdom)
npm run lint           # ESLint
npm run format:check   # Prettier check
```

Backend tests cover the health endpoint, the 404 error shape, the full auth flow, application CRUD with cross-user ownership isolation, status transitions/history, date normalization, search/filter/sort/pagination, follow-up totals, dashboard aggregation, and the idempotent demo seed. They use `mongodb-memory-server`, so no local database is needed.

Frontend tests cover session cache clearing, URL-preserving redirects, the status trail and status menu, the app shell skip link, the applications list (search/URL sync, filters, pagination, create/edit/delete, drawer, status changes), and the dashboard (overview stats, follow-ups, pipeline links, activity summary, rates, navigation). API modules are mocked at the boundary with Testing Library and jsdom.

The completed manual browser checklist, expected outcomes, environment matrix, and defect log live in [TESTING.md](./TESTING.md).

## Screenshots

| Dashboard                                                                                                       | Applications                                                                                    |
| --------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| ![Dashboard with stats, follow-ups, activity, and pipeline](docs/screenshots/dashboard.png)                     | ![Applications table with search, filters, and status menus](docs/screenshots/applications.png) |
| **Application drawer**                                                                                          | **Login**                                                                                       |
| ![Application drawer with progress trail, details, notes, and history](docs/screenshots/application-drawer.png) | ![Login screen](docs/screenshots/login.png)                                                     |
| **Mobile dashboard**                                                                                            | **Mobile applications**                                                                         |
| ![Mobile dashboard with stacked stat cards and tab bar](docs/screenshots/dashboard-mobile.png)                  | ![Mobile applications list as cards](docs/screenshots/applications-mobile.png)                  |

## Development with Code0

[Code0](https://www.frigga.cloud/codezero) was used as an AI development assistant for codebase exploration, feature tracing, implementation guidance, and debugging through its connected coding agent. I reviewed the changes, ran tests, and manually verified functionality before accepting them.

1. **Application understanding** — Used Code0's Code Graph and Feature Mapping to trace route → controller → service → model flows and JWT ownership checks. Independently verified authentication and cross-user isolation.
2. **Component development** — Used its coding agent to develop the applications toolbar, status controls, and detail drawer. Verified responsive behaviour using React Testing Library and manual browser checks.
3. **API development** — Used Code0 to guide implementation of CRUD and status endpoints, Zod validation, and consistent error responses. Verified API contracts and ownership checks using Supertest.
4. **Database integration** — Used Code0 to investigate Mongoose models, indexes, and aggregation queries for dashboard metrics. Verified results against seeded data using the in-memory database test suite.
5. **Debugging and testing** — Used its agent-assisted workflow to investigate session caching, redirects, date sorting, and seed idempotency. Added regression tests and reran the full suites, with **64 backend and 37 frontend tests passing**.

## Known limitations

- A new application's status is chosen during creation. After that, it can only move through valid pipeline transitions or be marked as rejected.
- Follow-up reminders appear inside JobTrail only; there are no email or browser notifications.
- Weekly activity is grouped by when an application was added in UTC, not by its applied date.
- Sessions expire after the configured token lifetime; there is no refresh token or automatic renewal.
- Authentication endpoints do not yet have rate limiting.
- Dashboard follow-up lists show up to 10 items per group, while the totals count every overdue and upcoming follow-up.

## Roadmap

See [ROADMAP.md](./ROADMAP.md) for the phase-by-phase plan and progress.

## License

This project is built for a Software Developer Intern assignment at Frigga Cloud.
