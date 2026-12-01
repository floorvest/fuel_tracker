import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { computeAverageConsumption } from "@/lib/calculations";

function getISOWeekNumber(date: Date): number {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}

function getWeekStartDate(year: number, weekNumber: number): Date {
  const jan4 = new Date(Date.UTC(year, 0, 4));
  const monday = new Date(jan4);
  monday.setUTCDate(jan4.getUTCDate() - (jan4.getUTCDay() || 7) + 1);
  monday.setUTCDate(monday.getUTCDate() + (weekNumber - 1) * 7);
  return monday;
}

interface WeeklyAggregate {
  weekNumber: number;
  year: number;
  startDate: string;
  endDate: string;
  totalLiters: number;
  totalCost: number;
  averageConsumption: number | null;
  entryCount: number;
  entries: {
    id: string;
    date: string;
    odometer: number;
    litersAdded: number;
    cost: number | null;
    consumptionLper100km: number | null;
    fuelType: { name: string };
  }[];
}

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const yearParam = searchParams.get("year");
  const monthParam = searchParams.get("month");

  const userId = session.user.id;

  const entries = await prisma.fuelEntry.findMany({
    where: { userId },
    orderBy: { date: "asc" },
    include: { fuelType: true },
  });

  // Group entries by ISO week
  const weekMap = new Map<string, WeeklyAggregate>();

  for (const entry of entries) {
    const weekNumber = getISOWeekNumber(entry.date);
    const year = entry.date.getFullYear();
    const key = `${year}-W${weekNumber}`;

    if (!weekMap.has(key)) {
      const startDate = getWeekStartDate(year, weekNumber);
      const endDate = new Date(startDate);
      endDate.setUTCDate(endDate.getUTCDate() + 6);

      weekMap.set(key, {
        weekNumber,
        year,
        startDate: startDate.toISOString().split("T")[0],
        endDate: endDate.toISOString().split("T")[0],
        totalLiters: 0,
        totalCost: 0,
        averageConsumption: null,
        entryCount: 0,
        entries: [],
      });
    }

    const week = weekMap.get(key)!;
    week.totalLiters += entry.litersAdded;
    week.totalCost += entry.cost || 0;
    week.entryCount += 1;
    week.entries.push({
      id: entry.id,
      date: entry.date.toISOString(),
      odometer: entry.odometer,
      litersAdded: entry.litersAdded,
      cost: entry.cost,
      consumptionLper100km: entry.consumptionLper100km,
      fuelType: { name: entry.fuelType.name },
    });
  }

  // Compute average consumption per week
  for (const week of weekMap.values()) {
    week.totalLiters = Math.round(week.totalLiters * 100) / 100;
    week.totalCost = Math.round(week.totalCost * 100) / 100;
    week.averageConsumption = computeAverageConsumption(week.entries);
  }

  let weeks = Array.from(weekMap.values());

  // Filter by year and month if provided
  if (yearParam) {
    const year = parseInt(yearParam, 10);
    weeks = weeks.filter((w) => w.year === year);
  }
  if (monthParam && yearParam) {
    const year = parseInt(yearParam, 10);
    const month = parseInt(monthParam, 10);
    weeks = weeks.filter((w) => {
      const start = new Date(w.startDate);
      return start.getUTCFullYear() === year && start.getUTCMonth() + 1 === month;
    });
  }

  // Sort by date ascending
  weeks.sort((a, b) => a.startDate.localeCompare(b.startDate));

  return NextResponse.json({ weeks });
}