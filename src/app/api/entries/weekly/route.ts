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

function getISOWeek(date: Date): { week: number; year: number } {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  // Thursday in current week decides the year
  d.setDate(d.getDate() + 3 - ((d.getDay() + 6) % 7));
  const year = d.getFullYear();
  const week = Math.ceil(
    ((d.getTime() - new Date(year, 0, 1).getTime()) / 86400000 + 1) / 7,
  );
  return { week, year: week === 0 ? year - 1 : year };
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

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const yearParam = searchParams.get("year");
  const monthParam = searchParams.get("month");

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
    const { week, year } = getISOWeek(new Date(entry.date));
    const key = `${year}-W${String(week).padStart(2, "0")}`;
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

    // Filter by year/month if provided
    if (yearParam && yearNum !== parseInt(yearParam, 10)) continue;
    if (monthParam) {
      const month = parseInt(monthParam, 10);
      // Include if any day of the week falls in that month
      const weekStartMonth = weekStart.getMonth();
      const weekEndMonth = weekEnd.getMonth();
      if (weekStartMonth !== month && weekEndMonth !== month) continue;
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
