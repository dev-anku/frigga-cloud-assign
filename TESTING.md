# JobTrail Testing and Manual QA

This document is the manual test plan for JobTrail. Automated backend and frontend suites cover the business rules and component behaviour; use this checklist for the final browser pass before a release or demo.

## Automated suites

| Command                | Scope                                          |
| ---------------------- | ---------------------------------------------- |
| `npm test`             | Backend integration + frontend component tests |
| `npm run test:server`  | Vitest + Supertest + mongodb-memory-server     |
| `npm run test:client`  | Vitest + Testing Library + jsdom               |
| `npm run lint`         | ESLint                                         |
| `npm run format:check` | Prettier                                       |
| `npm run build`        | Production client build                        |

Current full run: **64 backend tests and 37 frontend tests passing**, with lint, format check, and build passing.

## Manual QA setup

```bash
npm run install:all
cp server/.env.example server/.env
# Set a real JWT_SECRET in server/.env, and make sure MongoDB is running.
npm run dev
```

- Client: http://localhost:5173
- API: http://localhost:5000
- Health: http://localhost:5000/api/health

Use a fresh database (or a new account) so the first-use empty states can be checked. Suggested test account: `qa@example.com` / `password123`.

To load a populated account for a demo, run `npm run seed`, then log in as `demo@jobtrail.dev` / `demo12345`. The seed resets only that demo account and is safe to rerun.

### Test environments

| Environment | Values                                      |
| ----------- | ------------------------------------------- |
| Desktop     | 1440px wide, Chrome and Firefox             |
| Tablet      | 1024px wide                                 |
| Mobile      | 390px wide, responsive mode                 |
| Theme       | Light and dark (`prefers-color-scheme`)     |
| Motion      | Normal and `prefers-reduced-motion: reduce` |
| Keyboard    | Tab, Shift+Tab, Enter, Space, Escape only   |

### Suggested test data

Create at least these applications:

1. Wishlist application with no follow-up date.
2. Applied application with an overdue follow-up.
3. Interview application with a follow-up in the next 7 days.
4. Offer application with a future follow-up outside 7 days.
5. Rejected application with a follow-up date (must not appear in dashboard follow-ups).
6. Enough extra applications to exercise page 2 and the pagination controls.
7. At least one application with location, job link, salary range, and notes.

## Manual test checklist

### 1. Authentication and session

- [x] **A1** Register with valid name, email, password, and matching confirmation. Expected: account is created, user lands on the dashboard, and no password hash appears in network responses.
- [x] **A2** Submit registration with a short name, invalid email, short password, and mismatched confirmation. Expected: inline field errors appear and no request is sent.
- [x] **A3** Register with an email that already exists. Expected: a clear duplicate-email error appears; the form remains usable.
- [x] **A4** Log in with valid credentials. Expected: user lands on the dashboard.
- [x] **A5** Log in with a wrong password or unknown email. Expected: a generic invalid-credentials error, with no indication of which part was wrong.
- [x] **A6** Visit `/dashboard` or `/applications` while logged out. Expected: redirected to `/login`; after logging in, the original path **and query string** are restored (for example `/applications?view=<id>`).
- [x] **A7** Reload while logged in. Expected: the session bootstraps and the app returns to the current page.
- [x] **A8** Click **Log out** from the sidebar or mobile Account page. Expected: token is cleared, the login screen appears, and cached application data from the previous session is not visible.
- [x] **A9** Expire or corrupt the token, then trigger a protected request. Expected: redirected to login with the session-expired message; cached user data is cleared.
- [x] **A10** Toggle password visibility on login and register. Expected: only that field changes between text and password input.

### 2. Applications list

- [x] **L1** Load Applications with no data. Expected: first-use empty state with **Add application**.
- [x] **L2** Search by company and by role. Expected: case-insensitive matches, page resets to 1, and the search text remains visible.
- [x] **L3** Type a search, wait for results, then use browser Back and Forward. Expected: the search box and results stay in sync with the URL.
- [x] **L4** Filter by each status. Expected: only matching applications appear; page resets to 1.
- [x] **L5** Change sort direction/field. Expected: order changes and the current sort remains in the URL.
- [x] **L6** Sort by **Follow-up date**. Expected: applications with follow-up dates appear first in ascending order; applications without one appear last.
- [x] **L7** Move between pages. Expected: page number updates in the URL; Previous/Next disable at the boundaries.
- [x] **L8** Refresh a filtered, sorted, paginated URL. Expected: the same view is restored.
- [x] **L9** Apply a search/filter with no matches. Expected: filtered empty state with **Clear filters**; clearing restores the unfiltered list.
- [x] **L10** Open an application row with the mouse, Enter, and Space. Expected: the drawer opens in each case.
- [x] **L11** Open `/applications?view=<id>` directly. Expected: the matching drawer opens.
- [x] **L12** Simulate an API failure while loading the list. Expected: an error message and **Try again** button; retry recovers.

### 3. Create, edit, delete

- [x] **C1** Open the create form from Applications and from `/applications?new=1`. Expected: the dialog opens and the `new` parameter is removed when it closes.
- [x] **C2** Submit an empty create form. Expected: required company and role errors appear; the request is not sent.
- [x] **C3** Enter an invalid job URL or a salary maximum below the minimum. Expected: inline validation errors.
- [x] **C4** Create an application with only company, role, status, and applied date. Expected: it is listed immediately with the chosen status.
- [x] **C5** Create an application with all optional fields. Expected: drawer shows location, link, salary range, dates, and multiline notes.
- [x] **C6** Edit an application from the drawer. Expected: fields are prefilled; saving updates the drawer and list without changing status.
- [x] **C7** Clear optional location, link, salary, and notes on edit. Expected: values are removed, not restored.
- [x] **C8** Delete an application and cancel the confirmation. Expected: nothing is deleted.
- [x] **C9** Delete and confirm. Expected: success toast, row disappears, and dashboard counts update.
- [x] **C10** Delete the only row on a page greater than 1. Expected: the list moves to the previous page.

### 4. Status pipeline

- [x] **S1** Change status from the list status menu. Expected: the optimistic badge updates immediately, then the success toast names the new stage.
- [x] **S2** Change status from the drawer action buttons. Expected: the trail, badge, and history update; the toast names the new stage.
- [x] **S3** Try every offered transition. Expected: only valid next stages are named; no backwards or same-stage option exists.
- [x] **S4** Move an application to Applied with no applied date. Expected: applied date is set to today and does not shift because of the time of day.
- [x] **S5** Move an application through to Rejected. Expected: Rejected is terminal; no change controls are shown and the drawer explains why.
- [x] **S6** Simulate a failed status request. Expected: optimistic status rolls back and an error toast appears.
- [x] **S7** Open Status history after several changes. Expected: newest-first, append-only entries with dates and any stored note.
- [x] **S8** Confirm a direct `PATCH /api/applications/:id` with `status` is rejected with `400`; status changes only through `/status`.

### 5. Dashboard

- [x] **D1** Load the dashboard with no applications. Expected: zeroed stats, empty pipeline, all-caught-up follow-ups, and zero activity.
- [x] **D2** Verify total, active, closed, interviewing, offers, and added-this-week values against the list.
- [x] **D3** Verify follow-ups are split into Overdue and Next 7 days; rejected and far-future items are excluded.
- [x] **D4** Verify the follow-up card, section header, and "View all follow-ups" count match the full totals even when more than 10 items exist.
- [x] **D5** Click a follow-up item. Expected: Applications opens with that drawer.
- [x] **D6** Click a pipeline row. Expected: Applications opens filtered to that status.
- [x] **D7** Verify pipeline counts and percentages add up to the total.
- [x] **D8** Verify activity bars, per-week counts, 8-week summary, and this/last/8-week average against created applications.
- [x] **D9** Simulate failures for summary, activity, and follow-up sections. Expected: each section has its own error and retry state without breaking the rest.
- [x] **D10** Check dashboard CTAs: **View applications**, **Add application**, and sidebar/mobile navigation.

### 6. Responsive and visual

- [x] **R1** At 1440px, the sidebar, table, and drawer are aligned and the page uses the max width correctly.
- [x] **R2** At 1024px, the applied-date column hides and table content remains readable.
- [x] **R3** At 390px, the table becomes cards and the bottom tab bar is reachable with safe-area padding.
- [x] **R4** Dialogs and the drawer fit the viewport and scroll internally.
- [x] **R5** Check light and dark themes: text, borders, status badges, chart bars, focus rings, and toasts remain legible.
- [x] **R6** Check long company names, long URLs, and multiline notes do not overflow.
- [x] **R7** Check loading skeletons, empty states, error states, and success toasts on each page.
- [x] **R8** With reduced motion enabled, opening/closing layers and status updates do not animate.

### 7. Accessibility and keyboard

- [x] **K1** First Tab from a protected page reaches **Skip to content**; activating it moves focus to `<main>`.
- [x] **K2** Every control has a visible focus ring.
- [x] **K3** The drawer and dialogs trap Tab/Shift+Tab, close on Escape, and return focus to the trigger.
- [x] **K4** Status can be understood from text, not only color.
- [x] **K5** The status menu opens with keyboard, focuses its first item, closes on Escape, and restores focus to its trigger.
- [x] **K6** Every form input has a programmatic label; errors are linked to their fields and announced.
- [x] **K7** The activity chart exposes a text summary and screen-reader weekly list.
- [x] **K8** Pagination exposes the current page, page names, and boundary-disabled controls.
- [x] **K9** Mobile touch targets are at least 40×40px.
- [x] **K10** Browser zoom at 200% does not hide content or controls.

### 8. API smoke checks

- [x] **P1** `GET /api/health` reports the API and database as connected.
- [x] **P2** Register returns a token and no password hash; duplicate email returns `409`.
- [x] **P3** Wrong-password login returns `401`.
- [x] **P4** Create returns `wishlist` and an initial history entry.
- [x] **P5** Update changes editable fields and rejects `status` with `400`.
- [x] **P6** Status change updates the stage and stamps `appliedDate` at UTC midnight.
- [x] **P7** Date-only fields are normalized to UTC midnight on create/update.
- [x] **P8** Search, status filter, and follow-up sort return the expected list and `meta`.
- [x] **P9** Summary, activity, and follow-up endpoints return aggregates and full follow-up totals.
- [x] **P10** Malformed id returns `400`, unknown id returns `404`, and delete followed by get returns `404`.

The API smoke checks and the full browser checklist were completed against a local MongoDB instance on 2026-12-11. All items passed.

## Failure handling

When a checklist item fails:

1. Record the environment, URL, account, exact steps, expected result, and actual result.
2. Capture the browser console and the failing network request/response.
3. Classify as blocker, major, minor, or polish.
4. Fix the cause, add or update an automated test where practical, and re-run the item plus `npm test`, `npm run lint`, `npm run format:check`, and `npm run build`.

## Phase 13 defect log

| Bug found                                                                     | Fix                                                                        | Coverage                        |
| ----------------------------------------------------------------------------- | -------------------------------------------------------------------------- | ------------------------------- |
| Search box lost sync with the URL after Back/Forward.                         | Search term is written to the URL immediately; only the request debounces. | Applications URL-sync test      |
| Date-only fields kept time-of-day values; auto applied date was not midnight. | Normalize date-only fields and stamp applied date at UTC midnight.         | Create/update/status tests      |
| General update endpoint silently ignored `status`.                            | Reject `status` and unknown keys on `PATCH /api/applications/:id`.         | Update validation test          |
| Follow-up previews undercounted users with more than 10 items.                | Return full overdue/upcoming totals alongside capped previews.             | Dashboard follow-up total tests |
| Logging out or expiring a session left another user's cached queries.         | Clear the TanStack Query cache on logout, expiry, and failed bootstrap.    | AuthProvider session tests      |
| Post-login redirect dropped the original query string and hash.               | Preserve pathname, search, and hash when redirecting.                      | Redirect helper tests           |
| Ascending follow-up sort put applications without dates first.                | Sort undated applications last with an aggregation fallback.               | Query sorting test              |
| Keyboard users had to tab through navigation on every page.                   | Add a skip-to-content link targeting `<main>`.                             | AppShell test                   |

## Known limitations

- No automated end-to-end browser suite; browser flows are covered by this checklist plus component/integration tests.
- Weekly activity is bucketed by `createdAt` in UTC, not by `appliedDate`.
- No refresh-token rotation or auth rate limiting.
- No deployment configuration is included.
