import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/ui/PageHeader";
import { InvoiceForm } from "@/components/invoices/InvoiceForm";
import { updateInvoice } from "@/app/(app)/invoices/actions";

export default async function EditInvoicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [invoice, customers, settings] = await Promise.all([
    prisma.invoice.findUnique({
      where: { id },
      include: { items: { orderBy: { sortOrder: "asc" } } },
    }),
    prisma.customer.findMany({
      orderBy: { name: "asc" },
      include: { vehicles: { orderBy: { createdAt: "desc" } } },
    }),
    prisma.workshopSettings.findUnique({ where: { id: "default" } }),
  ]);

  if (!invoice) notFound();

  const boundUpdate = updateInvoice.bind(null, id);

  return (
    <div>
      <PageHeader
        title={`Edit ${invoice.invoiceNumber}`}
        description="Update invoice details and line items"
      />
      <InvoiceForm
        customers={customers}
        defaultHourlyRateCents={settings?.defaultHourlyRate ?? 8500}
        defaultPaymentTermsDays={settings?.paymentTermsDays ?? 14}
        defaultValues={{
          customerId: invoice.customerId,
          vehicleId: invoice.vehicleId,
          status: invoice.status,
          issueDate: invoice.issueDate,
          dueDate: invoice.dueDate,
          notes: invoice.notes,
          odometerAtService: invoice.odometerAtService,
          items: invoice.items,
        }}
        action={boundUpdate}
        submitLabel="Save Changes"
      />
    </div>
  );
}
