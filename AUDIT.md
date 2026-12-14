# FeatureFlow — Functional, Security & UI Audit Report

## Scope
Complete inspection of `backend/`, `frontend/`, database schemas/indexes, API endpoints, authentication/authorization flows, dependencies (`npm audit`), and UI/UX compliance.

---

## Discovered Issues & Resolutions

| ID | Severity | Category | Issue Description | Affected Files | Status |
|---|---|---|---|---|---|
| AUD-01 | **High** | Security (CSRF) | `csrfAndOriginGuard` skipped CSRF header check if `ff_csrf` cookie was absent in a browser-context request carrying a `token` cookie. | `backend/middleware/csrfMiddleware.js` | Fixed |
| AUD-02 | **High** | Dependencies | `npm audit` reported non-breaking vulnerable transitive packages (`glob`, `minimatch`, `tar`, `rimraf`) in `backend`. | `backend/package-lock.json` | Fixed (`npm audit fix`) |
| AUD-03 | **Medium** | Dependencies | `zod`, `mongoose`, and `vitest` have advisories whose fixes require breaking major upgrades (`zod@4`, `mongoose@9`, `vitest@5`). | `backend/package.json`, `frontend/package.json` | Documented (deferred to avoid breaking changes) |
| AUD-04 | **Medium** | UI / Design System | Default theme was `dark` instead of `light`, and palette used generic indigo/violet tones instead of the Swiss-inspired `#FAFAFA`/`#FFFFFF`/`#171717`/`#315CDB` token system. | `frontend/index.html`, `frontend/src/index.css`, `frontend/src/context/ThemeContext.jsx`, `frontend/tailwind.config.js` | Fixed |
| AUD-05 | **Medium** | Auth UX | Login and Registration forms lacked a password visibility toggle (`Show`/`Hide` password). | `frontend/src/pages/auth/Login.jsx`, `frontend/src/pages/auth/Register.jsx` | Fixed |
| AUD-06 | **Medium** | Navigation / Layout | Top header lacked dynamic breadcrumbs and an account menu; sidebar width and active states needed refinement to 224–240px compact layout. | `frontend/src/components/layout/AppLayout.jsx` | Fixed |
| AUD-07 | **Medium** | Request Submission UX | Duplicate-title (`409`) error was shown only in a top banner instead of inline near the `title` input. | `frontend/src/pages/user/CreateRequest.jsx` | Fixed |
| AUD-08 | **Medium** | Request Details Layout | `RequestDetails` used a single-column stack instead of a structured two-column issue-detail layout (content/history vs metadata/admin controls). | `frontend/src/pages/RequestDetails.jsx` | Fixed |
| AUD-09 | **Low** | Code Quality / Lint | 6 ESLint warnings (`Icon` in `EmptyState.jsx`, unused `motion` imports in `AppLayout.jsx` and `Landing.jsx`, fast-refresh warnings). | `frontend/src/components/common/EmptyState.jsx`, `AppLayout.jsx`, `Landing.jsx` | Fixed |
| AUD-10 | **Low** | Visual Polish | Generic AI-style dashboard cards, heavy pill badges in every table row, and oversized landing hero shadows. | `Landing.jsx`, `UserDashboard.jsx`, `AdminDashboard.jsx`, `MyRequests.jsx`, `ManageRequests.jsx`, `StatusBadge.jsx` | Fixed |
