import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { calculateConsumption } from "@/lib/calculations";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const entry = await prisma.fuelEntry.findUnique({
    where: { id },
    include: { fuelType: true },
  });

  if (!entry || entry.userId !== session.user.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(entry);
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const existing = await prisma.fuelEntry.findUnique({ where: { id } });
  if (!existing || existing.userId !== session.user.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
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

    const fuelType = await prisma.fuelType.findUnique({ where: { id: fuelTypeId } });
    if (!fuelType || fuelType.userId !== session.user.id) {
      return NextResponse.json({ error: "Invalid fuel type" }, { status: 400 });
    }

    // get previous entry (exclude current one)
    const previousEntry = await prisma.fuelEntry.findFirst({
      where: {
        userId: session.user.id,
        id: { not: id },
        date: { lt: new Date(date) },
      },
      orderBy: { date: "desc" },
    });

    const { consumptionLper100km, pricePerLiter } = calculateConsumption(
      parsedOdometer,
      previousEntry?.odometer ?? null,
      parsedLiters,
      parsedCost,
    );

    const entry = await prisma.fuelEntry.update({
      where: { id },
      data: {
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

    return NextResponse.json(entry);
  } catch (error) {
    console.error("Update entry error:", error);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const existing = await prisma.fuelEntry.findUnique({ where: { id } });
  if (!existing || existing.userId !== session.user.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await prisma.fuelEntry.delete({ where: { id } });

  return NextResponse.json({ success: true });
}