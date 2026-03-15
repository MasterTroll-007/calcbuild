import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import type { QuoteItem } from "@prisma/client";

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const original = await prisma.quote.findUnique({
      where: { id },
      include: { items: { orderBy: { sortOrder: "asc" } } },
    });

    if (!original) {
      return NextResponse.json({ error: "Nabídka nenalezena" }, { status: 404 });
    }

    // Generate next quote number
    const year = new Date().getFullYear();
    const lastQuote = await prisma.quote.findFirst({
      where: { number: { startsWith: `NAB-${year}-` } },
      orderBy: { number: "desc" },
    });

    let nextNum = 1;
    if (lastQuote) {
      const parts = lastQuote.number.split("-");
      nextNum = parseInt(parts[2], 10) + 1;
    }
    const number = `NAB-${year}-${String(nextNum).padStart(3, "0")}`;

    const duplicate = await prisma.quote.create({
      data: {
        number,
        clientId: original.clientId,
        buildAddress: original.buildAddress,
        description: original.description + " (kopie)",
        status: "koncept",
        validDays: original.validDays,
        notes: original.notes,
        vatEnabled: original.vatEnabled,
        vatRate: original.vatRate,
        items: {
          create: original.items.map((item: QuoteItem) => ({
            name: item.name,
            unit: item.unit,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            discount: item.discount,
            sortOrder: item.sortOrder,
          })),
        },
      },
      include: {
        client: true,
        items: { orderBy: { sortOrder: "asc" } },
      },
    });

    return NextResponse.json(duplicate, { status: 201 });
  } catch (error) {
    console.error("POST /api/quotes/[id]/duplicate error:", error);
    return NextResponse.json(
      { error: "Chyba při duplikování nabídky" },
      { status: 500 }
    );
  }
}
