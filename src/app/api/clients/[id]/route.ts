import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const client = await prisma.client.findUnique({
      where: { id },
      include: {
        quotes: {
          orderBy: { createdAt: "desc" },
          include: { items: true },
        },
      },
    });
    if (!client) {
      return NextResponse.json({ error: "Klient nenalezen" }, { status: 404 });
    }
    return NextResponse.json(client);
  } catch (error) {
    console.error("GET /api/clients/[id] error:", error);
    return NextResponse.json(
      { error: "Chyba při načítání klienta" },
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

    // Validate required fields
    if (!body.name || typeof body.name !== "string" || !body.name.trim()) {
      return NextResponse.json(
        { error: "Jméno klienta je povinné" },
        { status: 400 }
      );
    }

    const client = await prisma.client.update({
      where: { id },
      data: {
        name: body.name.trim(),
        email: body.email || "",
        phone: body.phone || "",
        address: body.address || "",
        company: body.company || "",
        ico: body.ico || "",
        notes: body.notes || "",
      },
    });
    return NextResponse.json(client);
  } catch (error) {
    console.error("PUT /api/clients/[id] error:", error);
    return NextResponse.json(
      { error: "Chyba při aktualizaci klienta" },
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
    // Check if client has quotes
    const quotesCount = await prisma.quote.count({ where: { clientId: id } });
    if (quotesCount > 0) {
      return NextResponse.json(
        { error: "Nelze smazat klienta s existujícími nabídkami" },
        { status: 400 }
      );
    }
    await prisma.client.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/clients/[id] error:", error);
    return NextResponse.json(
      { error: "Chyba při mazání klienta" },
      { status: 500 }
    );
  }
}
