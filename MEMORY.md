# Project Memory

> Auto-maintained by AICC Code Agent. Do not edit manually.

## [2026-12-01] Fix week end date off-by-one in calendar API

**Run ID:** 47770b19-7fee-4b19-82e2-3e69451d1b79
**Branch:** fix/fueltracker-1-create-weekly-fuel-compilation-0ff85b3b
**Files:** src/app/api/calendar/weekly/route.ts
**Task:** Fix what failed in the browser tests:
- "User views the weekly fuel compilation calendar page with existing entries", step 2 (Verify week label format): The label format has correct structure (W49, month short names, year on end date) but the date range is incorrect. The label shows 'Nov 30 – Dec 7,
**Summary:** Changed the weekly calendar API route to use UTC Date methods (getUTCDay, getUTCDate, setUTCDate, setUTCHours) instead of local-time methods. Previously, setHours(23,59,59,999) on Sunday in a local timezone behind UTC would push the ISO timestamp into Monday, causing the weekEnd to be one day too far. Now all week boundary calculations are timezone-safe.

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
