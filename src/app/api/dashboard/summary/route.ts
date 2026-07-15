import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { computeAverageConsumption } from "@/lib/calculations";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id;

  const entries = await prisma.fuelEntry.findMany({
    where: { userId },
    orderBy: { date: "desc" },
    include: { fuelType: true },
  });

  const totalEntries = entries.length;
  const totalLiters = entries.reduce((sum, e) => sum + e.litersAdded, 0);
  const totalCost = entries.reduce((sum, e) => sum + (e.cost || 0), 0);
  const averageConsumption = computeAverageConsumption(entries);
  const lastEntry = entries.length > 0 ? entries[0] : null;

  return NextResponse.json({
    totalEntries,
    totalLiters: Math.round(totalLiters * 100) / 100,
    totalCost: Math.round(totalCost * 100) / 100,
    averageConsumption,
    lastEntry: lastEntry
      ? {
          id: lastEntry.id,
          date: lastEntry.date.toISOString(),
          odometer: lastEntry.odometer,
          litersAdded: lastEntry.litersAdded,
          cost: lastEntry.cost,
          consumptionLper100km: lastEntry.consumptionLper100km,
          fuelType: { name: lastEntry.fuelType.name },
        }
      : null,
  });
}