import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { calculateConsumption } from "@/lib/calculations";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const entries = await prisma.fuelEntry.findMany({
    where: { userId: session.user.id },
    orderBy: { date: "desc" },
    include: { fuelType: true },
  });

  return NextResponse.json(entries);
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { fuelTypeId, date, odometer, litersAdded, cost } = await request.json();

    if (!fuelTypeId || !date || !odometer || !litersAdded) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const parsedOdometer = parseFloat(odometer);
    const parsedLiters = parseFloat(litersAdded);
    const parsedCost = cost ? parseFloat(cost) : null;

    if (parsedOdometer <= 0 || parsedLiters <= 0) {
      return NextResponse.json({ error: "Invalid values" }, { status: 400 });
    }

    // verify fuel type belongs to user
    const fuelType = await prisma.fuelType.findUnique({ where: { id: fuelTypeId } });
    if (!fuelType || fuelType.userId !== session.user.id) {
      return NextResponse.json({ error: "Invalid fuel type" }, { status: 400 });
    }

    // get previous entry for consumption calculation
    const previousEntry = await prisma.fuelEntry.findFirst({
      where: { userId: session.user.id },
      orderBy: { date: "desc" },
    });

    const { consumptionLper100km, pricePerLiter } = calculateConsumption(
      parsedOdometer,
      previousEntry?.odometer ?? null,
      parsedLiters,
      parsedCost,
    );

    const entry = await prisma.fuelEntry.create({
      data: {
        userId: session.user.id,
        fuelTypeId,
        date: new Date(date),
        odometer: parsedOdometer,
        litersAdded: parsedLiters,
        cost: parsedCost,
        pricePerLiter,
        consumptionLper100km,
      },
      include: { fuelType: true },
    });

    return NextResponse.json(entry, { status: 201 });
  } catch (error) {
    console.error("Create entry error:", error);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}