import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

interface DaySummary {
  date: string;          // YYYY-MM-DD
  totalLiters: number;
  totalCost: number;
  entryCount: number;
}

interface WeekSummary {
  weekStart: string;     // YYYY-MM-DD (Monday)
  weekEnd: string;       // YYYY-MM-DD (Sunday)
  totalLiters: number;
  totalCost: number;
  entryCount: number;
  days: DaySummary[];
}

function getMonday(d: Date): Date {
  const date = new Date(d);
  const day = date.getDay(); // 0=Sun
  const diff = day === 0 ? -6 : 1 - day;
  date.setDate(date.getDate() + diff);
  date.setHours(0, 0, 0, 0);
  return date;
}

function formatDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const year = parseInt(searchParams.get("year") || String(new Date().getFullYear()), 10);
  const month = parseInt(searchParams.get("month") || String(new Date().getMonth() + 1), 10);

  // First and last day of the requested month
  const firstOfMonth = new Date(year, month - 1, 1);
  const lastOfMonth = new Date(year, month, 0);

  // Expand to capture full weeks: from Monday before or on the 1st, to Sunday after or on the last day
  const rangeStart = getMonday(firstOfMonth);
  const rangeEnd = new Date(lastOfMonth);
  rangeEnd.setDate(rangeEnd.getDate() + (7 - (rangeEnd.getDay() || 7))); // next Sunday
  rangeEnd.setHours(23, 59, 59, 999);

  const entries = await prisma.fuelEntry.findMany({
    where: {
      userId: session.user.id,
      date: {
        gte: rangeStart,
        lte: rangeEnd,
      },
    },
    orderBy: { date: "asc" },
  });

  // Group entries by day
  const dayMap = new Map<string, { totalLiters: number; totalCost: number; count: number }>();
  for (const entry of entries) {
    const key = formatDate(new Date(entry.date));
    const existing = dayMap.get(key) || { totalLiters: 0, totalCost: 0, count: 0 };
    existing.totalLiters += entry.litersAdded;
    existing.totalCost += entry.cost || 0;
    existing.count += 1;
    dayMap.set(key, existing);
  }

  // Build weeks
  const weeks: WeekSummary[] = [];
  const cursor = new Date(rangeStart);

  while (cursor <= rangeEnd) {
    const weekStart = new Date(cursor);
    const weekEnd = new Date(cursor);
    weekEnd.setDate(weekEnd.getDate() + 6);

    const days: DaySummary[] = [];
    let weekLiters = 0;
    let weekCost = 0;
    let weekCount = 0;

    const dayCursor = new Date(weekStart);
    for (let i = 0; i < 7; i++) {
      const key = formatDate(dayCursor);
      const dayData = dayMap.get(key);
      days.push({
        date: key,
        totalLiters: dayData ? Math.round(dayData.totalLiters * 100) / 100 : 0,
        totalCost: dayData ? Math.round(dayData.totalCost * 100) / 100 : 0,
        entryCount: dayData ? dayData.count : 0,
      });
      if (dayData) {
        weekLiters += dayData.totalLiters;
        weekCost += dayData.totalCost;
        weekCount += dayData.count;
      }
      dayCursor.setDate(dayCursor.getDate() + 1);
    }

    weeks.push({
      weekStart: formatDate(weekStart),
      weekEnd: formatDate(weekEnd),
      totalLiters: Math.round(weekLiters * 100) / 100,
      totalCost: Math.round(weekCost * 100) / 100,
      entryCount: weekCount,
      days,
    });

    cursor.setDate(cursor.getDate() + 7);
  }

  return NextResponse.json({ weeks, year, month });
}
