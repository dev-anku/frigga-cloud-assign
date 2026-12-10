# AGENTS.md

Guidance for AI agents and contributors working in this repository. Read this before making changes.

## Project

**JobTrail** is a MERN job application tracker. Users register/login, manage job applications through a hiring pipeline (Wishlist → Applied → Interview → Offer → Rejected) with status history, and view dashboard insights and follow-ups.

## Tech stack

| Layer    | Technology                                                                                 |
| -------- | ------------------------------------------------------------------------------------------ |
| Frontend | React (JS/JSX), Vite, Tailwind CSS v4, React Router, TanStack Query, react-hook-form + Zod |
| Backend  | Node.js, Express, MongoDB, Mongoose, Zod, JWT, bcryptjs                                    |
| Tooling  | ESLint (flat config), Prettier, Vitest, Supertest, mongodb-memory-server                   |

## Repository layout

```
client/  React app (Vite). src/api, components, context, features, hooks, lib, pages, routes
server/  Express API. src/config, controllers, middleware, models, routes, services, utils, validators
server/tests  API integration tests
```

## Commands

| Task                   | Command               |
| ---------------------- | --------------------- |
| Install everything     | `npm run install:all` |
| Run dev (API + client) | `npm run dev`         |
| Run API only           | `npm run dev:server`  |
| Run client only        | `npm run dev:client`  |
| Lint                   | `npm run lint`        |
| Auto-fix lint          | `npm run lint:fix`    |
| Format                 | `npm run format`      |
| Test                   | `npm test`            |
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

## Testing requirements

- Every new endpoint and business rule needs tests.
- Backend tests use **Vitest + Supertest**; use **mongodb-memory-server** for DB integration tests.
- Required coverage areas: auth, ownership isolation, validation failures, status transitions, pagination/search, dashboard aggregation.
- Ensure `npm test` and `npm run lint` pass before finishing any task.
- Document known limitations in `README.md`.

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
