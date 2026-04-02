import { Badge } from "@/components/ui/Badge";
import type { InvoiceStatus } from "@/types/invoice";

const labels: Record<InvoiceStatus, string> = {
  draft: "Draft",
  sent: "Sent",
  paid: "Paid",
  overdue: "Overdue",
};

export function InvoiceStatusBadge({ status }: { status: string }) {
  return (
    <Badge variant={status as InvoiceStatus}>
      {labels[status as InvoiceStatus] ?? status}
    </Badge>
  );
}
