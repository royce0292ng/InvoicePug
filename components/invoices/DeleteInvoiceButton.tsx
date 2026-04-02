"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { deleteInvoice } from "@/app/(app)/invoices/actions";

export function DeleteInvoiceButton({ id }: { id: string }) {
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    if (!window.confirm("Delete this invoice? This cannot be undone.")) return;
    startTransition(async () => {
      await deleteInvoice(id);
    });
  }

  return (
    <Button variant="danger" size="sm" loading={isPending} onClick={handleDelete}>
      Delete
    </Button>
  );
}
