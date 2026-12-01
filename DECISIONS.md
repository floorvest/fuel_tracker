# Decisions Log

> Maintained by AICC Code Agent.

---

## [2026-07-15] Build full-stack Next.js fuel tracker app

**Task:** Build a simple fuel tracker using NEXTJs. Read the docs

Agreed implementation plan:
## Summary
Build a full‑stack Next.js 14 (App Router) fuel tracker with PostgreSQL (via Prisma) and Tailwind CSS. T
**Summary:** Scaffolded a complete Next.js 14 (App Router) fuel tracker application with:
- PostgreSQL + Prisma ORM (User, FuelType, FuelEntry models)
- NextAuth.js authentication (credentials provider, JWT sessions)
- Full CRUD: fuel types, fuel entries with automatic consumption calculation
- Dashboard with su
**Run ID:** 5cf3563a-f2e6-4c02-9778-7de62d1e01af

---

## [2026-12-01] Add weekly fuel compilation calendar page

**Task:** Create a weekly fuel compilation at the calendar

Create a weekly fuel compilation at the calendar
**Summary:** Added a weekly fuel compilation calendar feature with three changes:

1. **New API endpoint** (`src/app/api/entries/weekly/route.ts`): Groups fuel entries by ISO week and returns compiled stats per week (total entries, liters, cost, average consumption, daily breakdown). Supports year/month filterin
**Run ID:** f3c6a377-e332-4238-90f7-a5ad9740c61c

---

## [2026-12-01] Fix ISO week algorithm, input validation, and error handling

**Task:** Fix the following code review issues (attempt 1):

1. [CRITICAL] src/app/(dashboard)/calendar/page.tsx: Missing sanitization of URL parameters: `year` and `month` state values are used directly in the
**Summary:** Fixed 7 code review issues across the calendar page and weekly API route:

1. **Input sanitization (CRITICAL)**: Added `sanitizeYearMonth()` on the client and `parseYearMonth()` in the API to validate year (2000-2100) and month (0-11) before any fetch/database work. Invalid params now skip the reque
**Run ID:** 83e8b3bc-0b81-4847-b0b4-b778cf12ed6e
