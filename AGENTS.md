# AGENTS.md

Guidance for AI agents and contributors working in this repository. Read this before making changes.

## Project

**JobTrail** is a MERN job application tracker. Users register/login, manage job applications through a hiring pipeline (Wishlist → Applied → Interview → Offer → Rejected) with status history, and view dashboard insights and follow-ups.

## Tech stack

| Layer    | Technology                                                                                       |
| -------- | ------------------------------------------------------------------------------------------------ |
| Frontend | React (JS/JSX), Vite, Tailwind CSS v4, React Router, TanStack Query, react-hook-form + Zod       |
| Backend  | Node.js, Express, MongoDB, Mongoose, Zod, JWT, bcryptjs                                          |
| Tooling  | ESLint (flat config), Prettier, Vitest, Testing Library, jsdom, Supertest, mongodb-memory-server |

## Repository layout

```
client/  React app (Vite). src/api, components, context, features, hooks, lib, pages, routes
server/  Express API. src/config, controllers, middleware, models, routes, scripts, services, utils, validators
server/tests  API integration tests
```

## Commands

| Task                   | Command               |
| ---------------------- | --------------------- |
| Install everything     | `npm run install:all` |
| Run dev (API + client) | `npm run dev`         |
| Run API only           | `npm run dev:server`  |
| Run client only        | `npm run dev:client`  |
| Seed demo data         | `npm run seed`        |
| Lint                   | `npm run lint`        |
| Auto-fix lint          | `npm run lint:fix`    |
| Format                 | `npm run format`      |
| Test (both)            | `npm test`            |
| Test backend           | `npm run test:server` |
| Test frontend          | `npm run test:client` |
| Build client           | `npm run build`       |

## Coding standards

- Use **ES modules** (`import`/`export`) everywhere. No CommonJS.
- Prettier is the source of truth: single quotes, semicolons, trailing commas, 100-char width.
- ESLint must pass. Prefix intentionally unused arguments with `_` (e.g. `_req`).
- React components: PascalCase in `.jsx`. Modules/functions: camelCase in `.js`.
- Prefer small, single-purpose functions and early returns. Avoid deep nesting.
- Do **not** add comments unless they explain non-obvious intent. Code should be self-documenting.
- Never commit secrets. `.env` files are gitignored; update `.env.example` instead.

## Architecture rules

- **Layering:** route → controller → service → model. Keep controllers thin; put business logic in services.
- Mount all API routers under `server/src/routes/index.js` with the `/api` prefix.
- **Consistent response shape:**
  - Success: `{ "success": true, "message"?: string, "data"?: any }`
  - Error: `{ "success": false, "message": string, "errors"?: { field, message }[] }`
- Use `ApiError` + `asyncHandler`; never leak raw stack traces or send ad-hoc 500s.
- **Ownership:** every application read/write must filter by the authenticated `userId`. Never trust an id from the client alone.
- **Validation:** validate all input at the boundary with Zod before it reaches services or models. Use `validate` for bodies and `validateQuery` for query strings (it sets `req.validatedQuery`; Express 5 `req.query` is read-only).
- **State machine:** status transitions are validated centrally (`server/src/utils/constants.js`); `statusHistory` is append-only.
- **Auth:** `protect` middleware verifies the bearer JWT, loads the user, and sets `req.user`. Use `req.user._id` for ownership. Never return `passwordHash`.
- Add MongoDB indexes for the fields used by filters/sorts (e.g. `{ userId, status }`, `{ userId, followUpDate }`).

## Frontend conventions

- Follow `DESIGN.md`. Use the Tailwind tokens (`text-ink`, `bg-paper`, `rounded-panel`, status colors) instead of hard-coded colors or ad-hoc shadows.
- Server state flows through TanStack Query and the endpoint helpers in `client/src/api/`. Do not call `fetch` from components.
- Auth and session state live in `AuthProvider` / `useAuth`. Read and write the JWT only through `lib/token.js`; never touch `localStorage` elsewhere.
- `apiRequest` attaches the bearer token and emits `jobtrail:unauthorized` on a 401; the provider clears the session and cached queries, then redirects to login. Logout and failed session bootstrap also clear the TanStack Query cache.
- Keep pages thin. Reusable controls belong in `components/ui`, layout pieces in `components/layout`, and feature-specific pieces in `features/<feature>`.
- Status labels, colors, and allowed transitions live in `lib/status.js`; do not duplicate the transition map in components.
- Application list filters, search, sort, page, and the open drawer live in the URL. Change them through `useApplicationFilters`, not local component state.
- Date-only fields (`appliedDate`, `followUpDate`) are UTC midnight values. Format and compare them with the helpers in `lib/format.js`.
- Status changes are optimistic via `features/applications/useStatusMutation.js`; invalidate list, detail, and dashboard queries after settling.
- Show status as a text badge, never color alone. Use `StatusMenu` in lists and `StatusActions` in the drawer so only valid next stages are named.
- The application form shows status only on create. After creation, status changes only through the labelled status controls.
- Dashboard metrics are derived in `features/dashboard/` from the summary, activity, and follow-up endpoints; do not add duplicate backend endpoints for display-only numbers.
- Protected pages are lazy-loaded in `routes/AppRoutes.jsx`; keep new page exports named and wrap routed content with the existing Suspense boundary.

## Testing requirements

- Every new endpoint and business rule needs tests.
- Backend tests use **Vitest + Supertest**; use **mongodb-memory-server** for DB integration tests.
- Frontend tests use **Vitest + Testing Library + jsdom**; mock API modules at the boundary and render with `client/src/test/render.jsx`.
- Required backend coverage areas: auth, ownership isolation, validation failures, status transitions, pagination/search, dashboard aggregation.
- Required frontend coverage areas: session cache clearing, redirects, list interactions, form flows, drawer/status changes, status menu transitions, dashboard stats/pipeline/activity/navigation.
- Use `TESTING.md` for the manual browser checklist and expected outcomes.
- `npm test` runs both suites; `npm run test:server` and `npm run test:client` run them separately.
- Ensure `npm test`, `npm run lint`, and `npm run build` pass before finishing any task.
- Document known limitations in `README.md`.
- Keep `npm run seed` idempotent and limited to the `demo@jobtrail.dev` account; never clear other users.

## API conventions

- Base path: `/api`.
- Auth: `Authorization: Bearer <token>`.
- Pagination: `?page=1&limit=10`; return `meta: { page, limit, total, totalPages }`.
- Sorting: `?sort=-createdAt` (leading `-` = descending).

## Environment variables

- `server/.env`: `NODE_ENV`, `PORT`, `MONGO_URI`, `CLIENT_ORIGIN`, `JWT_SECRET`, `JWT_EXPIRES_IN`.
- `client/.env`: optional `VITE_API_URL` (defaults to `/api`, proxied by Vite).
- `JWT_SECRET` is required when `NODE_ENV=production`.

## Guidance for agents

- Update `ROADMAP.md` when a phase starts or completes.
- Keep `README.md` and `.env.example` in sync with actual configuration.
- Do not introduce new dependencies without a clear need and a note in the PR/commit.
- Do not commit unless explicitly asked.
