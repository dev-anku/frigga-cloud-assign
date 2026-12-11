# JobTrail Design System

This document defines the visual design, user experience, and interface rules for JobTrail. It is the single source of truth for how the frontend should look and behave. Any new screen or component should follow it.

---

## 1. Design concept

Job hunting is stressful and scattered. JobTrail's job is to make it feel **calm and under control**. The interface should be quiet, organized, and easy to scan.

The one memorable element is **the trail**. Every application moves through the same hiring stages, and JobTrail draws that progress as a small route line with stops, like a transit map. Users can see how far along each application is at a glance.

```
Wishlist ●━━━━● Applied ━━━━● Interview ━━━━○ Offer
```

The trail is where the design spends its boldness. Everything around it stays plain and disciplined.

### Design principles

1. **Action first.** Show what needs attention (overdue follow-ups, upcoming interviews) before showing statistics.
2. **Scan, don't search.** Data is laid out in rows and columns that are easy to compare.
3. **Never lose your place.** Details open in a side drawer instead of navigating away from the list.
4. **Color carries meaning.** Color is never decorative. Status colors always appear next to a text label.
5. **Every state is designed.** Loading, empty, error, and success states are part of each screen, not afterthoughts.

---

## 2. Color

### Base palette

| Token       | Light     | Dark      | Use                                  |
| ----------- | --------- | --------- | ------------------------------------ |
| `--paper`   | `#F6F8F7` | `#151A19` | Page background                      |
| `--surface` | `#FFFFFF` | `#1D2422` | Panels, table, drawer, dialogs       |
| `--ink`     | `#1C2321` | `#E6ECEA` | Main text                            |
| `--muted`   | `#5F6B67` | `#9AA7A2` | Secondary text, metadata             |
| `--line`    | `#DCE3E0` | `#2C3532` | Borders, dividers, empty trail track |
| `--pine`    | `#2F5D50` | `#6FB39E` | Primary actions, links, active trail |

### Status colors

| Status    | Token                | Light     | Dark      |
| --------- | -------------------- | --------- | --------- |
| Wishlist  | `--status-wishlist`  | `#7B8794` | `#9AA5B1` |
| Applied   | `--status-applied`   | `#3A6EA5` | `#6F9FD4` |
| Interview | `--status-interview` | `#B7791F` | `#E0A54A` |
| Offer     | `--status-offer`     | `#2E7D4F` | `#5DB884` |
| Rejected  | `--status-rejected`  | `#A8505A` | `#D7838C` |

### Feedback colors

| Purpose | Token       | Light     | Dark      |
| ------- | ----------- | --------- | --------- |
| Error   | `--danger`  | `#B42318` | `#F07A6E` |
| Warning | `--warning` | `#B7791F` | `#E0A54A` |
| Success | `--success` | `#2E7D4F` | `#5DB884` |

### Color rules

- Text on any background must meet **WCAG AA** contrast (4.5:1 for body text, 3:1 for large text and icons).
- Status is never shown by color alone. Always pair it with the status name or an accessible label.
- Use status colors only for status. Do not reuse them for decoration.

### CSS variables (`client/src/index.css`)

```css
:root {
  --paper: #f6f8f7;
  --surface: #ffffff;
  --ink: #1c2321;
  --muted: #5f6b67;
  --line: #dce3e0;
  --pine: #2f5d50;

  --status-wishlist: #7b8794;
  --status-applied: #3a6ea5;
  --status-interview: #b7791f;
  --status-offer: #2e7d4f;
  --status-rejected: #a8505a;

  --danger: #b42318;
  --warning: #b7791f;
  --success: #2e7d4f;
}

@media (prefers-color-scheme: dark) {
  :root:not([data-theme='light']) {
    color-scheme: dark;
    --paper: #151a19;
    --surface: #1d2422;
    --ink: #e6ecea;
    --muted: #9aa7a2;
    --line: #2c3532;
    --pine: #6fb39e;

    --status-wishlist: #9aa5b1;
    --status-applied: #6f9fd4;
    --status-interview: #e0a54a;
    --status-offer: #5db884;
    --status-rejected: #d7838c;

    --danger: #f07a6e;
    --warning: #e0a54a;
    --success: #5db884;
  }
}
```

---

## 3. Typography

**Typeface:** [Hanken Grotesk](https://fonts.google.com/specimen/Hanken+Grotesk), weights 400, 500, 600.
**Fallback:** `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`

### Type scale (1.25 ratio)

| Role            | Size | Weight | Line height | Tailwind class |
| --------------- | ---- | ------ | ----------- | -------------- |
| Page title      | 31px | 600    | 1.2         | `text-page`    |
| Section heading | 20px | 600    | 1.3         | `text-section` |
| Body, table     | 15px | 400    | 1.5         | `text-body`    |
| Labels          | 14px | 500    | 1.4         | `text-label`   |
| Metadata        | 13px | 500    | 1.4         | `text-meta`    |

### Typography rules

- Use **sentence case** everywhere: titles, buttons, labels, menu items.
- Do not use all-caps labels.
- Use tabular numbers (`font-variant-numeric: tabular-nums`) for counts, dates, and salaries so columns line up.
- Keep line length under about 75 characters for notes and long text.
- Emphasis comes from weight (500 or 600), not from color or italics.

---

## 4. Spacing, shape, and depth

### Spacing

Use a **4px base**. Only these steps are allowed:

`4, 8, 12, 16, 24, 32, 48`

| Use                              | Value       |
| -------------------------------- | ----------- |
| Gap between icon and text        | 8px         |
| Gap between form fields          | 16px        |
| Padding inside panels and drawer | 24px        |
| Gap between page sections        | 32px        |
| Page padding (desktop / mobile)  | 32px / 16px |

### Border radius

| Element                    | Radius      |
| -------------------------- | ----------- |
| Buttons, inputs, selects   | 8px         |
| Drawer, dialogs, dropdowns | 12px        |
| Table rows                 | 0           |
| Trail stops                | Full circle |

### Depth

- Shadows are only for floating layers: the drawer, dialogs, dropdowns, and toasts.
- Everything else uses a 1px `--line` border.

```css
--shadow-float: 0 8px 24px rgba(28, 35, 33, 0.12), 0 2px 6px rgba(28, 35, 33, 0.08);
```

---

## 5. Layout

### App shell (desktop, 768px and up)

A narrow left sidebar (220px) holds navigation. The main area holds the page content, with a maximum width of 1200px.

```
┌───────────┬──────────────────────────────────────────────────┐
│ JobTrail  │ Page title                       [Primary action]│
│           │                                                  │
│ Dashboard │ Page content                                     │
│ Apps      │                                                  │
│           │                                                  │
│ ───────── │                                                  │
│ Account   │                                                  │
└───────────┴──────────────────────────────────────────────────┘
```

### App shell (mobile, under 768px)

- The sidebar becomes a **bottom tab bar** with Dashboard, Applications, and Account.
- Page padding drops to 16px.
- The primary action button stays at the top right of each page.

### Alignment

- All content is **left-aligned**.
- Center alignment is used only for empty states and the login and register pages.

---

## 6. Screens

### 6.1 Login and register

A single centered panel (max width 400px) on the `--paper` background.

- Login fields: Email, Password. Button: **Log in**.
- Register fields: Name, Email, Password, Confirm password. Button: **Create account**.
- A link below the button switches between the two pages.
- Password field has a show/hide toggle.

### 6.2 Dashboard

The dashboard answers "what should I do today?" before "how am I doing?".

```
┌──────────────────────────────────────────────────────────────┐
│ Friday, December 11                                          │
│ Good morning, Priya                    [View apps] [+ Add]   │
│ You have 1 overdue follow-up. Start there.                   │
│                                                              │
│ [Total 25] [Follow-up 2] [Interviewing 3] [Offers 1] [Week 2]│
│                                                              │
│ ┌ Needs your attention ─────────┐ ┌ Application activity ───┐│
│ │ Overdue (1)                   │ │  weekly bar chart       ││
│ │  Freshworks  [applied]        │ │  this / last / average  ││
│ │ Next 7 days (1)               │ └─────────────────────────┘│
│ │  Razorpay    [interview]      │ ┌ At a glance ────────────┐│
│ └───────────────────────────────┘ │ Still active      80%   ││
│ ┌ Pipeline overview ────────────┐ │ Reached interview 16%   ││
│ │ Wishlist  4  16%              │ │ Offer rate         4%   ││
│ │ Applied  12  48%              │ └─────────────────────────┘│
│ │ Interview 3  12% ...          │                            │
│ └───────────────────────────────┘                            │
└──────────────────────────────────────────────────────────────┘
```

**Sections, in order:**

1. **Header:** the date, a greeting with the user's first name, a follow-up-aware subtitle, and two actions (**View applications**, **Add application**). The add action opens the create form on the Applications page.
2. **Overview stats:** total applications (with active vs closed), follow-ups needed (overdue/upcoming), interviewing, offers, and applications added this week (with last week for comparison).
3. **Needs your attention:** grouped into **Overdue** and **Next 7 days**, with a count per group. Each item shows the company, role, status badge, and a human follow-up label ("Follow-up overdue by 2 days"). Maximum 5 items, with a "View all follow-ups" link when there are more. Each item opens that application's drawer.
4. **Pipeline overview:** one labelled row per status with a colored bar, count, and percentage of all applications. Clicking a row opens the Applications page filtered to that status. Rejected stays in the list but reads as closed, not as a pipeline stage.
5. **Application activity:** an 8-week bar chart with counts on each bar, a text summary, and this week / last week / 8-week average below it. The visual bars are hidden from assistive technology and paired with a screen-reader list of each week.
6. **At a glance:** active share, share that reached interview or offer, and offer rate as labelled percentage bars.

On desktop the layout is a 3/2 two-column grid (attention + pipeline on the left, activity + rates on the right); everything stacks on mobile.

### 6.3 Applications list

```
┌──────────────────────────────────────────────────────────────┐
│ Applications                            [+ Add application]  │
│ [Search company or role…]  [Status ▾]  [Sort ▾]              │
│──────────────────────────────────────────────────────────────│
│ Company     Role            Status          Follow-up        │
│ Razorpay    Frontend Intern [Applied ▾]     Dec 14           │
│ Zoho        SDE Intern      [Interview ▾]   —                │
│ Freshworks  MERN Intern     [Applied ▾]     Overdue          │
│──────────────────────────────────────────────────────────────│
│                       ‹ 1  2  3 ›                            │
└──────────────────────────────────────────────────────────────┘
```

- **Columns:** Company, Role, Status menu, Applied date (hidden on tablets), Follow-up.
- **Follow-up** shows the date, "Overdue" in `--danger` if past, or "—" if not set.
- Clicking a row opens the **details drawer**.
- The **status menu** always shows the current status as a text badge with a chevron. Opening it lists only the valid next stages by name ("Move to Interview", "Mark as rejected"), so status is never conveyed by unlabeled dots or color alone. Choosing a stage updates the status without opening the drawer.
- A closed application shows a plain **Rejected** badge instead of a menu.
- **Pagination:** 10 rows per page.
- **Mobile:** rows become stacked list items with company, role, follow-up, and the same status menu.

### 6.4 Application details drawer

Slides in from the right, 480px wide on desktop and full screen on mobile.

**Contents, in order:**

1. Company (as title) and role.
2. **Progress:** a read-only status trail for context.
3. **Change status:** the current status as a text badge plus labelled action buttons for each valid next stage ("Move to Interview", "Move to Offer", "Mark as rejected"). Changes save immediately; a closed application explains that no further changes are available.
4. Details: location, job link (opens in a new tab), salary range, applied date, follow-up date.
5. Notes.
6. Status history, newest first ("Moved to Interview on Dec 8").
7. Actions at the bottom: **Edit**, **Delete**.

The drawer closes with Esc, the close button, or a click on the backdrop.

### 6.5 Add / edit application form

Opens in a dialog (desktop) or full-screen sheet (mobile).

- **Always visible:** Company (required), Role (required), Status (create only, default: Applied), Applied date (default: today).
- **Under "More details":** Location, Job link, Salary range, Follow-up date, Notes.
- Status after creation changes through the interactive trail (and its transition rules), not through the edit form.
- Buttons: **Add application** (or **Save changes** when editing) and **Cancel**.

---

## 7. Components

| Component           | Purpose and variants                                                                                                                                            |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Button`            | Variants: `primary` (pine fill), `secondary` (border), `danger` (red fill), `ghost`. Sizes: `md`, `sm`. Has a loading state with a spinner and disabled clicks. |
| `Input`             | Built-in label, optional hint, error message slot.                                                                                                              |
| `Select`            | Same structure as `Input`.                                                                                                                                      |
| `Textarea`          | Same structure as `Input`. Auto-grows up to 8 lines.                                                                                                            |
| `StatusTrail`       | Signature progress component. Modes: `display` (read-only), `summary` (with counts), and `interactive` (stops are buttons).                                     |
| `StatusBadge`       | Status name paired with its dot color. Sizes: `sm`, `md`. Used anywhere a status is shown.                                                                      |
| `StatusMenu`        | Compact labelled status control for the list: current status badge plus a menu of valid next stages. Closes on Escape or outside click.                         |
| `StatusActions`     | Drawer status control: current status badge plus labelled "Move to …" and "Mark as rejected" buttons. Explains when an application is closed.                   |
| `DashboardStats`    | Five overview cards derived from the dashboard queries: totals, follow-ups, interviewing, offers, and this week's additions.                                    |
| `PipelineBreakdown` | Labelled status rows with counts, percentages, and progress bars; each row links to the filtered list.                                                          |
| `FollowUpList`      | Grouped overdue / next-7-days follow-ups with status badges, human follow-up labels, and an "all caught up" state.                                              |
| `ActivityChart`     | Accessible CSS bar chart with per-week counts, a text summary, and a screen-reader list of each week.                                                           |
| `Drawer`            | Right-side panel with focus trap and Esc to close.                                                                                                              |
| `Dialog`            | Centered modal for forms.                                                                                                                                       |
| `ConfirmDialog`     | Small dialog for destructive actions. Names the item being affected.                                                                                            |
| `Toast`             | Bottom-right (desktop) or top (mobile). Auto-dismisses after 4 seconds. Variants: success, error.                                                               |
| `EmptyState`        | Centered message plus one action button.                                                                                                                        |
| `SkeletonRow`       | Placeholder row the same height as a real table row.                                                                                                            |
| `Pagination`        | Previous, page numbers, next.                                                                                                                                   |

### StatusTrail specification

```
●━━━━●━━━━●━━━━○
```

- **Stops:** Wishlist, Applied, Interview, Offer. Rejected is shown separately as a single muted-rose marker with the label "Rejected".
- **Completed stops and segments:** filled with the current status color.
- **Upcoming stops:** hollow circle with a `--line` border; upcoming segments use `--line`.
- **Current stop:** filled and slightly larger (12px vs 10px), with the status name shown next to it in display mode.
- **Interactive mode:** each stop is a `<button>` with an accessible name such as "Set status to Interview". The app prefers `StatusMenu`/`StatusActions` so every available transition is named in plain text.
- **Status is never color-only:** the current status always appears as a text badge next to the trail or control.
- **When rejected:** the trail shows completed stops up to where it was rejected, then a branch to the Rejected marker.

---

## 8. Interaction and UX rules

### Adding an application

- Only three fields are needed to save. Everything else is optional.
- After saving, show the toast "Application added" and briefly highlight the new row.

### Changing status

- Status changes are **optimistic**: the UI updates immediately, then the request is sent.
- Only valid next stages are offered. The control names them explicitly ("Move to Interview", "Mark as rejected") and never exposes a backwards transition.
- The current status is always a labelled text badge, never just a colored dot.
- A closed application (Rejected) shows no change controls and explains that it has no further transitions.
- On success, show the toast "Status changed to Interview". If the request fails, revert the change and show an error toast.
- List changes happen from the status menu; drawer changes happen from the labelled action buttons. Dashboard status rows link to the filtered list instead of changing status in place.

### Search, filter, and sort

- Search requests are debounced by **300ms**; the term is written to the URL immediately so back/forward restores it.
- Filter, search, sort, and page state live in the URL, along with the open drawer (`?view=<id>`) and the create deep link (`?new=1`). Refreshing or using back keeps the user's view.
- Changing a filter resets to page 1.
- Sorting by follow-up date places applications without a follow-up date last.

### Deleting

- Always ask for confirmation: "Delete the Zoho application? This can't be undone."
- Buttons: **Delete** (danger) and **Cancel**.
- After deleting, show the toast "Application deleted".

### Forms

- Validate a field when the user leaves it, and again on submit.
- On submit with errors, move focus to the first invalid field.
- Server validation errors map to the matching field. Errors that don't belong to a field appear at the top of the form.
- Disable the submit button and show a spinner while saving, to prevent double submissions.

---

## 9. States

| State                     | Behavior                                                                                                         |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Loading                   | Skeleton rows or blocks the same size as the real content. No full-page spinners.                                |
| Empty (first use)         | "No applications yet. Add the first one you've sent, or one you're planning to apply for." + **Add application** |
| Empty (no filter results) | "No applications match these filters." + **Clear filters**                                                       |
| Empty (attention list)    | "Nothing needs your attention right now."                                                                        |
| Field error               | Shown under the field in `--danger`, for example "Enter the company name."                                       |
| Server or network error   | Error toast: "Couldn't save changes. Check your connection and try again."                                       |
| Not found                 | "This application doesn't exist or was deleted." + **Back to applications**                                      |
| Session expired           | Redirect to login with: "Your session expired. Log in again to continue."                                        |

---

## 10. Writing style

- **Use the user's words.** "Follow-up date", not "reminderAt". "Applications", not "records".
- **Buttons say exactly what happens**, and the confirmation repeats the same verb:

  | Button          | Toast                |
  | --------------- | -------------------- |
  | Add application | Application added    |
  | Save changes    | Changes saved        |
  | Delete          | Application deleted  |
  | Log in          | (redirect, no toast) |

- **Errors** say what went wrong and how to fix it. They don't apologize and are never vague ("Something went wrong" is not allowed on its own).
- **Tone:** plain, short, sentence case. No exclamation marks.

---

## 11. Motion

- **The one deliberate moment:** when status changes, the trail's progress fill, segments, and current stop update over **250ms** (`ease-out`).
- **Opening layers:** the drawer slides in over 200ms; dialogs, dropdowns, and toasts fade in over 150ms.
- **No other animation.** No entrance animations on page sections, no hover lifts on rows.
- All motion is disabled under `prefers-reduced-motion: reduce`:

```css
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## 12. Accessibility checklist

- [ ] Every interactive element has a visible focus ring: `outline: 2px solid var(--pine); outline-offset: 2px;`
- [ ] The whole app works with the keyboard alone (Tab, Shift+Tab, Enter, Space, Esc).
- [x] A skip link is the first focusable element and moves focus to `<main>`.
- [ ] The drawer and dialogs trap focus while open and return focus to the trigger when closed.
- [ ] Every input has a visible `<label>` linked by `htmlFor`.
- [ ] Error messages are linked to their inputs with `aria-describedby` and announced with `aria-live="polite"`.
- [ ] Status is never conveyed by color alone.
- [ ] Each trail stop button has an accessible name.
- [ ] The chart has a text summary.
- [ ] Text contrast meets WCAG AA in both light and dark mode.
- [ ] Touch targets are at least 40×40px on mobile.

---

## 13. Implementation

### Libraries

| Purpose      | Library                                               |
| ------------ | ----------------------------------------------------- |
| Styling      | Tailwind CSS v4 (`@tailwindcss/vite`)                 |
| Icons        | lucide-react                                          |
| Chart        | Custom accessible CSS bar chart (no chart dependency) |
| Forms        | React Hook Form + Zod                                 |
| Routing      | React Router                                          |
| Server state | TanStack Query                                        |
| Toasts       | react-hot-toast (styled with the tokens above)        |

### Tailwind setup (Tailwind CSS v4)

The client uses **Tailwind CSS v4** through the `@tailwindcss/vite` plugin. There is **no `tailwind.config.js`**. The base tokens from §2 are declared as CSS variables on `:root` in `client/src/index.css`, then mapped to Tailwind utilities with `@theme inline`:

```css
@import 'tailwindcss';

:root {
  --paper: #f6f8f7;
  /* ...surface, ink, muted, line, pine, status + feedback colors */
}

@theme inline {
  /* colors from §2 */
  --color-paper: var(--paper);
  --color-surface: var(--surface);
  --color-ink: var(--ink);
  --color-muted: var(--muted);
  --color-line: var(--line);
  --color-pine: var(--pine);
  --color-status-wishlist: var(--status-wishlist);
  /* ...remaining status + feedback colors */

  /* type scale from §3 */
  --text-page: 31px;
  --text-page--line-height: 1.2;
  --text-page--font-weight: 600;
  /* ...section, body, label, meta */

  --radius-control: 8px;
  --radius-panel: 12px;
  --shadow-float: 0 8px 24px rgba(28, 35, 33, 0.12), 0 2px 6px rgba(28, 35, 33, 0.08);
}
```

Utilities then match the design language: `bg-paper`, `text-ink`, `text-page`, `rounded-panel`, `shadow-float`, `text-status-interview`, and so on. Hanken Grotesk is loaded in `client/index.html` with `display=swap`.

### Component folder structure

```
client/src/
├── components/
│   ├── ui/                 # Button, Input, Select, Textarea, StatusBadge,
│   │                       # StatusTrail, Drawer, Dialog, ConfirmDialog,
│   │                       # EmptyState, Skeleton, Pagination
│   └── layout/             # AppShell, Sidebar, MobileTabBar, AuthLayout,
│                           # AuthLoading, PageHeader
├── features/
│   ├── applications/       # Toolbar, table, drawer, form, StatusMenu,
│   │                       # StatusActions, filters, status mutation
│   └── dashboard/          # Stats, pipeline breakdown, follow-up list, activity chart
├── hooks/                  # useDebouncedValue, useDialog
├── lib/                    # API-adjacent helpers, schemas, status rules, formatting
├── pages/                  # Route pages
├── routes/                 # Route guards and route table
└── test/                   # Vitest setup and render helpers
```

### Build order

1. Tokens (`index.css` with `@theme`) and the font.
2. `ui/` components: Button, Input, Select, Textarea, Toast setup.
3. Layout: AppShell, Sidebar, MobileTabBar.
4. Login and register pages.
5. `StatusTrail` in all three modes.
6. Applications list, drawer, and form.
7. Dashboard.
8. Empty, loading, and error states on every screen.
9. Accessibility checklist pass and mobile check.

### Runtime and auth notes (current)

- API base URL is `/api` by default; `VITE_API_URL` overrides it. Vite proxies `/api` to the Express server in development.
- The JWT is stored under `jobtrail.token` in `localStorage`. `AuthProvider` validates it with `GET /api/auth/me` on load before rendering protected routes.
- A `401` from a protected request dispatches `jobtrail:unauthorized`. The provider clears the session and cached queries, and the login page shows "Your session expired. Log in again to continue."
- Logout, session expiry, and failed session bootstrap clear the TanStack Query cache so data from a previous account cannot flash for the next user.
- Auth/session state lives in React context (`context/AuthProvider.jsx`). Server data (applications, dashboard) uses TanStack Query with the endpoint helpers in `src/api/`.
- Routed pages render inside `AppShell` (`Sidebar` on desktop, `MobileTabBar` on mobile). `ProtectedRoute` guards the app; `GuestRoute` keeps signed-in users off the login and register pages.
- Dashboard, Applications, and Account are route-level code-split; `AppShell` shows a skeleton fallback while a page chunk loads.
- The dashboard derives its stat cards, pipeline percentages, rates, and activity momentum from the existing summary, activity, and follow-up endpoints.
- Status changes use `StatusMenu` in the list and `StatusActions` in the drawer. Both show the current status as text and offer only named, valid transitions.
- Form validation reuses the same rules as the server where practical and maps server `errors` back onto fields.
- The applications view keeps `search`, `status`, `sort`, `page`, and `view` in the URL. Search is written immediately but requests are debounced by 300ms; filter changes reset to page 1.
- Status changes go through `useStatusMutation` and are optimistic against the list and detail caches. Invalid transitions are not offered; the API rejects them as a second guard.
- The application form always shows company, role, and applied date, shows status only when creating, and puts the rest under "More details".
- Weekly activity is an accessible CSS bar chart with visible per-week counts, a text summary, and a screen-reader list; no chart library is bundled.
- Client tests use Vitest, Testing Library, and jsdom. API helpers are mocked at the module boundary; the root `npm test` runs both server and client suites.
