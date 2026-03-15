import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; itemId: string }> }
) {
  try {
    const { itemId } = await params;
    const body = await request.json();

    const data: Record<string, unknown> = {};

    if (body.name !== undefined) {
      if (typeof body.name !== "string" || !body.name.trim()) {
        return NextResponse.json(
          { error: "Název položky nemůže být prázdný" },
          { status: 400 }
        );
      }
      data.name = body.name.trim();
    }

    if (body.unit !== undefined) {
      if (typeof body.unit !== "string" || !body.unit.trim()) {
        return NextResponse.json(
          { error: "Měrná jednotka nemůže být prázdná" },
          { status: 400 }
        );
      }
      data.unit = body.unit.trim();
    }

    if (body.quantity !== undefined) {
      const quantity = parseFloat(body.quantity);
      if (isNaN(quantity) || quantity < 0) {
        return NextResponse.json(
          { error: "Množství musí být nezáporné číslo" },
          { status: 400 }
        );
      }
      data.quantity = quantity;
    }

    if (body.unitPrice !== undefined) {
      const unitPrice = parseFloat(body.unitPrice);
      if (isNaN(unitPrice) || unitPrice < 0) {
        return NextResponse.json(
          { error: "Jednotková cena musí být nezáporné číslo" },
          { status: 400 }
        );
      }
      data.unitPrice = unitPrice;
    }

    if (body.discount !== undefined) {
      const discount = parseFloat(body.discount);
      if (isNaN(discount) || discount < 0 || discount > 100) {
        return NextResponse.json(
          { error: "Sleva musí být číslo mezi 0 a 100" },
          { status: 400 }
        );
      }
      data.discount = discount;
    }

    if (body.sortOrder !== undefined) {
      const sortOrder = parseInt(body.sortOrder);
      if (isNaN(sortOrder)) {
        return NextResponse.json(
          { error: "Pořadí musí být celé číslo" },
          { status: 400 }
        );
      }
      data.sortOrder = sortOrder;
    }

    const item = await prisma.quoteItem.update({
      where: { id: itemId },
      data,
    });

    return NextResponse.json(item);
  } catch (error) {
    console.error("PUT /api/quotes/[id]/items/[itemId] error:", error);
    return NextResponse.json(
      { error: "Chyba při aktualizaci položky" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string; itemId: string }> }
) {
  try {
    const { itemId } = await params;
    await prisma.quoteItem.delete({ where: { id: itemId } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/quotes/[id]/items/[itemId] error:", error);
    return NextResponse.json(
      { error: "Chyba při mazání položky" },
      { status: 500 }
    );
  }
}
