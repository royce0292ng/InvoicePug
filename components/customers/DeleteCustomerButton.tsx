"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { deleteCustomer } from "@/app/(app)/customers/actions";

export function DeleteCustomerButton({ id }: { id: string }) {
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    if (
      !window.confirm(
        "Delete this customer? Their registered vehicles will also be deleted. Invoices will be preserved."
      )
    )
      return;

    startTransition(async () => {
      const result = await deleteCustomer(id);
      if (result && "error" in result) {
        window.alert(result.error);
      }
    });
  }

  return (
    <Button variant="danger" size="sm" loading={isPending} onClick={handleDelete}>
      Delete
    </Button>
  );
}
