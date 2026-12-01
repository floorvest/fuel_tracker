import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

interface WeeklyAggregate {
  weekStart: string;
  weekEnd: string;
  weekNumber: number;
  entries: number;
  totalLiters: number;
  totalCost: number;
  avgConsumption: number | null;
  distanceKm: number | null;
}

function getISOWeekNumber(date: Date): number {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return weekNo;
}

function getWeekStart(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Monday start
  return new Date(d.setDate(diff));
}

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const yearParam = searchParams.get("year");
  const monthParam = searchParams.get("month");

  const now = new Date();
  const year = yearParam ? parseInt(yearParam) : now.getFullYear();
  const month = monthParam ? parseInt(monthParam) - 1 : now.getMonth();

  const monthStart = new Date(year, month, 1);

  // Extend to capture full weeks that overlap this month
  const rangeStart = getWeekStart(monthStart);
  const nextMonthEnd = new Date(year, month + 1, 0);
  const rangeEnd = new Date(nextMonthEnd);
  rangeEnd.setDate(rangeEnd.getDate() + (7 - rangeEnd.getDay() || 7));

  const entries = await prisma.fuelEntry.findMany({
    where: {
      userId: session.user.id,
      date: { gte: rangeStart, lte: rangeEnd },
    },
    orderBy: { date: "asc" },
    include: { fuelType: true },
  });

  // Group entries by week (keyed by Monday's date)
  const weekMap = new Map<string, typeof entries>();

  for (const entry of entries) {
    const weekStart = getWeekStart(entry.date);
    const key = weekStart.toISOString().slice(0, 10);
    if (!weekMap.has(key)) {
      weekMap.set(key, []);
    }
    weekMap.get(key)!.push(entry);
  }

  const weeks: WeeklyAggregate[] = [];

  for (const [weekStartKey, weekEntries] of weekMap) {
    const weekStart = new Date(weekStartKey);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);

    const totalLiters = weekEntries.reduce((s, e) => s + e.litersAdded, 0);
    const totalCost = weekEntries.reduce((s, e) => s + (e.cost || 0), 0);

    const odometers = weekEntries.map((e) => e.odometer);
    const minOdo = Math.min(...odometers);
    const maxOdo = Math.max(...odometers);
    const distanceKm = maxOdo > minOdo ? maxOdo - minOdo : null;

    let avgConsumption: number | null = null;
    if (distanceKm !== null && distanceKm > 0 && totalLiters > 0) {
      avgConsumption = Math.round((totalLiters / distanceKm) * 100 * 100) / 100;
    }

    weeks.push({
      weekStart: weekStartKey,
      weekEnd: weekEnd.toISOString().slice(0, 10),
      weekNumber: getISOWeekNumber(weekStart),
      entries: weekEntries.length,
      totalLiters: Math.round(totalLiters * 100) / 100,
      totalCost: Math.round(totalCost * 100) / 100,
      avgConsumption,
      distanceKm,
    });
  }

  weeks.sort((a, b) => a.weekStart.localeCompare(b.weekStart));

  return NextResponse.json({ year, month: month + 1, weeks });
}
