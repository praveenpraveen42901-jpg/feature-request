# System Architecture — FeatureFlow

## Backend Request Flow
`Route → Middleware → Controller → Service → Model → MongoDB`

- **Routes** (`backend/routes/`): Map HTTP endpoints to middleware and controllers.
- **Middleware** (`backend/middleware/`): `helmet`, `cors`, `rateLimiter`, `csrfAndOriginGuard`, `authenticate`, `authorizeRoles`, `validate` (Zod), and centralized `errorHandler`.
- **Controllers** (`backend/controllers/`): Parse HTTP inputs and format standardized `{ success, message, data }` responses.
- **Services** (`backend/services/`): Encapsulate business rules, title normalization, atomic status transitions, and MongoDB aggregations.
- **Models** (`backend/models/`): Enforce schema constraints, password hashing, and database indexes.

## Security Architecture
- JWTs are signed with `JWT_SECRET` and stored in `HttpOnly` cookies (`token`).
- State-changing requests are protected by Origin validation and a double-submit CSRF cookie (`ff_csrf` + `X-CSRF-Token`).
- Passwords are hashed with `bcrypt` (12 salt rounds) and rejected above 72 bytes.
