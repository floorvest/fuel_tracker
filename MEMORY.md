# Project Memory

> Auto-maintained by AICC Code Agent. Do not edit manually.

## [2026-12-01] Fix Docker build & verify calendar feature

**Run ID:** 2d6e8ce0-3931-49c4-8c59-c63c455edf93
**Branch:** main
**Files:** Dockerfile, src/app/layout.tsx
**Task:** Add feature for generate a fuel consumption every week in calendar
**Summary:** The weekly fuel consumption calendar feature was already implemented in a prior WIP commit. Changes made: (1) Added ENV NODE_ENV=production to the Dockerfile builder stage to fix a Next.js 16/React 19 prerendering crash on _global-error. (2) Removed the duplicate fuel-tracker/ scaffold directory. (3) Removed unsupported eslint key from next.config.ts. Verified the build passes and calendar page re

---

# Project Memory

> Auto-maintained by AICC Code Agent. Do not edit manually.

## [2026-07-15] Build full-stack Next.js fuel tracker app

**Run ID:** 5cf3563a-f2e6-4c02-9778-7de62d1e01af
**Branch:** main
**Files:** Dockerfile, package-lock.json, package.json, src/app/(auth)/login/page.tsx
**Task:** Build a simple fuel tracker using NEXTJs. Read the docs

Agreed implementation plan:
## Summary
Build a full‑stack Next.js 14 (App Router) fuel tracker with PostgreSQL (via Prisma) and Tailwind CSS. The application will allow users to manage fuel types, log refueling entries, automatically compute f
**Summary:** Scaffolded a complete Next.js 14 (App Router) fuel tracker application with:
- PostgreSQL + Prisma ORM (User, FuelType, FuelEntry models)
- NextAuth.js authentication (credentials provider, JWT sessions)
- Full CRUD: fuel types, fuel entries with automatic consumption calculation
- Dashboard with summary stats (total entries, liters, cost, average consumption)
- Profile management (update name/ema
