# Product Requirements Document (PRD) — FeatureFlow

## 1. Objective
FeatureFlow (Assignment FSD-14) is an enterprise SaaS Feature Request Management System enabling users to submit and track product feature requests while empowering administrators to triage, govern, and analyze feedback.

## 2. User Personas
- **End User (`USER`)**: Submits feature requests, tracks status updates, reads administrator remarks, and filters personal submissions.
- **Administrator (`ADMIN`)**: Reviews all global submissions, enforces controlled lifecycle transitions, manages visibility (`VISIBLE` / `HIDDEN`), provides remarks, and monitors real-time analytics.

## 3. Core Functional Requirements
1. **Authentication & RBAC**: Public registration (`USER` only), login, logout, persistent HttpOnly cookie sessions, and strict server-side role checks.
2. **Global Duplicate-Title Prevention**: NFKC + whitespace + lowercase normalization with a MongoDB unique index on `normalizedTitle` returning `409 DUPLICATE_TITLE` across all users, including hidden and rejected requests.
3. **Controlled Status Lifecycle**: `PENDING → UNDER_REVIEW → APPROVED → IN_PROGRESS → COMPLETED`, with `REJECTED` allowed from `PENDING` or `UNDER_REVIEW`.
4. **Real-Time Analytics**: All user and admin metrics computed directly from MongoDB queries and aggregation pipelines.
