import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const fuelTypes = await prisma.fuelType.findMany({
    where: { userId: session.user.id },
    orderBy: { name: "asc" },
  });

  return NextResponse.json(fuelTypes);
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { name, unit, description } = await request.json();

    if (!name || !unit) {
      return NextResponse.json({ error: "Name and unit are required" }, { status: 400 });
    }

    const fuelType = await prisma.fuelType.create({
      data: {
        name,
        unit,
        description,
        userId: session.user.id,
      },
    });

    return NextResponse.json(fuelType, { status: 201 });
  } catch (error: any) {
    if (error?.code === "P2002") {
      return NextResponse.json({ error: "Fuel type name already exists" }, { status: 409 });
    }
    console.error("Create fuel type error:", error);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}