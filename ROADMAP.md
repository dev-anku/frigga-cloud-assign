# ROADMAP

Progress tracker for **JobTrail**. Update this file as work moves between phases.

**Overall progress:** 2 / 14 phases complete (~14%)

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

## Phase 3 — Applications CRUD (backend) `[ ]`

- [ ] `Application` model + indexes
- [ ] Create, list, get, update, delete endpoints
- [ ] Ownership guards on every operation
- [ ] Validation for create/update payloads
- [ ] Tests incl. cross-user access isolation

## Phase 4 — Status pipeline `[ ]`

- [ ] Allowed status transitions map
- [ ] `PATCH /api/applications/:id/status`
- [ ] Append-only `statusHistory`
- [ ] Reject invalid transitions
- [ ] Tests for valid/invalid transitions and history

## Phase 5 — Query: search, filter, sort, pagination `[ ]`

- [ ] Search by company/role
- [ ] Filter by status
- [ ] Sort by allowed fields
- [ ] Server-side pagination with `meta`
- [ ] Tests for each query option

## Phase 6 — Dashboard aggregation `[ ]`

- [ ] `GET /api/dashboard/summary` (counts by status)
- [ ] `GET /api/dashboard/activity` (applications per week)
- [ ] `GET /api/dashboard/followups` (upcoming + overdue)
- [ ] Tests for aggregation results

## Phase 7 — Frontend foundation `[ ]`

- [ ] React Router setup
- [ ] `AuthProvider` + token persistence
- [ ] API client with auth header + 401 handling
- [ ] `ProtectedRoute`
- [ ] Shared layout (nav/sidebar)
- [ ] TanStack Query setup

## Phase 8 — Auth UI `[ ]`

- [ ] Login page
- [ ] Register page
- [ ] Form validation + error display
- [ ] Redirect after auth

## Phase 9 — Applications UI `[ ]`

- [ ] Applications list (table/cards)
- [ ] Search, status filter, sort, pagination controls
- [ ] Create/edit form (modal or page)
- [ ] Delete with confirmation
- [ ] Empty/loading/error states

## Phase 10 — Application detail + timeline `[ ]`

- [ ] Detail page
- [ ] Status history timeline
- [ ] Status change control
- [ ] Edit/delete actions

## Phase 11 — Dashboard UI `[ ]`

- [ ] Status breakdown cards
- [ ] Weekly activity chart
- [ ] Upcoming/overdue follow-up list

## Phase 12 — Polish `[ ]`

- [ ] Toast notifications
- [ ] Global error/loading handling
- [ ] Responsive layout pass
- [ ] Accessibility basics (labels, focus states)
- [ ] Consistent design system tweaks

## Phase 13 — Testing `[ ]`

- [ ] Backend integration suite complete
- [ ] Key frontend component tests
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
