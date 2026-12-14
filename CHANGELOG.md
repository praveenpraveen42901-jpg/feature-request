# Changelog — FeatureFlow

## [1.1.0] — Audit, Security Hardening & Swiss UI Refinement
### Security & Backend
- Hardened `csrfAndOriginGuard` in `backend/middleware/csrfMiddleware.js` to require both `ff_csrf` cookie and matching `X-CSRF-Token` header whenever a session cookie is present in a browser context.
- Applied non-breaking `npm audit fix` updates in `backend/` and documented remaining major-version advisories in `AUDIT.md`.

### UI / UX Refinement
- Switched default theme to Light mode (`#FAFAFA` background, `#FFFFFF` surface, `#171717` primary text/action, `#315CDB` accent) with refined Dark mode (`#101010`, `#171717`, `#F5F5F5`).
- Replaced heavy pill badges with restrained dot-and-text status indicators (`StatusBadge.jsx`, `PriorityBadge.jsx`).
- Refined `AppLayout.jsx` with a compact 228px sidebar, dynamic breadcrumbs, and account profile link.
- Added password visibility toggles (`Show`/`Hide`) to `Login.jsx` and `Register.jsx`.
- Updated `CreateRequest.jsx` to display `409 DUPLICATE_TITLE` errors inline beneath the title input while preserving form data.
- Redesigned `RequestDetails.jsx` with a two-column issue-detail layout (description/remarks/activity vs metadata/admin controls).
- Simplified `Landing.jsx`, `UserDashboard.jsx`, and `AdminDashboard.jsx` to remove generic card clutter and decorative effects.
- Added inline SVG favicon in `frontend/index.html` to eliminate `/favicon.ico` 404s.

## [1.0.0] — Initial Implementation
- Full-stack FeatureFlow (FSD-14) application with React, Vite, Express, and MongoDB.
