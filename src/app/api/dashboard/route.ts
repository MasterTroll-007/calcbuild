import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import type { Quote, QuoteItem, Client } from "@prisma/client";

type QuoteWithRelations = Quote & { items: QuoteItem[]; client: Client };

export async function GET() {
  try {
    const [totalQuotes, quotes, totalClients] = await Promise.all([
      prisma.quote.count(),
      prisma.quote.findMany({
        include: { items: true, client: true },
        orderBy: { createdAt: "desc" },
      }),
      prisma.client.count(),
    ]);

    // Calculate stats
    const schvaleno = quotes.filter((q: QuoteWithRelations) => q.status === "schvaleno");
    const acceptedRate = totalQuotes > 0 ? (schvaleno.length / totalQuotes) * 100 : 0;

    // Revenue pipeline = sum of all non-rejected quotes
    let pipeline = 0;
    let acceptedRevenue = 0;

    for (const q of quotes) {
      const qTotal = q.items.reduce(
        (sum: number, item: QuoteItem) => sum + item.quantity * item.unitPrice * (1 - item.discount / 100),
        0
      );
      if (q.status !== "zamitnuto") {
        pipeline += qTotal;
      }
      if (q.status === "schvaleno") {
        acceptedRevenue += qTotal;
      }
    }

    const recentQuotes = quotes.slice(0, 10).map((q: QuoteWithRelations) => {
      const total = q.items.reduce(
        (sum: number, item: QuoteItem) => sum + item.quantity * item.unitPrice * (1 - item.discount / 100),
        0
      );
      return {
        id: q.id,
        number: q.number,
        clientName: q.client.name,
        status: q.status,
        total,
        createdAt: q.createdAt,
      };
    });

    const statusCounts = {
      koncept: quotes.filter((q: QuoteWithRelations) => q.status === "koncept").length,
      odeslano: quotes.filter((q: QuoteWithRelations) => q.status === "odeslano").length,
      schvaleno: schvaleno.length,
      zamitnuto: quotes.filter((q: QuoteWithRelations) => q.status === "zamitnuto").length,
    };

    return NextResponse.json({
      totalQuotes,
      totalClients,
      acceptedRate: Math.round(acceptedRate),
      pipeline,
      acceptedRevenue,
      recentQuotes,
      statusCounts,
    });
  } catch (error) {
    console.error("GET /api/dashboard error:", error);
    return NextResponse.json(
      { error: "Chyba při načítání přehledu" },
      { status: 500 }
    );
  }
}
