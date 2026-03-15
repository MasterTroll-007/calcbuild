import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const VALID_STATUSES = ["koncept", "odeslano", "schvaleno", "zamitnuto"];

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const quote = await prisma.quote.findUnique({
      where: { id },
      include: {
        client: true,
        items: { orderBy: { sortOrder: "asc" } },
      },
    });
    if (!quote) {
      return NextResponse.json({ error: "Nabídka nenalezena" }, { status: 404 });
    }
    return NextResponse.json(quote);
  } catch (error) {
    console.error("GET /api/quotes/[id] error:", error);
    return NextResponse.json(
      { error: "Chyba při načítání nabídky" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const data: Record<string, unknown> = {};
    if (body.clientId !== undefined) data.clientId = body.clientId;
    if (body.buildAddress !== undefined) data.buildAddress = body.buildAddress;
    if (body.description !== undefined) data.description = body.description;

    // SEC-5: Validate status enum
    if (body.status !== undefined) {
      if (!VALID_STATUSES.includes(body.status)) {
        return NextResponse.json(
          { error: "Neplatný status. Povolené hodnoty: " + VALID_STATUSES.join(", ") },
          { status: 400 }
        );
      }
      data.status = body.status;
    }

    if (body.validDays !== undefined) {
      const validDays = parseInt(body.validDays);
      if (isNaN(validDays) || validDays < 1) {
        return NextResponse.json(
          { error: "Platnost musí být kladné celé číslo" },
          { status: 400 }
        );
      }
      data.validDays = validDays;
    }

    if (body.notes !== undefined) data.notes = body.notes;
    if (body.vatEnabled !== undefined) data.vatEnabled = body.vatEnabled;

    if (body.vatRate !== undefined) {
      const vatRate = parseFloat(body.vatRate);
      if (isNaN(vatRate) || vatRate < 0) {
        return NextResponse.json(
          { error: "Sazba DPH musí být nezáporné číslo" },
          { status: 400 }
        );
      }
      data.vatRate = vatRate;
    }

    const quote = await prisma.quote.update({
      where: { id },
      data,
      include: {
        client: true,
        items: { orderBy: { sortOrder: "asc" } },
      },
    });

    return NextResponse.json(quote);
  } catch (error) {
    console.error("PUT /api/quotes/[id] error:", error);
    return NextResponse.json(
      { error: "Chyba při aktualizaci nabídky" },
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
    await prisma.quote.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/quotes/[id] error:", error);
    return NextResponse.json(
      { error: "Chyba při mazání nabídky" },
      { status: 500 }
    );
  }
}
