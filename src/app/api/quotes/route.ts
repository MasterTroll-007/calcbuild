import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const status = request.nextUrl.searchParams.get("status");
    const clientId = request.nextUrl.searchParams.get("clientId");

    const where: Record<string, unknown> = {};
    if (status) {
      const VALID_STATUSES = ["koncept", "odeslano", "schvaleno", "zamitnuto"];
      if (!VALID_STATUSES.includes(status)) {
        return NextResponse.json(
          { error: "Neplatný status. Povolené hodnoty: " + VALID_STATUSES.join(", ") },
          { status: 400 }
        );
      }
      where.status = status;
    }
    if (clientId) where.clientId = clientId;

    const quotes = await prisma.quote.findMany({
      where,
      include: {
        client: true,
        items: { orderBy: { sortOrder: "asc" } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(quotes);
  } catch (error) {
    console.error("GET /api/quotes error:", error);
    return NextResponse.json(
      { error: "Chyba při načítání nabídek" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate required fields
    if (!body.clientId || typeof body.clientId !== "string" || !body.clientId.trim()) {
      return NextResponse.json(
        { error: "Pole 'clientId' je povinné" },
        { status: 400 }
      );
    }

    // Generate next quote number
    const year = new Date().getFullYear();
    const lastQuote = await prisma.quote.findFirst({
      where: {
        number: { startsWith: `NAB-${year}-` },
      },
      orderBy: { number: "desc" },
    });

    let nextNum = 1;
    if (lastQuote) {
      const parts = lastQuote.number.split("-");
      nextNum = parseInt(parts[2], 10) + 1;
    }
    const number = `NAB-${year}-${String(nextNum).padStart(3, "0")}`;

    // Get default settings for notes and validity
    const settings = await prisma.settings.findUnique({ where: { id: "default" } });

    const quote = await prisma.quote.create({
      data: {
        number,
        clientId: body.clientId,
        buildAddress: body.buildAddress || "",
        description: body.description || "",
        status: "koncept",
        validDays: settings?.defaultValidity || 30,
        notes: settings?.defaultNotes || "",
        vatEnabled: settings?.vatPayer ?? true,
        vatRate: 21,
      },
      include: {
        client: true,
        items: true,
      },
    });

    return NextResponse.json(quote, { status: 201 });
  } catch (error) {
    console.error("POST /api/quotes error:", error);
    return NextResponse.json(
      { error: "Chyba při vytváření nabídky" },
      { status: 500 }
    );
  }
}
