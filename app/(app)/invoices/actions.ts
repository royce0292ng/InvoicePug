"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { createInvoiceSchema } from "@/lib/validators";
import { calculateInvoiceTotals, lineTotalCents } from "@/lib/gst";
import { getNextInvoiceNumber } from "@/lib/invoice-number";
import { syncInvoiceToAccounting } from "@/lib/accounting/sync";

export async function createInvoice(
  data: unknown
): Promise<{ error: string } | { success: true; id: string }> {
  const parsed = createInvoiceSchema.safeParse(data);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const { items, ...invoiceData } = parsed.data;
  const invoiceNumber = await getNextInvoiceNumber();
  const totals = calculateInvoiceTotals(items);

  const invoice = await prisma.invoice.create({
    data: {
      ...invoiceData,
      invoiceNumber,
      ...totals,
      items: {
        create: items.map((item) => ({
          type: item.type,
          description: item.description,
          partNumber: item.partNumber,
          quantity: item.quantity,
          unitPriceCents: item.unitPriceCents,
          totalCents: lineTotalCents(item.quantity, item.unitPriceCents),
          sortOrder: item.sortOrder,
        })),
      },
    },
  });

  revalidatePath("/invoices");
  revalidatePath("/dashboard");

  // Fire-and-forget sync — don't block the response
  syncInvoiceToAccounting(invoice.id).catch(console.error);

  return { success: true, id: invoice.id };
}

export async function updateInvoice(
  id: string,
  data: unknown
): Promise<{ error: string } | { success: true; id: string }> {
  const parsed = createInvoiceSchema.safeParse(data);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const { items, ...invoiceData } = parsed.data;
  const totals = calculateInvoiceTotals(items);

  await prisma.$transaction([
    prisma.invoiceItem.deleteMany({ where: { invoiceId: id } }),
    prisma.invoice.update({
      where: { id },
      data: {
        ...invoiceData,
        ...totals,
        items: {
          create: items.map((item) => ({
            type: item.type,
            description: item.description,
            partNumber: item.partNumber,
            quantity: item.quantity,
            unitPriceCents: item.unitPriceCents,
            totalCents: lineTotalCents(item.quantity, item.unitPriceCents),
            sortOrder: item.sortOrder,
          })),
        },
      },
    }),
  ]);

  revalidatePath("/invoices");
  revalidatePath(`/invoices/${id}`);
  revalidatePath("/dashboard");

  syncInvoiceToAccounting(id).catch(console.error);

  return { success: true, id };
}

export async function deleteInvoice(id: string) {
  await prisma.invoice.delete({ where: { id } });
  revalidatePath("/invoices");
  revalidatePath("/dashboard");
  redirect("/invoices");
}

export async function updateInvoiceStatus(id: string, status: string) {
  await prisma.invoice.update({ where: { id }, data: { status } });
  revalidatePath("/invoices");
  revalidatePath(`/invoices/${id}`);
  revalidatePath("/dashboard");
}

export async function syncInvoiceAction(
  id: string
): Promise<{ error: string } | { success: true }> {
  try {
    await syncInvoiceToAccounting(id);
    revalidatePath(`/invoices/${id}`);
    return { success: true };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Sync failed" };
  }
}
