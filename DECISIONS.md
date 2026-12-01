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

## [2026-12-01] Add weekly fuel compilation calendar view

**Task:** Create weekly fuel compilation at calendar

Create a weekly fuel compilation at the calendar: for each week, show the total fuel used (and cost) as a summary row in the calendar view.
**Summary:** Created a calendar page that displays fuel entries in a monthly grid with weekly summary rows. Added:
- API route `/api/calendar` (GET with year/month params) that fetches fuel entries, groups them by day and week, and returns per-day and per-week totals (liters, cost, entry count)
- Calendar page a
**Run ID:** 1c22cbf9-0475-4922-a814-b903128e3b05
