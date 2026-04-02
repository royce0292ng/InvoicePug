export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/ui/PageHeader";
import { InvoiceForm } from "@/components/invoices/InvoiceForm";
import { createInvoice } from "@/app/(app)/invoices/actions";

export default async function NewInvoicePage() {
  const [customers, settings] = await Promise.all([
    prisma.customer.findMany({
      orderBy: { name: "asc" },
      include: {
        vehicles: {
          orderBy: { createdAt: "desc" },
        },
      },
    }),
    prisma.workshopSettings.findUnique({ where: { id: "default" } }),
  ]);

  return (
    <div>
      <PageHeader
        title="New Invoice"
        description="Fill in the details to create a new invoice"
      />
      <InvoiceForm
        customers={customers}
        defaultHourlyRateCents={settings?.defaultHourlyRate ?? 8500}
        defaultPaymentTermsDays={settings?.paymentTermsDays ?? 14}
        action={createInvoice}
        submitLabel="Create Invoice"
      />
    </div>
  );
}
