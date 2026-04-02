"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { disconnectAccounting } from "@/app/(app)/settings/actions";

export function DisconnectButton({ provider }: { provider: "xero" | "myob" }) {
  const [isPending, startTransition] = useTransition();

  function handleDisconnect() {
    startTransition(async () => {
      await disconnectAccounting(provider);
    });
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      loading={isPending}
      onClick={handleDisconnect}
      className="text-red-600 hover:text-red-700 hover:bg-red-50"
    >
      Disconnect
    </Button>
  );
}
