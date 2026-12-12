# JobTrail

JobTrail is a full-stack **job application tracker** built with the MERN stack. It gives job seekers a private workspace to record every application, move it through a hiring pipeline, and stay on top of follow-ups instead of juggling spreadsheets and notes.

> **Status:** Phase 14 complete. Deployment configuration for Cloudflare Pages, Render, and MongoDB Atlas is included; live provisioning is pending. See [ROADMAP.md](./ROADMAP.md) for the phase log.

## Problem

Job hunting means applying to many companies across job boards and emails. Candidates lose track of where they applied, what stage each application reached, and when to follow up. Missed follow-ups and forgotten interviews cost real opportunities.

## Solution

JobTrail stores each application with its key details and lets users move it through:

```
Wishlist → Applied → Interview → Offer → Rejected
```

Status changes are recorded in an append-only history, and a dashboard summarizes activity and upcoming follow-ups.

## Features

Implemented:

- Express API with a `/api/health` endpoint
- MongoDB connection helper with graceful shutdown
- JWT authentication (register, login, current user) with hashed passwords and Zod validation
- `protect` middleware that resolves the authenticated user from a bearer token
- Application CRUD (company, role, location, job link, salary range, notes, dates) with per-user ownership
- Status pipeline with validated transitions and append-only status history
- Search, filter, sort, and server-side pagination with `meta` (page, limit, total, totalPages)
- Dashboard insights via MongoDB aggregation: status breakdown, weekly activity, and follow-ups
- Centralized error handling with a consistent JSON response shape
- React + Vite + Tailwind client with a shared design system, routing, and app shell
- Auth-aware frontend: session bootstrap, protected routes, and 401 handling that returns users to the login page
- Login and register screens with inline validation, password visibility toggles, and server error mapping
- TanStack Query client for server state and `react-hot-toast` notifications
- Applications screen with debounced search, status filters, sorting, pagination, and session-stable URL state
- Desktop table / mobile card list with labelled status menus and click-through details
- Add/edit form with react-hook-form + Zod validation and server error mapping
- Detail drawer with editable fields, notes, newest-first status history, and edit/delete actions
- Status changes that name the current stage and only offer valid next steps ("Move to Interview", "Mark as rejected"), with optimistic updates, rollback, and confirmation toasts
- Dashboard with overview stat cards, grouped follow-ups, labelled pipeline percentages, 8-week activity momentum, and interview/offer rates
- Route-level code splitting with a skeleton page fallback
- Repeatable demo seed with 17 applications across every pipeline stage
- ESLint, Prettier, and backend + frontend test suites, plus a documented manual QA pass
- Free-tier deployment configuration for Cloudflare Pages, Render, and MongoDB Atlas

Optional backlog (see [ROADMAP.md](./ROADMAP.md)):

- End-to-end browser suite with Playwright
- CSV export of applications

## Technologies

| Layer    | Technology                                                                         |
| -------- | ---------------------------------------------------------------------------------- |
| Frontend | React, Vite, Tailwind CSS v4, React Router, TanStack Query, react-hook-form, Zod   |
| Backend  | Node.js, Express, MongoDB, Mongoose, Zod, JWT, bcryptjs                            |
| Tooling  | ESLint, Prettier, Vitest, Testing Library, jsdom, Supertest, mongodb-memory-server |

## Design

The UI follows the design system in [DESIGN.md](./DESIGN.md): calm neutral surfaces, a single pine accent, a five-color status scale, and a restrained type and spacing scale. Tokens are defined once as CSS variables and exposed to Tailwind v4 with `@theme` in `client/src/index.css`.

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

### Project structure

```
frigga-cloud-assign/
├─ client/
│  ├─ public/
│  │  └─ _redirects    # Cloudflare Pages SPA fallback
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
├─ render.yaml         # Render Blueprint for the API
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

| Variable       | Default | Description                                                             |
| -------------- | ------- | ----------------------------------------------------------------------- |
| `VITE_API_URL` | `/api`  | API base URL; set to the Render API URL ending in `/api` in production. |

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

## Deployment

The free-tier deployment target is:

```
Cloudflare Pages (React)  ──HTTPS/JSON──▶  Render (Express)  ──Mongoose──▶  MongoDB Atlas
```

- Cloudflare Pages serves the static Vite build and handles SPA routing.
- Render runs the existing Express API with bcrypt and JWT unchanged.
- MongoDB Atlas Free (M0) stores users and applications.
- `render.yaml` defines the API service; `client/public/_redirects` provides the Pages fallback.

### 1. Create the Atlas database

1. Create a **Free** Atlas cluster on AWS in the region closest to Render. The
   Blueprint uses `oregon`, so `us-west-2` is a good match.
2. Create a database user with read/write access to the `jobtrail` database.
3. Under **Network Access**, add the Render service's outbound IP ranges. Add your
   local IP while seeding and remove it afterward. If the ranges are unavailable,
   `0.0.0.0/0` works but is less restrictive.
4. Copy the driver connection string. Include the database name, for example
   `mongodb+srv://user:password@cluster.example.mongodb.net/jobtrail?retryWrites=true&w=majority`.

### 2. Seed the demo account

From the repository root, run the existing seed against Atlas:

```bash
MONGO_URI='mongodb+srv://.../jobtrail?...' npm run seed
```

This creates `demo@jobtrail.dev` / `demo12345` and 17 applications. The account is
public and editable; rerun the command to reset only the demo account.

### 3. Deploy the API on Render

1. Create a new **Blueprint** in Render and select this repository. Render reads
   `render.yaml` automatically.
2. The Blueprint provisions a free Node web service from `server/` with:
   - Build: `npm ci`
   - Start: `npm start`
   - Health check: `/api/health`
   - Node 22, `NODE_ENV=production`, and a generated `JWT_SECRET`
3. Provide the prompted values:
   - `MONGO_URI`: the Atlas connection string
   - `CLIENT_ORIGIN`: the Cloudflare Pages origin, without a trailing slash
4. If `jobtrail-frigga-api` is already taken, rename the service in `render.yaml`
   before creating the Blueprint. If you create the service manually, set the same
   environment variables and root directory.
5. Confirm the deploy logs show MongoDB connected and open
   `https://<render-service>.onrender.com/api/health`.

`CLIENT_ORIGIN` can be updated after Pages is deployed; redeploy the API after
changing it.

### 4. Deploy the client on Cloudflare Pages

1. Create a Pages project from the same GitHub repository.
2. Use these build settings:

   | Setting          | Value                                       |
   | ---------------- | ------------------------------------------- |
   | Root directory   | `client`                                    |
   | Framework preset | Vite                                        |
   | Build command    | `npm ci && npm run build`                   |
   | Output directory | `dist`                                      |
   | `NODE_VERSION`   | `22`                                        |
   | `VITE_API_URL`   | `https://<render-service>.onrender.com/api` |

3. `VITE_API_URL` must include `/api`. If it is omitted, the production client
   requests `/api` from Pages and the SPA fallback returns HTML instead of JSON.
4. After Pages deploys, copy its production URL (or custom domain) into Render's
   `CLIENT_ORIGIN` and redeploy the API.
5. Verify a hard refresh on `/dashboard` and `/applications` works. This depends on
   `client/public/_redirects`.

### Free-tier notes

- Render Free spins down after 15 minutes idle; the first API request can take about
  a minute while it wakes.
- Atlas Free has 512 MB of storage, about 100 operations/second, and may pause after
  30 days without a connection.
- Cloudflare Pages static hosting is free with 500 builds per month and unlimited
  static requests; only Render and Atlas usage is limited as above.
- Preview Pages deployments have different origins. Add each preview origin to
  CORS separately or use the production deployment only.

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

## API overview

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

## Screenshots

| Dashboard                                                                                                       | Applications                                                                                    |
| --------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| ![Dashboard with stats, follow-ups, activity, and pipeline](docs/screenshots/dashboard.png)                     | ![Applications table with search, filters, and status menus](docs/screenshots/applications.png) |
| **Application drawer**                                                                                          | **Login**                                                                                       |
| ![Application drawer with progress trail, details, notes, and history](docs/screenshots/application-drawer.png) | ![Login screen](docs/screenshots/login.png)                                                     |
| **Mobile dashboard**                                                                                            | **Mobile applications**                                                                         |
| ![Mobile dashboard with stacked stat cards and tab bar](docs/screenshots/dashboard-mobile.png)                  | ![Mobile applications list as cards](docs/screenshots/applications-mobile.png)                  |

## Known limitations

- Status is set when creating an application; after that it changes only through the pipeline trail, which enforces the transition map.
- Weekly activity is bucketed by `createdAt` in UTC, not by `appliedDate`.
- The activity chart is a lightweight CSS bar chart rather than a charting library.
- No refresh-token rotation; JWTs simply expire after `JWT_EXPIRES_IN`.
- No rate limiting on auth endpoints yet.
- No automated end-to-end browser suite; the completed manual browser pass and expected outcomes are documented in [TESTING.md](./TESTING.md).
- Deployment requires a Cloudflare Pages, Render, and MongoDB Atlas account; the checked-in configuration is not a live deployment by itself.
- Render Free cold starts can add about a minute to the first API request after idle.
- Atlas Free is limited to 512 MB, about 100 operations/second, and may pause after 30 days without connections.
- The seeded demo account is public and editable.
- MongoDB must be available for local runs (tests use an in-memory server).

## Roadmap

See [ROADMAP.md](./ROADMAP.md) for the phase-by-phase plan and progress.

## License

This project is built for a Software Developer Intern assignment at Frigga Cloud.
