import { NextRequest, NextResponse } from "next/server";
import { renderToBuffer } from "@react-pdf/renderer";
import { prisma } from "@/lib/prisma";
import { InvoicePdfDocument } from "@/components/invoices/InvoicePdfDocument";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const [invoice, settings] = await Promise.all([
    prisma.invoice.findUnique({
      where: { id },
      include: {
        customer: true,
        vehicle: true,
        items: { orderBy: { sortOrder: "asc" } },
      },
    }),
    prisma.workshopSettings.findUnique({ where: { id: "default" } }),
  ]);

  if (!invoice) {
    return new NextResponse("Invoice not found", { status: 404 });
  }

  try {
    const buffer = await renderToBuffer(
      <InvoicePdfDocument invoice={invoice} settings={settings} />
    );

    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${invoice.invoiceNumber}.pdf"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("PDF generation error:", err);
    return new NextResponse("Failed to generate PDF", { status: 500 });
  }
}
