export const dynamic = "force-dynamic";

import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatCurrency, formatDate } from "@/lib/format";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { PageHeader } from "@/components/ui/PageHeader";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/Table";
import { Button } from "@/components/ui/Button";

export default async function DashboardPage() {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [outstanding, paidThisMonth, monthCount, recentInvoices] = await Promise.all([
    prisma.invoice.aggregate({
      where: { status: { in: ["sent", "overdue"] } },
      _sum: { totalCents: true },
      _count: true,
    }),
    prisma.invoice.aggregate({
      where: { status: "paid", updatedAt: { gte: startOfMonth } },
      _sum: { totalCents: true },
    }),
    prisma.invoice.count({ where: { createdAt: { gte: startOfMonth } } }),
    prisma.invoice.findMany({
      take: 10,
      orderBy: { createdAt: "desc" },
      include: { customer: true, vehicle: true },
    }),
  ]);

  const stats = [
    {
      label: "Outstanding",
      value: formatCurrency(outstanding._sum.totalCents ?? 0),
      sub: `${outstanding._count} unpaid invoice${outstanding._count !== 1 ? "s" : ""}`,
      color: "text-amber-600",
    },
    {
      label: "Paid This Month",
      value: formatCurrency(paidThisMonth._sum.totalCents ?? 0),
      sub: "collected",
      color: "text-green-600",
    },
    {
      label: "Invoices This Month",
      value: monthCount.toString(),
      sub: "created",
      color: "text-blue-600",
    },
  ];

  const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

  return (
    <div>
      <PageHeader title="Dashboard">
        <Link href="/invoices/new">
          <Button size="sm">+ New Invoice</Button>
        </Link>
      </PageHeader>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="pt-5 pb-5">
              <p className="text-sm text-gray-500 font-medium">{stat.label}</p>
              <p className={`text-3xl font-bold mt-1 ${stat.color}`}>{stat.value}</p>
              <p className="text-xs text-gray-400 mt-1">{stat.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Invoices */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-gray-900">Recent Invoices</h2>
            <Link
              href="/invoices"
              className="text-sm text-amber-600 hover:text-amber-700 font-medium"
            >
              View all →
            </Link>
          </div>
        </CardHeader>
        <Table>
          <TableHead>
            <tr>
              <TableHeader>Invoice</TableHeader>
              <TableHeader>Customer</TableHeader>
              <TableHeader>Vehicle</TableHeader>
              <TableHeader>Date</TableHeader>
              <TableHeader>Status</TableHeader>
              <TableHeader className="text-right">Total</TableHeader>
            </tr>
          </TableHead>
          <TableBody>
            {recentInvoices.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-gray-400 py-10">
                  No invoices yet.{" "}
                  <Link href="/invoices/new" className="text-amber-600 hover:underline">
                    Create your first invoice →
                  </Link>
                </TableCell>
              </TableRow>
            ) : (
              recentInvoices.map((invoice) => (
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
                  <TableCell className="text-gray-500">
                    {invoice.vehicle.year} {invoice.vehicle.make} {invoice.vehicle.model}
                  </TableCell>
                  <TableCell className="text-gray-500">
                    {formatDate(invoice.issueDate)}
                  </TableCell>
                  <TableCell>
                    <Badge variant={invoice.status}>{capitalize(invoice.status)}</Badge>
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
