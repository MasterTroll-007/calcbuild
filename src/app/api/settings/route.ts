import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    let settings = await prisma.settings.findUnique({ where: { id: "default" } });
    if (!settings) {
      settings = await prisma.settings.create({
        data: { id: "default" },
      });
    }
    return NextResponse.json(settings);
  } catch (error) {
    console.error("GET /api/settings error:", error);
    return NextResponse.json(
      { error: "Chyba při načítání nastavení" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const settings = await prisma.settings.upsert({
      where: { id: "default" },
      update: {
        companyName: body.companyName ?? "",
        ico: body.ico ?? "",
        dic: body.dic ?? "",
        address: body.address ?? "",
        bankAccount: body.bankAccount ?? "",
        phone: body.phone ?? "",
        email: body.email ?? "",
        defaultValidity: parseInt(body.defaultValidity) || 30,
        defaultNotes: body.defaultNotes ?? "",
        vatPayer: body.vatPayer ?? true,
      },
      create: {
        id: "default",
        companyName: body.companyName ?? "",
        ico: body.ico ?? "",
        dic: body.dic ?? "",
        address: body.address ?? "",
        bankAccount: body.bankAccount ?? "",
        phone: body.phone ?? "",
        email: body.email ?? "",
        defaultValidity: parseInt(body.defaultValidity) || 30,
        defaultNotes: body.defaultNotes ?? "",
        vatPayer: body.vatPayer ?? true,
      },
    });
    return NextResponse.json(settings);
  } catch (error) {
    console.error("PUT /api/settings error:", error);
    return NextResponse.json(
      { error: "Chyba při ukládání nastavení" },
      { status: 500 }
    );
  }
}
