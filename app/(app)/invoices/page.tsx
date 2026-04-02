import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatCurrency, formatDate } from "@/lib/format";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { InvoiceStatusBadge } from "@/components/invoices/InvoiceStatusBadge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/Table";

const STATUS_OPTIONS = ["all", "draft", "sent", "paid", "overdue"] as const;

export default async function InvoicesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const { status, q } = await searchParams;
  const activeStatus = status && STATUS_OPTIONS.includes(status as never) ? status : "all";

  const invoices = await prisma.invoice.findMany({
    where: {
      ...(activeStatus !== "all" ? { status: activeStatus } : {}),
      ...(q
        ? {
            OR: [
              { invoiceNumber: { contains: q } },
              { customer: { name: { contains: q } } },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    include: { customer: true, vehicle: true },
  });

  return (
    <div>
      <PageHeader title="Invoices" description={`${invoices.length} invoice${invoices.length !== 1 ? "s" : ""}`}>
        <Link href="/invoices/new">
          <Button size="sm">+ New Invoice</Button>
        </Link>
      </PageHeader>

      {/* Filters */}
      <form method="GET" className="flex flex-wrap gap-3 mb-5">
        <input
          name="q"
          type="search"
          defaultValue={q}
          placeholder="Search invoices or customers…"
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-amber-500 w-64"
        />
        <div className="flex gap-1 bg-white border border-gray-200 rounded-lg p-1 shadow-sm">
          {STATUS_OPTIONS.map((s) => (
            <button
              key={s}
              name="status"
              value={s}
              type="submit"
              className={`px-3 py-1 rounded-md text-sm font-medium transition-colors capitalize ${
                activeStatus === s
                  ? "bg-amber-500 text-white"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </form>

      <Card>
        <Table>
          <TableHead>
            <tr>
              <TableHeader>Invoice</TableHeader>
              <TableHeader>Customer</TableHeader>
              <TableHeader>Vehicle</TableHeader>
              <TableHeader>Issued</TableHeader>
              <TableHeader>Due</TableHeader>
              <TableHeader>Status</TableHeader>
              <TableHeader className="text-right">Total</TableHeader>
              <TableHeader />
            </tr>
          </TableHead>
          <TableBody>
            {invoices.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center text-gray-400 py-12">
                  {q || activeStatus !== "all"
                    ? "No invoices match your filters."
                    : "No invoices yet. "}
                  {!q && activeStatus === "all" && (
                    <Link href="/invoices/new" className="text-amber-600 hover:underline">
                      Create your first invoice →
                    </Link>
                  )}
                </TableCell>
              </TableRow>
            ) : (
              invoices.map((invoice) => (
                <TableRow key={invoice.id}>
                  <TableCell>
                    <Link
                      href={`/invoices/${invoice.id}`}
                      className="font-medium text-amber-600 hover:text-amber-700"
                    >
                      {invoice.invoiceNumber}
                    </Link>
                  </TableCell>
                  <TableCell className="font-medium text-gray-900">
                    {invoice.customer.name}
                  </TableCell>
                  <TableCell className="text-gray-500 text-xs">
                    {invoice.vehicle.year} {invoice.vehicle.make} {invoice.vehicle.model}
                  </TableCell>
                  <TableCell className="text-gray-500">{formatDate(invoice.issueDate)}</TableCell>
                  <TableCell className="text-gray-500">{formatDate(invoice.dueDate)}</TableCell>
                  <TableCell>
                    <InvoiceStatusBadge status={invoice.status} />
                  </TableCell>
                  <TableCell className="text-right font-medium text-gray-900">
                    {formatCurrency(invoice.totalCents)}
                  </TableCell>
                  <TableCell>
                    <Link
                      href={`/invoices/${invoice.id}/edit`}
                      className="text-xs text-gray-400 hover:text-gray-700"
                    >
                      Edit
                    </Link>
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
