import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const category = searchParams.get("category");
    const search = searchParams.get("search");

    const where: Record<string, unknown> = {};
    if (category) where.category = category;
    if (search) {
      where.name = { contains: search };
    }

    const items = await prisma.catalogItem.findMany({
      where,
      orderBy: [{ category: "asc" }, { name: "asc" }],
    });

    return NextResponse.json(items);
  } catch (error) {
    console.error("GET /api/catalog error:", error);
    return NextResponse.json(
      { error: "Chyba při načítání ceníku" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate required fields
    if (!body.name || typeof body.name !== "string" || !body.name.trim()) {
      return NextResponse.json(
        { error: "Název položky je povinný" },
        { status: 400 }
      );
    }

    if (!body.unit || typeof body.unit !== "string" || !body.unit.trim()) {
      return NextResponse.json(
        { error: "Měrná jednotka je povinná" },
        { status: 400 }
      );
    }

    if (!body.category || typeof body.category !== "string" || !body.category.trim()) {
      return NextResponse.json(
        { error: "Kategorie je povinná" },
        { status: 400 }
      );
    }

    const unitPrice = parseFloat(body.unitPrice);
    if (isNaN(unitPrice) || unitPrice < 0) {
      return NextResponse.json(
        { error: "Cena musí být nezáporné číslo" },
        { status: 400 }
      );
    }

    const item = await prisma.catalogItem.create({
      data: {
        name: body.name.trim(),
        unit: body.unit.trim(),
        unitPrice,
        category: body.category.trim(),
        custom: true,
      },
    });
    return NextResponse.json(item, { status: 201 });
  } catch (error) {
    console.error("POST /api/catalog error:", error);
    return NextResponse.json(
      { error: "Chyba při vytváření položky ceníku" },
      { status: 500 }
    );
  }
}
