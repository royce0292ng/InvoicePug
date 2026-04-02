import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatCurrency, formatDate } from "@/lib/format";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { InvoiceStatusBadge } from "@/components/invoices/InvoiceStatusBadge";
import { DeleteCustomerButton } from "@/components/customers/DeleteCustomerButton";
import { VehicleSection } from "@/components/vehicles/VehicleSection";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/Table";

export default async function CustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const customer = await prisma.customer.findUnique({
    where: { id },
    include: {
      vehicles: { orderBy: { createdAt: "asc" } },
      invoices: {
        orderBy: { createdAt: "desc" },
        take: 20,
        include: { vehicle: true },
      },
    },
  });

  if (!customer) notFound();

  return (
    <div>
      <PageHeader title={customer.name}>
        <Link href={`/customers/${id}/edit`}>
          <Button variant="secondary" size="sm">Edit</Button>
        </Link>
        <Link href={`/invoices/new`}>
          <Button size="sm">+ New Invoice</Button>
        </Link>
        <DeleteCustomerButton id={id} />
      </PageHeader>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        {/* Contact Info */}
        <Card>
          <CardHeader>
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Contact
            </h3>
          </CardHeader>
          <CardContent>
            <dl className="space-y-2 text-sm">
              {customer.phone && (
                <div className="flex gap-2">
                  <dt className="text-gray-400 w-16 shrink-0">Phone</dt>
                  <dd className="text-gray-900">{customer.phone}</dd>
                </div>
              )}
              {customer.email && (
                <div className="flex gap-2">
                  <dt className="text-gray-400 w-16 shrink-0">Email</dt>
                  <dd className="text-gray-900">{customer.email}</dd>
                </div>
              )}
              {customer.address && (
                <div className="flex gap-2">
                  <dt className="text-gray-400 w-16 shrink-0">Address</dt>
                  <dd className="text-gray-700 whitespace-pre-line">{customer.address}</dd>
                </div>
              )}
              {customer.notes && (
                <div className="flex gap-2">
                  <dt className="text-gray-400 w-16 shrink-0">Notes</dt>
                  <dd className="text-gray-700 whitespace-pre-line">{customer.notes}</dd>
                </div>
              )}
              {!customer.phone && !customer.email && !customer.address && (
                <p className="text-gray-400">No contact details.</p>
              )}
            </dl>
          </CardContent>
        </Card>

        {/* Vehicles */}
        <Card>
          <CardHeader>
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Vehicles ({customer.vehicles.length})
            </h3>
          </CardHeader>
          <CardContent>
            <VehicleSection customerId={id} vehicles={customer.vehicles} />
          </CardContent>
        </Card>
      </div>

      {/* Invoice History */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-700">
              Invoice History ({customer.invoices.length})
            </h3>
            <Link href={`/invoices/new`} className="text-sm text-amber-600 hover:text-amber-700 font-medium">
              + New Invoice
            </Link>
          </div>
        </CardHeader>
        <Table>
          <TableHead>
            <tr>
              <TableHeader>Invoice</TableHeader>
              <TableHeader>Vehicle</TableHeader>
              <TableHeader>Date</TableHeader>
              <TableHeader>Status</TableHeader>
              <TableHeader className="text-right">Total</TableHeader>
            </tr>
          </TableHead>
          <TableBody>
            {customer.invoices.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-gray-400 py-8">
                  No invoices for this customer yet.
                </TableCell>
              </TableRow>
            ) : (
              customer.invoices.map((invoice) => (
                <TableRow key={invoice.id}>
                  <TableCell>
                    <Link
                      href={`/invoices/${invoice.id}`}
                      className="font-medium text-amber-600 hover:text-amber-700"
                    >
                      {invoice.invoiceNumber}
                    </Link>
                  </TableCell>
                  <TableCell className="text-gray-500 text-xs">
                    {invoice.vehicle.year} {invoice.vehicle.make} {invoice.vehicle.model}
                  </TableCell>
                  <TableCell className="text-gray-500">{formatDate(invoice.issueDate)}</TableCell>
                  <TableCell>
                    <InvoiceStatusBadge status={invoice.status} />
                  </TableCell>
                  <TableCell className="text-right font-medium text-gray-900">
                    {formatCurrency(invoice.totalCents)}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
