import { prisma } from "@/lib/prisma";

export async function getNextInvoiceNumber(): Promise<string> {
  const latest = await prisma.invoice.findFirst({
    orderBy: { invoiceNumber: "desc" },
    select: { invoiceNumber: true },
  });

  if (!latest) return "INV-0001";

  const match = latest.invoiceNumber.match(/INV-(\d+)$/);
  if (!match) return "INV-0001";

  const next = parseInt(match[1], 10) + 1;
  return `INV-${next.toString().padStart(4, "0")}`;
}
