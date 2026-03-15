import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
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

    const item = await prisma.catalogItem.update({
      where: { id },
      data: {
        name: body.name.trim(),
        unit: body.unit.trim(),
        unitPrice,
        category: body.category.trim(),
      },
    });
    return NextResponse.json(item);
  } catch (error) {
    console.error("PUT /api/catalog/[id] error:", error);
    return NextResponse.json(
      { error: "Chyba při aktualizaci položky ceníku" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await prisma.catalogItem.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/catalog/[id] error:", error);
    return NextResponse.json(
      { error: "Chyba při mazání položky ceníku" },
      { status: 500 }
    );
  }
}
