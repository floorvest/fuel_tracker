# Project Memory

> Auto-maintained by AICC Code Agent. Do not edit manually.

## [2026-12-01] Add weekly fuel consumption calendar view

**Run ID:** dbba07a1-3bc4-41e1-8d3d-c8fedcb63766
**Branch:** main
**Files:** src/app/(dashboard)/calendar/page.tsx, src/app/api/calendar/weekly-consumption/route.ts, src/components/Navbar.tsx
**Task:** Add feature for generate a fuel consumption every week in calendar
**Summary:** Added a calendar feature showing weekly fuel consumption:

1. New API route `GET /api/calendar/weekly-consumption?year=&month=` that authenticates the user, fetches fuel entries, groups them by ISO week, and returns weekly aggregates (total liters, total cost, average consumption, entry count, days with entries).

2. New calendar page at `/calendar` with a monthly grid where days with fuel entries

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
