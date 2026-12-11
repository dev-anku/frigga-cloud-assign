# ROADMAP

Progress tracker for **JobTrail**. Update this file as work moves between phases.

**Overall progress:** 12 / 14 phases complete (~86%)

Legend: `[x]` done · `[~]` in progress · `[ ]` pending

## Phase 1 — Scaffold `[x]`

- [x] Vite + React + Tailwind client
- [x] Express server with `/api/health`
- [x] MongoDB connection helper
- [x] Central error handling + 404 middleware
- [x] Consistent API response shape
- [x] ESLint, Prettier, EditorConfig
- [x] `.env.example` files
- [x] API smoke tests
- [x] AGENTS.md, ROADMAP.md, README.md

## Phase 2 — Authentication (backend) `[x]`

- [x] `User` model (unique email, hashed password, timestamps)
- [x] `POST /api/auth/register`
- [x] `POST /api/auth/login`
- [x] `GET /api/auth/me`
- [x] JWT signing/verification utilities
- [x] `protect` middleware
- [x] Zod validation for auth inputs
- [x] Tests: register, login, duplicate email, invalid credentials, protected route

## Phase 3 — Applications CRUD (backend) `[x]`

- [x] `Application` model + indexes
- [x] Create, list, get, update, delete endpoints
- [x] Ownership guards on every operation
- [x] Validation for create/update payloads
- [x] Tests incl. cross-user access isolation

## Phase 4 — Status pipeline `[x]`

- [x] Allowed status transitions map
- [x] `PATCH /api/applications/:id/status`
- [x] Append-only `statusHistory`
- [x] Reject invalid transitions
- [x] Tests for valid/invalid transitions and history

## Phase 5 — Query: search, filter, sort, pagination `[x]`

- [x] Search by company/role
- [x] Filter by status
- [x] Sort by allowed fields
- [x] Server-side pagination with `meta`
- [x] Tests for each query option

## Phase 6 — Dashboard aggregation `[x]`

- [x] `GET /api/dashboard/summary` (counts by status)
- [x] `GET /api/dashboard/activity` (applications per week)
- [x] `GET /api/dashboard/followups` (upcoming + overdue)
- [x] Tests for aggregation results

## Phase 7 — Frontend foundation `[x]`

- [x] React Router setup
- [x] `AuthProvider` + token persistence
- [x] API client with auth header + 401 handling
- [x] `ProtectedRoute`
- [x] Shared layout (nav/sidebar)
- [x] TanStack Query setup

## Phase 8 — Auth UI `[x]`

- [x] Login page
- [x] Register page
- [x] Form validation + error display
- [x] Redirect after auth

## Phase 9 — Applications UI `[x]`

- [x] Applications list (table/cards)
- [x] Search, status filter, sort, pagination controls
- [x] Create/edit form (modal or page)
- [x] Delete with confirmation
- [x] Empty/loading/error states

## Phase 10 — Application detail + timeline `[x]`

- [x] Detail drawer (list row opens the right-side drawer)
- [x] Status history timeline
- [x] Status change control
- [x] Edit/delete actions

## Phase 11 — Dashboard UI `[x]`

- [x] Status breakdown cards
- [x] Weekly activity chart
- [x] Upcoming/overdue follow-up list

## Phase 12 — Polish `[x]`

- [x] Toast notifications
- [x] Global error/loading handling
- [x] Responsive layout pass
- [x] Accessibility basics (labels, focus states)
- [x] Consistent design system tweaks

## Phase 13 — Testing `[~]`

- [x] Backend integration suite complete
- [x] Key frontend component tests (applications, detail drawer, dashboard, status trail)
- [ ] Manual test checklist documented
- [ ] Bug fixes from testing

## Phase 14 — Docs, seed & final review `[ ]`

- [ ] Seed script with demo data
- [ ] README screenshots/demo
- [ ] Known limitations documented
- [ ] Final lint/build/test pass
- [ ] Public GitHub repository ready

## Pending / backlog

- [ ] Optional: E2E test with Playwright
- [ ] Optional: deployment guide (Render/Vercel/Atlas)
- [ ] Optional: CSV export of applications
