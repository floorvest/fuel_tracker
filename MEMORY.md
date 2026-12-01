# Project Memory

> Auto-maintained by AICC Code Agent. Do not edit manually.

## [2026-12-01] Fix ISO week algorithm, input validation, and error handling

**Run ID:** 83e8b3bc-0b81-4847-b0b4-b778cf12ed6e
**Branch:** fix/fueltracker-2-create-a-weekly-fuel-compilati-f3c6a377
**Files:** src/app/(dashboard)/calendar/page.tsx, src/app/api/entries/weekly/route.ts
**Task:** Fix the following code review issues (attempt 1):

1. [CRITICAL] src/app/(dashboard)/calendar/page.tsx: Missing sanitization of URL parameters: `year` and `month` state values are used directly in the fetch call without validation. An attacker could craft a URL that sets these to non-numeric values 
**Summary:** Fixed 7 code review issues across the calendar page and weekly API route:

1. **Input sanitization (CRITICAL)**: Added `sanitizeYearMonth()` on the client and `parseYearMonth()` in the API to validate year (2000-2100) and month (0-11) before any fetch/database work. Invalid params now skip the request and show an error.

2. **API route now included**: The full `src/app/api/entries/weekly/route.ts`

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
