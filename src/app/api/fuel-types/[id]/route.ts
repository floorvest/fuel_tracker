import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const fuelType = await prisma.fuelType.findUnique({ where: { id } });

  if (!fuelType || fuelType.userId !== session.user.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(fuelType);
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

  const existing = await prisma.fuelType.findUnique({ where: { id } });
  if (!existing || existing.userId !== session.user.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  try {
    const { name, unit, description } = await request.json();

    const fuelType = await prisma.fuelType.update({
      where: { id },
      data: { name, unit, description },
    });

    return NextResponse.json(fuelType);
  } catch (error: any) {
    if (error?.code === "P2002") {
      return NextResponse.json({ error: "Fuel type name already exists" }, { status: 409 });
    }
    console.error("Update fuel type error:", error);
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

  const existing = await prisma.fuelType.findUnique({ where: { id } });
  if (!existing || existing.userId !== session.user.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const entryCount = await prisma.fuelEntry.count({ where: { fuelTypeId: id } });
  if (entryCount > 0) {
    return NextResponse.json(
      { error: "Cannot delete fuel type with existing entries" },
      { status: 400 },
    );
  }

  await prisma.fuelType.delete({ where: { id } });

  return NextResponse.json({ success: true });
}