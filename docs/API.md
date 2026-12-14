# API Reference — FeatureFlow (`/api/v1`)

## Response Format
- **Success**: `{ "success": true, "message": "...", "data": {} }`
- **Error**: `{ "success": false, "code": "ERROR_CODE", "message": "..." }`

## Endpoints

### System
- `GET /health` — Public health check (`200` or `503`).

### Authentication
- `POST /auth/register` — Public. Body: `{ name, email, password }`. Rejects `role: "ADMIN"` with `403`.
- `POST /auth/login` — Public. Body: `{ email, password }`. Sets `token` (HttpOnly) and `ff_csrf` cookies.
- `POST /auth/logout` — Authenticated. Clears auth cookies.
- `GET /auth/me` — Authenticated. Returns `{ user }`.

### Feature Requests (USER / Owner)
- `POST /requests` — `USER`. Body: `{ title, description, category?, priority? }`. Returns `409 DUPLICATE_TITLE` on duplicate `normalizedTitle`.
- `GET /requests/my` — `USER`. Query: `page`, `limit`, `search`, `status`, `priority`, `category`, `sortBy`, `sortOrder`.
- `GET /requests/:id` — Owner or `ADMIN`.

### Administrator (`ADMIN` only)
- `GET /admin/requests` — Query: `page`, `limit`, `search`, `status`, `priority`, `category`, `visibility`, `sortBy`, `sortOrder`.
- `GET /admin/requests/:id` — Retrieve full request details with submitter info.
- `PATCH /admin/requests/:id/status` — Body: `{ status, remarks? }`. Enforces controlled transitions.
- `PATCH /admin/requests/:id/visibility` — Body: `{ visibility }` (`VISIBLE` | `HIDDEN`).
- `PATCH /admin/requests/:id/remarks` — Body: `{ remarks }`.
- `GET /admin/stats` — Real-time MongoDB aggregation statistics.
