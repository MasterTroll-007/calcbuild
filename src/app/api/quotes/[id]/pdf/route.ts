import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import type { QuoteItem } from "@prisma/client";

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeNum(value: number): string {
  const num = Number(value);
  if (!Number.isFinite(num)) return "0";
  return String(num);
}

function formatCZK(amount: number): string {
  const num = Number(amount);
  if (!Number.isFinite(num)) return "0";
  return new Intl.NumberFormat("cs-CZ", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(num);
}

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("cs-CZ", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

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

    const settings = await prisma.settings.findUnique({ where: { id: "default" } });

    // Escape all user-provided settings data
    const sCompanyName = escapeHtml(settings?.companyName || "");
    const sIco = escapeHtml(settings?.ico || "");
    const sDic = escapeHtml(settings?.dic || "");
    const sAddress = escapeHtml(settings?.address || "");
    const sPhone = escapeHtml(settings?.phone || "");
    const sEmail = escapeHtml(settings?.email || "");
    const sBankAccount = escapeHtml(settings?.bankAccount || "");

    // Escape all user-provided quote/client data
    const qNumber = escapeHtml(quote.number);
    const qBuildAddress = escapeHtml(quote.buildAddress || "");
    const qDescription = escapeHtml(quote.description || "");
    const qNotes = escapeHtml(quote.notes || "");
    const cName = escapeHtml(quote.client.name);
    const cCompany = escapeHtml(quote.client.company || "");
    const cAddress = escapeHtml(quote.client.address || "");
    const cIco = escapeHtml(quote.client.ico || "");
    const cPhone = escapeHtml(quote.client.phone || "");
    const cEmail = escapeHtml(quote.client.email || "");

    // Calculate totals
    let subtotal = 0;
    const itemRows = quote.items
      .map((item: QuoteItem, i: number) => {
        const lineTotal = item.quantity * item.unitPrice * (1 - item.discount / 100);
        subtotal += lineTotal;
        const itemName = escapeHtml(item.name);
        const itemUnit = escapeHtml(item.unit);
        return `
      <tr>
        <td style="padding: 8px 12px; border-bottom: 1px solid #e5e5e5; text-align: center;">${safeNum(i + 1)}</td>
        <td style="padding: 8px 12px; border-bottom: 1px solid #e5e5e5;">${itemName}</td>
        <td style="padding: 8px 12px; border-bottom: 1px solid #e5e5e5; text-align: center;">${itemUnit}</td>
        <td style="padding: 8px 12px; border-bottom: 1px solid #e5e5e5; text-align: right;">${formatCZK(item.quantity)}</td>
        <td style="padding: 8px 12px; border-bottom: 1px solid #e5e5e5; text-align: right;">${formatCZK(item.unitPrice)} Kč</td>
        <td style="padding: 8px 12px; border-bottom: 1px solid #e5e5e5; text-align: center;">${item.discount > 0 ? safeNum(item.discount) + " %" : "-"}</td>
        <td style="padding: 8px 12px; border-bottom: 1px solid #e5e5e5; text-align: right; font-weight: 500;">${formatCZK(lineTotal)} Kč</td>
      </tr>`;
      })
      .join("");

    const vatAmount = quote.vatEnabled ? subtotal * (quote.vatRate / 100) : 0;
    const grandTotal = subtotal + vatAmount;
    const validUntil = new Date(quote.createdAt);
    validUntil.setDate(validUntil.getDate() + quote.validDays);

    const html = `<!DOCTYPE html>
<html lang="cs">
<head>
  <meta charset="UTF-8">
  <style>
    @page { size: A4; margin: 20mm; }
    body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #1a1a1a; font-size: 13px; line-height: 1.5; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 3px solid #f59e0b; }
    .logo-area { display: flex; align-items: center; gap: 12px; }
    .logo-box { width: 48px; height: 48px; background: #f59e0b; border-radius: 8px; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 20px; }
    .company-name { font-size: 22px; font-weight: 700; color: #1a1a1a; }
    .quote-number { font-size: 28px; font-weight: 700; color: #f59e0b; text-align: right; }
    .quote-label { font-size: 12px; color: #888; text-transform: uppercase; letter-spacing: 1px; text-align: right; }
    .parties { display: flex; gap: 40px; margin-bottom: 30px; }
    .party { flex: 1; }
    .party-label { font-size: 11px; text-transform: uppercase; letter-spacing: 1px; color: #888; margin-bottom: 8px; font-weight: 600; }
    .party-name { font-size: 16px; font-weight: 600; margin-bottom: 4px; }
    .meta { display: flex; gap: 30px; margin-bottom: 25px; background: #fef3c7; padding: 12px 16px; border-radius: 8px; }
    .meta-item { }
    .meta-label { font-size: 11px; color: #92400e; text-transform: uppercase; letter-spacing: 0.5px; }
    .meta-value { font-weight: 600; color: #92400e; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
    thead th { background: #f5f5f5; padding: 10px 12px; text-align: left; font-weight: 600; font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px; color: #666; border-bottom: 2px solid #e5e5e5; }
    .totals { margin-left: auto; width: 300px; }
    .total-row { display: flex; justify-content: space-between; padding: 6px 0; }
    .total-row.grand { font-size: 18px; font-weight: 700; border-top: 2px solid #1a1a1a; padding-top: 10px; margin-top: 4px; }
    .notes { margin-top: 30px; padding: 16px; background: #f9f9f9; border-radius: 8px; font-size: 12px; color: #555; }
    .notes-title { font-weight: 600; margin-bottom: 6px; color: #333; }
    .signature { margin-top: 50px; display: flex; gap: 60px; }
    .sig-line { flex: 1; padding-top: 8px; border-top: 1px solid #ccc; font-size: 12px; color: #888; }
    .description { margin-bottom: 20px; padding: 12px 16px; background: #f0fdf4; border-radius: 8px; border-left: 4px solid #22c55e; }
    .desc-label { font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; color: #166534; margin-bottom: 4px; }
  </style>
</head>
<body>
  <div class="header">
    <div class="logo-area">
      <div class="logo-box">CB</div>
      <div>
        <div class="company-name">${sCompanyName || "CalcBuild"}</div>
        ${sIco ? `<div style="font-size: 12px; color: #888;">IČO: ${sIco}${sDic ? ` | DIČ: ${sDic}` : ""}</div>` : ""}
        ${sAddress ? `<div style="font-size: 12px; color: #888;">${sAddress}</div>` : ""}
      </div>
    </div>
    <div>
      <div class="quote-label">Cenová nabídka</div>
      <div class="quote-number">${qNumber}</div>
    </div>
  </div>

  <div class="parties">
    <div class="party">
      <div class="party-label">Dodavatel</div>
      <div class="party-name">${sCompanyName || "---"}</div>
      ${sAddress ? `<div>${sAddress}</div>` : ""}
      ${sIco ? `<div>IČO: ${sIco}</div>` : ""}
      ${sDic ? `<div>DIČ: ${sDic}</div>` : ""}
      ${sPhone ? `<div>Tel: ${sPhone}</div>` : ""}
      ${sEmail ? `<div>E-mail: ${sEmail}</div>` : ""}
      ${sBankAccount ? `<div>Účet: ${sBankAccount}</div>` : ""}
    </div>
    <div class="party">
      <div class="party-label">Odběratel</div>
      <div class="party-name">${cName}</div>
      ${cCompany ? `<div>${cCompany}</div>` : ""}
      ${cAddress ? `<div>${cAddress}</div>` : ""}
      ${cIco ? `<div>IČO: ${cIco}</div>` : ""}
      ${cPhone ? `<div>Tel: ${cPhone}</div>` : ""}
      ${cEmail ? `<div>E-mail: ${cEmail}</div>` : ""}
    </div>
  </div>

  <div class="meta">
    <div class="meta-item">
      <div class="meta-label">Datum vystavení</div>
      <div class="meta-value">${formatDate(new Date(quote.createdAt))}</div>
    </div>
    <div class="meta-item">
      <div class="meta-label">Platnost do</div>
      <div class="meta-value">${formatDate(validUntil)}</div>
    </div>
    ${qBuildAddress ? `<div class="meta-item"><div class="meta-label">Místo realizace</div><div class="meta-value">${qBuildAddress}</div></div>` : ""}
  </div>

  ${qDescription ? `<div class="description"><div class="desc-label">Popis</div><div>${qDescription}</div></div>` : ""}

  <table>
    <thead>
      <tr>
        <th style="width: 40px; text-align: center;">#</th>
        <th>Položka</th>
        <th style="width: 60px; text-align: center;">MJ</th>
        <th style="width: 70px; text-align: right;">Množství</th>
        <th style="width: 100px; text-align: right;">Jedn. cena</th>
        <th style="width: 60px; text-align: center;">Sleva</th>
        <th style="width: 110px; text-align: right;">Celkem</th>
      </tr>
    </thead>
    <tbody>
      ${itemRows}
    </tbody>
  </table>

  <div class="totals">
    <div class="total-row">
      <span>Mezisoučet:</span>
      <span>${formatCZK(subtotal)} Kč</span>
    </div>
    ${
      quote.vatEnabled
        ? `<div class="total-row">
        <span>DPH ${safeNum(quote.vatRate)} %:</span>
        <span>${formatCZK(vatAmount)} Kč</span>
      </div>`
        : ""
    }
    <div class="total-row grand">
      <span>Celkem${quote.vatEnabled ? " s DPH" : ""}:</span>
      <span>${formatCZK(grandTotal)} Kč</span>
    </div>
  </div>

  ${
    qNotes
      ? `<div class="notes"><div class="notes-title">Podmínky a poznámky</div><div>${qNotes.replace(/\n/g, "<br>")}</div></div>`
      : ""
  }

  <div class="signature">
    <div class="sig-line">Datum a podpis dodavatele</div>
    <div class="sig-line">Datum a podpis odběratele</div>
  </div>
</body>
</html>`;

    return new NextResponse(html, {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
      },
    });
  } catch (error) {
    console.error("PDF route error:", error);
    return NextResponse.json(
      { error: "Chyba při generování PDF" },
      { status: 500 }
    );
  }
}
