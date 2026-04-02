"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { syncInvoiceAction } from "@/app/(app)/invoices/actions";

export function SyncInvoiceButton({ invoiceId }: { invoiceId: string }) {
  const [isPending, startTransition] = useTransition();

  function handleSync() {
    startTransition(async () => {
      await syncInvoiceAction(invoiceId);
    });
  }

  return (
    <Button variant="ghost" size="sm" loading={isPending} onClick={handleSync}>
      Sync to Accounting
    </Button>
  );
}
