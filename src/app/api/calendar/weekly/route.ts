import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

interface WeeklySummary {
  weekStart: string; // ISO date (Monday)
  weekEnd: string;   // ISO date (Sunday)
  totalLiters: number;
  totalCost: number;
  entryCount: number;
  entries: {
    id: string;
    date: string;
    odometer: number;
    litersAdded: number;
    cost: number | null;
    fuelType: { name: string };
  }[];
}

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const entries = await prisma.fuelEntry.findMany({
    where: { userId: session.user.id },
    orderBy: { date: "asc" },
    include: { fuelType: { select: { name: true } } },
  });

  // Group entries by ISO week (Monday–Sunday)
  const weekMap = new Map<string, WeeklySummary>();

  for (const entry of entries) {
    const d = new Date(entry.date);
    // Get Monday of that week using UTC methods to avoid timezone shifts
    const dayOfWeek = d.getUTCDay(); // 0=Sun, 1=Mon, ...
    const monday = new Date(d);
    monday.setUTCDate(d.getUTCDate() - ((dayOfWeek + 6) % 7));
    monday.setUTCHours(0, 0, 0, 0);
    const sunday = new Date(monday);
    sunday.setUTCDate(monday.getUTCDate() + 6);
    sunday.setUTCHours(23, 59, 59, 999);

    const weekKey = monday.toISOString().slice(0, 10);

    const week = weekMap.get(weekKey);
    if (week) {
      week.totalLiters += entry.litersAdded;
      week.totalCost += entry.cost ?? 0;
      week.entryCount += 1;
      week.entries.push({
        id: entry.id,
        date: entry.date.toISOString(),
        odometer: entry.odometer,
        litersAdded: entry.litersAdded,
        cost: entry.cost,
        fuelType: { name: entry.fuelType.name },
      });
    } else {
      weekMap.set(weekKey, {
        weekStart: monday.toISOString(),
        weekEnd: sunday.toISOString(),
        totalLiters: entry.litersAdded,
        totalCost: entry.cost ?? 0,
        entryCount: 1,
        entries: [
          {
            id: entry.id,
            date: entry.date.toISOString(),
            odometer: entry.odometer,
            litersAdded: entry.litersAdded,
            cost: entry.cost,
            fuelType: { name: entry.fuelType.name },
          },
        ],
      });
    }
  }

  const weeks = Array.from(weekMap.values()).sort(
    (a, b) => new Date(a.weekStart).getTime() - new Date(b.weekStart).getTime()
  );

  // Round values
  for (const w of weeks) {
    w.totalLiters = Math.round(w.totalLiters * 100) / 100;
    w.totalCost = Math.round(w.totalCost * 100) / 100;
  }

  return NextResponse.json({ weeks });
}
