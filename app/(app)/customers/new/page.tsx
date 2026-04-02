import { PageHeader } from "@/components/ui/PageHeader";
import { CustomerForm } from "@/components/customers/CustomerForm";
import { createCustomer } from "@/app/(app)/customers/actions";

export default function NewCustomerPage() {
  return (
    <div>
      <PageHeader title="New Customer" description="Add a new customer to your workshop" />
      <CustomerForm action={createCustomer} submitLabel="Create Customer" />
    </div>
  );
}
