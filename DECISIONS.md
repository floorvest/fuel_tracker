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

## [2026-12-01] Add weekly fuel consumption calendar view

**Task:** Add feature for generate a fuel consumption every week in calendar
**Summary:** Added a weekly fuel consumption calendar feature with three changes:

1. **New API route** `src/app/api/entries/weekly/route.ts` — GET endpoint that groups fuel entries by ISO week, computes per-week totals (liters, cost, average consumption), and accepts `year` and `month` query params for filterin
**Run ID:** ce553dda-8679-46d4-ab9c-fec605346b86
