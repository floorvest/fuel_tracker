# Project Memory

> Auto-maintained by AICC Code Agent. Do not edit manually.

## [2026-12-01] Add weekly fuel consumption calendar view

**Run ID:** ce553dda-8679-46d4-ab9c-fec605346b86
**Branch:** main
**Files:** src/app/(dashboard)/calendar/page.tsx, src/app/api/entries/weekly/route.ts, src/components/Navbar.tsx, src/middleware.ts
**Task:** Add feature for generate a fuel consumption every week in calendar
**Summary:** Added a weekly fuel consumption calendar feature with three changes:

1. **New API route** `src/app/api/entries/weekly/route.ts` — GET endpoint that groups fuel entries by ISO week, computes per-week totals (liters, cost, average consumption), and accepts `year` and `month` query params for filtering.

2. **New calendar page** `src/app/(dashboard)/calendar/page.tsx` — Monthly calendar view with we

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
