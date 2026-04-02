import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatCurrency, formatDate } from "@/lib/format";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { InvoiceStatusBadge } from "@/components/invoices/InvoiceStatusBadge";
import { InvoiceTotals } from "@/components/invoices/InvoiceTotals";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/Table";
import { DeleteInvoiceButton } from "@/components/invoices/DeleteInvoiceButton";
import { SyncInvoiceButton } from "@/components/invoices/SyncInvoiceButton";
import { SyncStatusBadge } from "@/components/accounting/SyncStatusBadge";
import { updateInvoiceStatus } from "@/app/(app)/invoices/actions";

export default async function InvoiceViewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const anyConnected = await prisma.accountingConnection.count({ where: { connected: true } });
  const invoice = await prisma.invoice.findUnique({
    where: { id },
    include: {
      customer: true,
      vehicle: true,
      items: { orderBy: { sortOrder: "asc" } },
    },
  });

  if (!invoice) notFound();

  const markAsPaid = updateInvoiceStatus.bind(null, id, "paid");
  const markAsSent = updateInvoiceStatus.bind(null, id, "sent");

  return (
    <div>
      <PageHeader title={invoice.invoiceNumber}>
        <InvoiceStatusBadge status={invoice.status} />
        {anyConnected > 0 && <SyncStatusBadge status={invoice.syncStatus} />}
        {anyConnected > 0 && <SyncInvoiceButton invoiceId={id} />}
        <a href={`/api/invoices/${id}/pdf`} download={`${invoice.invoiceNumber}.pdf`}>
          <Button variant="secondary" size="sm">Download PDF</Button>
        </a>
        <Link href={`/invoices/${id}/edit`}>
          <Button variant="secondary" size="sm">Edit</Button>
        </Link>
        {invoice.status !== "paid" && (
          <form action={markAsPaid}>
            <Button type="submit" size="sm" variant="ghost">Mark as Paid</Button>
          </form>
        )}
        {invoice.status === "draft" && (
          <form action={markAsSent}>
            <Button type="submit" size="sm" variant="ghost">Mark as Sent</Button>
          </form>
        )}
        <DeleteInvoiceButton id={id} />
      </PageHeader>

      {/* Info grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {/* Customer */}
        <Card>
          <CardHeader>
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Customer</h3>
          </CardHeader>
          <CardContent>
            <p className="font-semibold text-gray-900">{invoice.customer.name}</p>
            {invoice.customer.phone && (
              <p className="text-sm text-gray-500 mt-1">{invoice.customer.phone}</p>
            )}
            {invoice.customer.email && (
              <p className="text-sm text-gray-500">{invoice.customer.email}</p>
            )}
            {invoice.customer.address && (
              <p className="text-sm text-gray-500 mt-1 whitespace-pre-line">
                {invoice.customer.address}
              </p>
            )}
          </CardContent>
        </Card>

        {/* Vehicle */}
        <Card>
          <CardHeader>
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Vehicle</h3>
          </CardHeader>
          <CardContent>
            <p className="font-semibold text-gray-900">
              {invoice.vehicle.year} {invoice.vehicle.make} {invoice.vehicle.model}
            </p>
            {invoice.vehicle.colour && (
              <p className="text-sm text-gray-500 mt-1">{invoice.vehicle.colour}</p>
            )}
            {invoice.vehicle.registration && (
              <p className="text-sm text-gray-500">
                Rego: <span className="font-medium">{invoice.vehicle.registration}</span>
              </p>
            )}
            {invoice.odometerAtService && (
              <p className="text-sm text-gray-500">
                Odometer: <span className="font-medium">{invoice.odometerAtService.toLocaleString()} km</span>
              </p>
            )}
          </CardContent>
        </Card>

        {/* Invoice Details */}
        <Card>
          <CardHeader>
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Details</h3>
          </CardHeader>
          <CardContent>
            <dl className="space-y-1 text-sm">
              <div className="flex justify-between">
                <dt className="text-gray-500">Issue Date</dt>
                <dd className="font-medium text-gray-900">{formatDate(invoice.issueDate)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500">Due Date</dt>
                <dd className="font-medium text-gray-900">{formatDate(invoice.dueDate)}</dd>
              </div>
              {invoice.vehicle.vin && (
                <div className="flex justify-between">
                  <dt className="text-gray-500">VIN</dt>
                  <dd className="font-mono text-xs text-gray-700">{invoice.vehicle.vin}</dd>
                </div>
              )}
            </dl>
          </CardContent>
        </Card>
      </div>

      {/* Line Items */}
      <Card className="mb-6">
        <CardHeader>
          <h3 className="text-sm font-semibold text-gray-700">Line Items</h3>
        </CardHeader>
        <Table>
          <TableHead>
            <tr>
              <TableHeader>Type</TableHeader>
              <TableHeader>Description</TableHeader>
              <TableHeader>Part #</TableHeader>
              <TableHeader className="text-right">Qty</TableHeader>
              <TableHeader className="text-right">Unit Price</TableHeader>
              <TableHeader className="text-right">Total</TableHeader>
            </tr>
          </TableHead>
          <TableBody>
            {invoice.items.map((item) => (
              <TableRow key={item.id}>
                <TableCell>
                  <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                    item.type === "labour"
                      ? "bg-blue-100 text-blue-700"
                      : "bg-gray-100 text-gray-600"
                  }`}>
                    {item.type === "labour" ? "Labour" : "Part"}
                  </span>
                </TableCell>
                <TableCell className="font-medium text-gray-900">{item.description}</TableCell>
                <TableCell className="text-gray-500 font-mono text-xs">{item.partNumber || "—"}</TableCell>
                <TableCell className="text-right tabular-nums">{item.quantity}</TableCell>
                <TableCell className="text-right tabular-nums">{formatCurrency(item.unitPriceCents)}</TableCell>
                <TableCell className="text-right font-medium tabular-nums">{formatCurrency(item.totalCents)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-100">
          <InvoiceTotals
            subtotalCents={invoice.subtotalCents}
            gstCents={invoice.gstCents}
            totalCents={invoice.totalCents}
          />
        </div>
      </Card>

      {/* Notes */}
      {invoice.notes && (
        <Card>
          <CardHeader>
            <h3 className="text-sm font-semibold text-gray-700">Notes</h3>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-700 whitespace-pre-line">{invoice.notes}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
