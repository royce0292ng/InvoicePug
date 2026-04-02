import { prisma } from "@/lib/prisma";
import { XeroAdapter } from "./xero";
import { MyobAdapter } from "./myob";
import type { AccountingAdapter, AccountingProvider } from "./adapter";

function getAdapter(provider: string): AccountingAdapter {
  if (provider === "xero") return new XeroAdapter();
  if (provider === "myob") return new MyobAdapter();
  throw new Error(`Unknown provider: ${provider}`);
}

/**
 * Syncs an invoice to all connected accounting providers.
 * Updates invoice.syncStatus and invoice.externalId in the DB.
 * Silently handles errors per-provider so one failure doesn't block the other.
 */
export async function syncInvoiceToAccounting(invoiceId: string): Promise<void> {
  const connections = await prisma.accountingConnection.findMany({
    where: { connected: true },
  });

  if (connections.length === 0) return;

  await prisma.invoice.update({
    where: { id: invoiceId },
    data: { syncStatus: "pending" },
  });

  for (const conn of connections) {
    const adapter = getAdapter(conn.provider);
    try {
      const { externalId } = await adapter.syncInvoice(invoiceId);
      await prisma.invoice.update({
        where: { id: invoiceId },
        data: { syncStatus: "synced", externalId },
      });
    } catch (err) {
      console.error(`[accounting/${conn.provider}] sync failed for invoice ${invoiceId}:`, err);
      await prisma.invoice.update({
        where: { id: invoiceId },
        data: { syncStatus: "error" },
      });
    }
  }
}

export type { AccountingProvider };
