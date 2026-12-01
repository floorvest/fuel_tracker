import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { computeAverageConsumption } from "@/lib/calculations";

interface WeekBucket {
  weekNumber: number;
  year: number;
  entries: {
    id: string;
    date: Date;
    litersAdded: number;
    cost: number | null;
    consumptionLper100km: number | null;
  }[];
}

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id;
  const { searchParams } = new URL(request.url);
  const year = parseInt(searchParams.get("year") || String(new Date().getFullYear()), 10);
  const month = parseInt(searchParams.get("month") || String(new Date().getMonth() + 1), 10);

  // Get entries spanning full weeks that overlap the target month
  const monthStart = new Date(year, month - 1, 1);
  const monthEnd = new Date(year, month, 0, 23, 59, 59, 999);

  const rangeStart = new Date(monthStart);
  rangeStart.setDate(rangeStart.getDate() - rangeStart.getDay());
  const rangeEnd = new Date(monthEnd);
  rangeEnd.setDate(rangeEnd.getDate() + (6 - rangeEnd.getDay()));

  const entries = await prisma.fuelEntry.findMany({
    where: {
      userId,
      date: {
        gte: rangeStart,
        lte: rangeEnd,
      },
    },
    orderBy: { date: "asc" },
    select: {
      id: true,
      date: true,
      litersAdded: true,
      cost: true,
      consumptionLper100km: true,
    },
  });

  function getISOWeek(d: Date): { year: number; week: number } {
    const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    date.setUTCDate(date.getUTCDate() + 4 - (date.getUTCDay() || 7));
    const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
    const weekNo = Math.ceil(((date.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
    return { year: date.getUTCFullYear(), week: weekNo };
  }

  const weekMap = new Map<string, WeekBucket>();

  for (const entry of entries) {
    const { year: wy, week } = getISOWeek(entry.date);
    const key = `${wy}-W${String(week).padStart(2, "0")}`;

    if (!weekMap.has(key)) {
      weekMap.set(key, { weekNumber: week, year: wy, entries: [] });
    }
    weekMap.get(key)!.entries.push(entry);
  }

  const weeks: {
    key: string;
    weekNumber: number;
    year: number;
    totalLiters: number;
    totalCost: number;
    averageConsumption: number | null;
    entryCount: number;
    days: string[];
  }[] = [];

  for (const [key, bucket] of weekMap) {
    const totalLiters =
      Math.round(bucket.entries.reduce((sum, e) => sum + e.litersAdded, 0) * 100) / 100;
    const totalCost =
      Math.round(bucket.entries.reduce((sum, e) => sum + (e.cost || 0), 0) * 100) / 100;
    const averageConsumption = computeAverageConsumption(
      bucket.entries.map((e) => ({ consumptionLper100km: e.consumptionLper100km })),
    );
    const days = bucket.entries.map((e) => e.date.toISOString().split("T")[0]);

    weeks.push({
      key,
      weekNumber: bucket.weekNumber,
      year: bucket.year,
      totalLiters,
      totalCost,
      averageConsumption,
      entryCount: bucket.entries.length,
      days,
    });
  }

  weeks.sort((a, b) => a.key.localeCompare(b.key));

  return NextResponse.json({ weeks, year, month });
}