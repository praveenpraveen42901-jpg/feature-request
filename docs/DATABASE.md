# Database Architecture — FeatureFlow (MongoDB)

## Collections

### `users`
- `_id`: ObjectId
- `name`: String (2–80 chars, trimmed)
- `email`: String (unique index, lowercase, trimmed)
- `password`: String (bcrypt hashed, `select: false`)
- `role`: Enum (`USER`, `ADMIN`, default `USER`)
- `createdAt`, `updatedAt`: Timestamps

### `featurerequests`
- `_id`: ObjectId
- `title`: String (3–150 chars, trimmed)
- `normalizedTitle`: String (unique index, NFKC + trimmed + collapsed spaces + lowercase)
- `description`: String (10–2000 chars, trimmed)
- `category`: Enum (`GENERAL`, `USER_INTERFACE`, `PERFORMANCE`, `SECURITY`, `INTEGRATION`, `ACCESSIBILITY`, `FUNCTIONALITY`, `OTHER`)
- `priority`: Enum (`LOW`, `MEDIUM`, `HIGH`, default `MEDIUM`)
- `status`: Enum (`PENDING`, `UNDER_REVIEW`, `APPROVED`, `REJECTED`, `IN_PROGRESS`, `COMPLETED`, default `PENDING`)
- `visibility`: Enum (`VISIBLE`, `HIDDEN`, default `VISIBLE`)
- `createdBy`: ObjectId ref `User` (indexed)
- `adminRemarks`: String (max 1000 chars)
- `statusHistory`: Array of `{ fromStatus, toStatus, changedBy, changedAt, remarks }`
- `createdAt`, `updatedAt`: Timestamps

## Indexes
- `users`: `{ email: 1 }` (unique)
- `featurerequests`: `{ normalizedTitle: 1 }` (unique), `{ createdBy: 1 }`, `{ status: 1 }`, `{ createdAt: -1 }`
