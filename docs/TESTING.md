# Testing Guide & Observed Results — FeatureFlow

## Automated Tests

### Backend Integration Tests (`Vitest` + `Supertest`)
Command: `npm test --prefix backend`
Isolated DB: `mongodb://127.0.0.1:27017/featureflow_test`
- **Observed Result**: **13 / 13 passed** (`tests/api.test.js`).
  - Health check, registration, login, expired JWT, logout, and ADMIN self-registration prevention.
  - Global NFKC/whitespace/case-insensitive duplicate-title rejection (`409 DUPLICATE_TITLE`) and concurrent `Promise.all` submissions.
  - Ownership checks, ObjectId validation, RBAC, controlled status transitions, visibility, remarks, and stats aggregation.
  - Origin & CSRF protection.

### Frontend Tests (`Vitest` + `React Testing Library`)
Command: `npm test --prefix frontend`
- **Observed Result**: **7 / 7 passed** (`src/__tests__/app.test.jsx`).
  - Login & registration form validation, protected route redirects, role-based access control, duplicate-title form error retention, dashboard empty state, and admin status confirmation dialog.

## Newman / Postman API Test Execution
Command: `npx newman run postman/FeatureFlow.postman_collection.json -e postman/Local.postman_environment.json`
Report: `postman/test-results.json`
- **Observed Result**: **34 / 34 requests executed**, **46 / 46 assertions passed**, **0 failed**.
- Verified health check, registration/login validation, missing & invalid JWT (`401`), ADMIN self-registration block (`403`), IDOR protection (`403`), duplicate-title normalization (`409`), controlled status transitions (`400` on invalid), visibility updates, remarks, real DB stats, and logout.
- **Persistence**: Verified via `mongosh` (`users` and `featurerequests` collections & unique indexes) and backend restart retrieval of updated request `6b1f986847960a8f1d921b22` (`UNDER_REVIEW`, `HIDDEN`).

## Live End-to-End Browser Verification
Verified against live Express API + MongoDB + Vite dev server:
- **Landing & Light Mode (1440×900)**: PASS — Light mode default (`#FAFAFA`), no horizontal overflow, no uncaught JS errors.
- **Workflow A (Registration)**: PASS — Password visibility toggle verified; registered user redirected to `/dashboard`.
- **Workflow B (Submission)**: PASS — Submitted request appeared in `/requests` table.
- **Workflow C (Duplicate Prevention)**: PASS — Whitespace/case variant rejected with `409`, inline error below title input, form data retained.
- **Workflow F (Authorization & 404)**: PASS — `USER` accessing `/admin` redirected to `/unauthorized`; unknown route rendered custom 404.
- **Workflow D (Admin Management)**: PASS — Admin updated status to `Under Review` with remark and toggled visibility to `HIDDEN`.
- **Workflow E (User Tracking)**: PASS — Submitting user saw `Under Review`, admin remark, and two-column layout on `/requests/:id`.
- **Workflow H (Responsive & Theme)**: PASS — Verified at `390×844` mobile viewport with drawer navigation and Light/Dark theme switching without horizontal overflow.
