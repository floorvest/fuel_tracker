import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { computeAverageConsumption } from "@/lib/calculations";

interface FuelEntryWithFuelType {
  id: string;
  date: Date;
  odometer: number;
  litersAdded: number;
  cost: number | null;
  consumptionLper100km: number | null;
  fuelType: { name: string };
}

interface DailyAggregate {
  date: string;
  entries: number;
  liters: number;
  cost: number;
}

interface WeeklyCompilation {
  week: number;
  year: number;
  weekStart: string;
  weekEnd: string;
  totalEntries: number;
  totalLiters: number;
  totalCost: number;
  averageConsumption: number | null;
  days: DailyAggregate[];
}

/**
 * ISO 8601 week number of a date.
 * Uses the standard algorithm: Thursday of the week determines the year,
 * and January 4th is always in week 1.
 */
function getISOWeek(date: Date): { week: number; year: number } {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);

  // Get day of week where Monday = 0, Sunday = 6
  const dayOfWeek = (d.getDay() + 6) % 7;

  // Set to Thursday of the same ISO week
  d.setDate(d.getDate() + 3 - dayOfWeek);

  // Thursday's year is the ISO year
  const isoYear = d.getFullYear();

  // January 4th is always in ISO week 1
  const jan4 = new Date(isoYear, 0, 4);
  const jan4Day = (jan4.getDay() + 6) % 7;

  // Monday of ISO week 1
  const week1Monday = new Date(isoYear, 0, 4 - jan4Day);

  // Days between the Thursday and week 1 Monday
  const diffDays = (d.getTime() - week1Monday.getTime()) / 86400000;

  const week = Math.floor(diffDays / 7) + 1;

  return { week, year: isoYear };
}

function getWeekStart(week: number, year: number): Date {
  const jan4 = new Date(year, 0, 4);
  const dayOfWeek = (jan4.getDay() + 6) % 7; // Monday = 0
  const mondayOfWeek1 = new Date(jan4);
  mondayOfWeek1.setDate(jan4.getDate() - dayOfWeek);
  const weekStart = new Date(mondayOfWeek1);
  weekStart.setDate(mondayOfWeek1.getDate() + (week - 1) * 7);
  return weekStart;
}

/**
 * Validate and parse year/month query parameters.
 * Returns parsed values or null if invalid.
 */
function parseYearMonth(
  yearParam: string | null,
  monthParam: string | null,
): { year: number; month: number } | null {
  if (yearParam === null) return null;

  const year = parseInt(yearParam, 10);
  if (!Number.isFinite(year) || year < 2000 || year > 2100) {
    return null;
  }

  if (monthParam !== null) {
    const month = parseInt(monthParam, 10);
    if (!Number.isFinite(month) || month < 0 || month > 11) {
      return null;
    }
    return { year, month };
  }

  return null; // month is required for filtering in this endpoint
}

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const yearParam = searchParams.get("year");
  const monthParam = searchParams.get("month");

  const parsed = parseYearMonth(yearParam, monthParam);

  const entries = (await prisma.fuelEntry.findMany({
    where: { userId: session.user.id },
    orderBy: { date: "asc" },
    include: { fuelType: true },
  })) as unknown as FuelEntryWithFuelType[];

  // Group entries by ISO week
  const weekMap = new Map<string, {
    entries: FuelEntryWithFuelType[];
    days: Map<string, { entries: number; liters: number; cost: number }>;
  }>();

  for (const entry of entries) {
    const { week, year: isoYear } = getISOWeek(new Date(entry.date));
    const key = `${isoYear}-W${String(week).padStart(2, "0")}`;
    const dateKey = entry.date.toISOString().slice(0, 10);

    if (!weekMap.has(key)) {
      weekMap.set(key, {
        entries: [],
        days: new Map(),
      });
    }

    const weekData = weekMap.get(key)!;
    weekData.entries.push(entry);

    if (!weekData.days.has(dateKey)) {
      weekData.days.set(dateKey, { entries: 0, liters: 0, cost: 0 });
    }
    const dayData = weekData.days.get(dateKey)!;
    dayData.entries += 1;
    dayData.liters += entry.litersAdded;
    dayData.cost += entry.cost || 0;
  }

  const compilations: WeeklyCompilation[] = [];

  for (const [key, data] of weekMap) {
    const [yearStr, weekStr] = key.split("-W");
    const weekNum = parseInt(weekStr, 10);
    const yearNum = parseInt(yearStr, 10);
    const weekStart = getWeekStart(weekNum, yearNum);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);

    // Filter by year/month if provided and valid
    if (parsed) {
      if (yearNum !== parsed.year) continue;
      // Include if any day of the week falls in that month
      const weekStartMonth = weekStart.getMonth();
      const weekEndMonth = weekEnd.getMonth();
      if (weekStartMonth !== parsed.month && weekEndMonth !== parsed.month) continue;
    }

    const totalEntries = data.entries.length;
    const totalLiters = data.entries.reduce((sum, e) => sum + e.litersAdded, 0);
    const totalCost = data.entries.reduce((sum, e) => sum + (e.cost || 0), 0);
    const averageConsumption = computeAverageConsumption(data.entries);

    const days: DailyAggregate[] = [];
    for (const [dateKey, dayData] of data.days) {
      days.push({
        date: dateKey,
        entries: dayData.entries,
        liters: Math.round(dayData.liters * 100) / 100,
        cost: Math.round(dayData.cost * 100) / 100,
      });
    }
    days.sort((a, b) => a.date.localeCompare(b.date));

    compilations.push({
      week: weekNum,
      year: yearNum,
      weekStart: weekStart.toISOString().slice(0, 10),
      weekEnd: weekEnd.toISOString().slice(0, 10),
      totalEntries,
      totalLiters: Math.round(totalLiters * 100) / 100,
      totalCost: Math.round(totalCost * 100) / 100,
      averageConsumption,
      days,
    });
  }

  compilations.sort((a, b) => {
    if (a.year !== b.year) return b.year - a.year;
    return b.week - a.week;
  });

  return NextResponse.json(compilations);
}