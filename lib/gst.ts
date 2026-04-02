// Australian GST is 10% of the ex-GST price, which equals 1/11th of the GST-inclusive price.
// All prices in this app are entered and stored as GST-inclusive cents.

export function extractGST(inclusiveCents: number): number {
  return Math.round(inclusiveCents / 11);
}

export function subtotalExGST(inclusiveCents: number): number {
  return inclusiveCents - extractGST(inclusiveCents);
}

export function lineTotalCents(quantity: number, unitPriceCents: number): number {
  return Math.round(quantity * unitPriceCents);
}

export function calculateInvoiceTotals(
  items: { quantity: number; unitPriceCents: number }[]
): { subtotalCents: number; gstCents: number; totalCents: number } {
  const totalCents = items.reduce(
    (sum, item) => sum + lineTotalCents(item.quantity, item.unitPriceCents),
    0
  );
  const gstCents = extractGST(totalCents);
  const subtotalCents = totalCents - gstCents;
  return { subtotalCents, gstCents, totalCents };
}
