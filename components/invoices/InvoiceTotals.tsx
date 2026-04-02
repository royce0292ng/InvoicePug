import { formatCurrency } from "@/lib/format";

interface InvoiceTotalsProps {
  subtotalCents: number;
  gstCents: number;
  totalCents: number;
  className?: string;
}

export function InvoiceTotals({
  subtotalCents,
  gstCents,
  totalCents,
  className = "",
}: InvoiceTotalsProps) {
  return (
    <div className={`w-64 ml-auto space-y-1.5 ${className}`}>
      <div className="flex justify-between text-sm text-gray-600">
        <span>Subtotal (ex-GST)</span>
        <span>{formatCurrency(subtotalCents)}</span>
      </div>
      <div className="flex justify-between text-sm text-gray-600">
        <span>GST (10%)</span>
        <span>{formatCurrency(gstCents)}</span>
      </div>
      <div className="border-t border-gray-200 pt-1.5 flex justify-between text-base font-bold text-gray-900">
        <span>Total</span>
        <span>{formatCurrency(totalCents)}</span>
      </div>
    </div>
  );
}
