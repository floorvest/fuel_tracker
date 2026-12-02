# Project Memory

> Auto-maintained by AICC Code Agent. Do not edit manually.

## [2026-12-02] Add footer with app name and year

**Run ID:** b75025e0-e503-4e0f-b6cd-573dc4dae73c
**Branch:** main
**Files:** src/app/layout.tsx
**Task:** Show a small footer with the app name and the current year on every page

Add a small, unobtrusive footer at the bottom of the main layout that reads "Fuel Tracker © <current year>". Keep the existing styling conventions. No other changes.
**Summary:** Added a small, unobtrusive footer to the root layout displaying "Fuel Tracker © <current year>" on every page. Uses subtle Tailwind styling with dark mode support, matching existing conventions.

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
