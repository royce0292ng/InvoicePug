import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/Table";

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;

  const customers = await prisma.customer.findMany({
    where: q
      ? {
          OR: [
            { name: { contains: q } },
            { email: { contains: q } },
            { phone: { contains: q } },
          ],
        }
      : undefined,
    orderBy: { name: "asc" },
    include: {
      _count: { select: { vehicles: true, invoices: true } },
    },
  });

  return (
    <div>
      <PageHeader
        title="Customers"
        description={`${customers.length} customer${customers.length !== 1 ? "s" : ""}`}
      >
        <Link href="/customers/new">
          <Button size="sm">+ New Customer</Button>
        </Link>
      </PageHeader>

      <form method="GET" className="mb-5">
        <input
          name="q"
          type="search"
          defaultValue={q}
          placeholder="Search by name, email or phone…"
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-amber-500 w-72"
        />
      </form>

      <Card>
        <Table>
          <TableHead>
            <tr>
              <TableHeader>Name</TableHeader>
              <TableHeader>Phone</TableHeader>
              <TableHeader>Email</TableHeader>
              <TableHeader className="text-center">Vehicles</TableHeader>
              <TableHeader className="text-center">Invoices</TableHeader>
              <TableHeader />
            </tr>
          </TableHead>
          <TableBody>
            {customers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-gray-400 py-12">
                  {q ? "No customers match your search." : "No customers yet. "}
                  {!q && (
                    <Link href="/customers/new" className="text-amber-600 hover:underline">
                      Add your first customer →
                    </Link>
                  )}
                </TableCell>
              </TableRow>
            ) : (
              customers.map((customer) => (
                <TableRow key={customer.id}>
                  <TableCell>
                    <Link
                      href={`/customers/${customer.id}`}
                      className="font-medium text-amber-600 hover:text-amber-700"
                    >
                      {customer.name}
                    </Link>
                  </TableCell>
                  <TableCell className="text-gray-500">{customer.phone || "—"}</TableCell>
                  <TableCell className="text-gray-500">{customer.email || "—"}</TableCell>
                  <TableCell className="text-center text-gray-600">
                    {customer._count.vehicles}
                  </TableCell>
                  <TableCell className="text-center text-gray-600">
                    {customer._count.invoices}
                  </TableCell>
                  <TableCell>
                    <Link
                      href={`/customers/${customer.id}/edit`}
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
