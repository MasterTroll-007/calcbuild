import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: quoteId } = await params;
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

    // Validate numeric fields
    const quantity = parseFloat(body.quantity);
    if (body.quantity !== undefined && (isNaN(quantity) || quantity < 0)) {
      return NextResponse.json(
        { error: "Množství musí být nezáporné číslo" },
        { status: 400 }
      );
    }

    const unitPrice = parseFloat(body.unitPrice);
    if (body.unitPrice !== undefined && (isNaN(unitPrice) || unitPrice < 0)) {
      return NextResponse.json(
        { error: "Jednotková cena musí být nezáporné číslo" },
        { status: 400 }
      );
    }

    const discount = parseFloat(body.discount);
    if (body.discount !== undefined && (isNaN(discount) || discount < 0 || discount > 100)) {
      return NextResponse.json(
        { error: "Sleva musí být číslo mezi 0 a 100" },
        { status: 400 }
      );
    }

    // Get current max sortOrder
    const maxItem = await prisma.quoteItem.findFirst({
      where: { quoteId },
      orderBy: { sortOrder: "desc" },
    });
    const nextOrder = (maxItem?.sortOrder ?? -1) + 1;

    const item = await prisma.quoteItem.create({
      data: {
        quoteId,
        name: body.name.trim(),
        unit: body.unit.trim(),
        quantity: !isNaN(quantity) ? quantity : 1,
        unitPrice: !isNaN(unitPrice) ? unitPrice : 0,
        discount: !isNaN(discount) ? discount : 0,
        sortOrder: nextOrder,
      },
    });

    return NextResponse.json(item, { status: 201 });
  } catch (error) {
    console.error("POST /api/quotes/[id]/items error:", error);
    return NextResponse.json(
      { error: "Chyba při přidávání položky" },
      { status: 500 }
    );
  }
}
