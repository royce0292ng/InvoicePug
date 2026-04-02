import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/ui/PageHeader";
import { CustomerForm } from "@/components/customers/CustomerForm";
import { updateCustomer } from "@/app/(app)/customers/actions";

export default async function EditCustomerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const customer = await prisma.customer.findUnique({ where: { id } });
  if (!customer) notFound();

  const boundUpdate = updateCustomer.bind(null, id);

  return (
    <div>
      <PageHeader title={`Edit ${customer.name}`} />
      <CustomerForm
        action={boundUpdate}
        defaultValues={{
          name: customer.name,
          email: customer.email,
          phone: customer.phone,
          address: customer.address,
          notes: customer.notes,
        }}
        submitLabel="Save Changes"
      />
    </div>
  );
}
