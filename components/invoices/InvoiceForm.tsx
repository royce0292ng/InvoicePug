"use client";

import { useState, useMemo, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2, Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { InvoiceTotals } from "@/components/invoices/InvoiceTotals";
import { formatDateInput } from "@/lib/format";
import { calculateInvoiceTotals, lineTotalCents } from "@/lib/gst";
import { formatCurrency } from "@/lib/format";

interface VehicleOption {
  id: string;
  make: string;
  model: string;
  year: number | null;
  registration: string;
}

interface CustomerOption {
  id: string;
  name: string;
  vehicles: VehicleOption[];
}

interface LineItem {
  tempId: string;
  type: "part" | "labour";
  description: string;
  partNumber: string;
  quantityStr: string;
  unitPriceStr: string;
}

interface DefaultValues {
  customerId: string;
  vehicleId: string;
  status: string;
  issueDate: Date;
  dueDate: Date;
  notes: string;
  odometerAtService: number | null;
  items: {
    type: string;
    description: string;
    partNumber: string;
    quantity: number;
    unitPriceCents: number;
  }[];
}

interface InvoiceFormProps {
  customers: CustomerOption[];
  defaultHourlyRateCents: number;
  defaultPaymentTermsDays: number;
  defaultValues?: DefaultValues;
  action: (data: unknown) => Promise<{ error: string } | { success: true; id: string }>;
  submitLabel?: string;
}

let tempIdCounter = 0;
function newTempId() {
  return `item-${++tempIdCounter}`;
}

function makeEmptyPart(): LineItem {
  return {
    tempId: newTempId(),
    type: "part",
    description: "",
    partNumber: "",
    quantityStr: "1",
    unitPriceStr: "",
  };
}

function makeEmptyLabour(hourlyRateCents: number): LineItem {
  return {
    tempId: newTempId(),
    type: "labour",
    description: "",
    partNumber: "",
    quantityStr: "1",
    unitPriceStr: (hourlyRateCents / 100).toFixed(2),
  };
}

export function InvoiceForm({
  customers,
  defaultHourlyRateCents,
  defaultPaymentTermsDays,
  defaultValues,
  action,
  submitLabel = "Save Invoice",
}: InvoiceFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);

  const today = new Date();
  const defaultDueDate = new Date(today);
  defaultDueDate.setDate(defaultDueDate.getDate() + defaultPaymentTermsDays);

  // Form fields
  const [customerId, setCustomerId] = useState(defaultValues?.customerId ?? "");
  const [vehicleId, setVehicleId] = useState(defaultValues?.vehicleId ?? "");
  const [status, setStatus] = useState(defaultValues?.status ?? "draft");
  const [issueDate, setIssueDate] = useState(
    formatDateInput(defaultValues?.issueDate ?? today)
  );
  const [dueDate, setDueDate] = useState(
    formatDateInput(defaultValues?.dueDate ?? defaultDueDate)
  );
  const [notes, setNotes] = useState(defaultValues?.notes ?? "");
  const [odometer, setOdometer] = useState(
    defaultValues?.odometerAtService?.toString() ?? ""
  );
  const [lineItems, setLineItems] = useState<LineItem[]>(() => {
    if (defaultValues?.items?.length) {
      return defaultValues.items.map((item) => ({
        tempId: newTempId(),
        type: item.type as "part" | "labour",
        description: item.description,
        partNumber: item.partNumber,
        quantityStr: item.quantity.toString(),
        unitPriceStr: (item.unitPriceCents / 100).toFixed(2),
      }));
    }
    return [makeEmptyPart()];
  });

  const availableVehicles = useMemo(
    () => customers.find((c) => c.id === customerId)?.vehicles ?? [],
    [customerId, customers]
  );

  const customerOptions = customers.map((c) => ({ value: c.id, label: c.name }));
  const vehicleOptions = availableVehicles.map((v) => ({
    value: v.id,
    label: `${v.year ?? ""} ${v.make} ${v.model}${v.registration ? ` (${v.registration})` : ""}`.trim(),
  }));

  const statusOptions = [
    { value: "draft", label: "Draft" },
    { value: "sent", label: "Sent" },
    { value: "paid", label: "Paid" },
    { value: "overdue", label: "Overdue" },
  ];

  // Computed totals from line items
  const totals = useMemo(() => {
    const items = lineItems.map((item) => ({
      quantity: parseFloat(item.quantityStr) || 0,
      unitPriceCents: Math.round((parseFloat(item.unitPriceStr) || 0) * 100),
    }));
    return calculateInvoiceTotals(items);
  }, [lineItems]);

  function handleCustomerChange(newCustomerId: string) {
    setCustomerId(newCustomerId);
    // Reset vehicle if it doesn't belong to new customer
    const vehicles =
      customers.find((c) => c.id === newCustomerId)?.vehicles ?? [];
    if (!vehicles.find((v) => v.id === vehicleId)) {
      setVehicleId(vehicles.length === 1 ? vehicles[0].id : "");
    }
  }

  function updateLineItem(tempId: string, patch: Partial<LineItem>) {
    setLineItems((prev) =>
      prev.map((item) => (item.tempId === tempId ? { ...item, ...patch } : item))
    );
  }

  function removeLineItem(tempId: string) {
    setLineItems((prev) => prev.filter((item) => item.tempId !== tempId));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    if (!customerId) return setFormError("Please select a customer.");
    if (!vehicleId) return setFormError("Please select a vehicle.");

    const validItems = lineItems.filter((item) => item.description.trim());
    if (validItems.length === 0)
      return setFormError("Please add at least one line item with a description.");

    startTransition(async () => {
      const payload = {
        customerId,
        vehicleId,
        status,
        issueDate: new Date(issueDate),
        dueDate: new Date(dueDate),
        notes,
        odometerAtService: odometer ? parseInt(odometer) : undefined,
        items: validItems.map((item, i) => ({
          type: item.type,
          description: item.description.trim(),
          partNumber: item.partNumber.trim(),
          quantity: parseFloat(item.quantityStr) || 1,
          unitPriceCents: Math.round((parseFloat(item.unitPriceStr) || 0) * 100),
          sortOrder: i,
        })),
      };

      const result = await action(payload);
      if ("error" in result) {
        setFormError(result.error);
      } else {
        router.push(`/invoices/${result.id}`);
        router.refresh();
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {formError && (
        <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {formError}
        </div>
      )}

      {/* Customer & Vehicle */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
        <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wider mb-4">
          Customer & Vehicle
        </h2>
        <div className="grid grid-cols-2 gap-4">
          <Select
            label="Customer"
            options={customerOptions}
            placeholder="Select a customer…"
            value={customerId}
            onChange={(e) => handleCustomerChange(e.target.value)}
          />
          <Select
            label="Vehicle"
            options={vehicleOptions}
            placeholder={customerId ? "Select a vehicle…" : "Select a customer first"}
            value={vehicleId}
            disabled={!customerId || availableVehicles.length === 0}
            onChange={(e) => setVehicleId(e.target.value)}
          />
        </div>
      </div>

      {/* Invoice Details */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
        <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wider mb-4">
          Invoice Details
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <Input
            label="Issue Date"
            type="date"
            value={issueDate}
            onChange={(e) => setIssueDate(e.target.value)}
            required
          />
          <Input
            label="Due Date"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            required
          />
          <Select
            label="Status"
            options={statusOptions}
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          />
          <Input
            label="Odometer (km)"
            type="number"
            placeholder="e.g. 85000"
            value={odometer}
            onChange={(e) => setOdometer(e.target.value)}
          />
        </div>
      </div>

      {/* Line Items */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wider">
            Line Items
          </h2>
        </div>

        {/* Table header */}
        <div className="px-6">
          <div className="hidden sm:grid grid-cols-[80px_1fr_110px_80px_110px_100px_36px] gap-2 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider border-b border-gray-100">
            <span>Type</span>
            <span>Description</span>
            <span>Part #</span>
            <span>Qty</span>
            <span>Unit Price</span>
            <span className="text-right">Total</span>
            <span />
          </div>

          {lineItems.length === 0 && (
            <p className="py-6 text-sm text-center text-gray-400">
              No items yet. Add a part or labour below.
            </p>
          )}

          {lineItems.map((item) => {
            const qty = parseFloat(item.quantityStr) || 0;
            const unitCents = Math.round((parseFloat(item.unitPriceStr) || 0) * 100);
            const rowTotal = lineTotalCents(qty, unitCents);

            return (
              <div
                key={item.tempId}
                className="grid grid-cols-[80px_1fr_110px_80px_110px_100px_36px] gap-2 py-2 border-b border-gray-50 items-center"
              >
                {/* Type */}
                <select
                  value={item.type}
                  onChange={(e) =>
                    updateLineItem(item.tempId, {
                      type: e.target.value as "part" | "labour",
                      partNumber: e.target.value === "labour" ? "" : item.partNumber,
                    })
                  }
                  className="rounded-md border border-gray-300 px-2 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  <option value="part">Part</option>
                  <option value="labour">Labour</option>
                </select>

                {/* Description */}
                <input
                  type="text"
                  placeholder="Description"
                  value={item.description}
                  onChange={(e) => updateLineItem(item.tempId, { description: e.target.value })}
                  className="rounded-md border border-gray-300 px-2 py-1.5 text-sm w-full focus:outline-none focus:ring-2 focus:ring-amber-500"
                />

                {/* Part # */}
                <input
                  type="text"
                  placeholder={item.type === "part" ? "Part #" : "—"}
                  value={item.partNumber}
                  disabled={item.type === "labour"}
                  onChange={(e) => updateLineItem(item.tempId, { partNumber: e.target.value })}
                  className="rounded-md border border-gray-300 px-2 py-1.5 text-sm w-full focus:outline-none focus:ring-2 focus:ring-amber-500 disabled:bg-gray-50 disabled:text-gray-400"
                />

                {/* Qty */}
                <input
                  type="number"
                  min="0"
                  step="0.25"
                  placeholder="1"
                  value={item.quantityStr}
                  onChange={(e) => updateLineItem(item.tempId, { quantityStr: e.target.value })}
                  className="rounded-md border border-gray-300 px-2 py-1.5 text-sm w-full focus:outline-none focus:ring-2 focus:ring-amber-500"
                />

                {/* Unit Price */}
                <div className="relative">
                  <span className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400 text-sm">
                    $
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                    value={item.unitPriceStr}
                    onChange={(e) =>
                      updateLineItem(item.tempId, { unitPriceStr: e.target.value })
                    }
                    className="rounded-md border border-gray-300 pl-5 pr-2 py-1.5 text-sm w-full focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                {/* Row Total */}
                <span className="text-sm text-right text-gray-700 font-medium tabular-nums">
                  {formatCurrency(rowTotal)}
                </span>

                {/* Remove */}
                <button
                  type="button"
                  onClick={() => removeLineItem(item.tempId)}
                  className="p-1 text-gray-400 hover:text-red-500 transition-colors rounded"
                  aria-label="Remove line item"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            );
          })}
        </div>

        {/* Add buttons + Totals */}
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-100">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setLineItems((prev) => [...prev, makeEmptyPart()])}
                className="inline-flex items-center gap-1.5 text-sm text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200 px-3 py-1.5 rounded-lg transition-colors font-medium"
              >
                <Plus size={14} /> Add Part
              </button>
              <button
                type="button"
                onClick={() =>
                  setLineItems((prev) => [
                    ...prev,
                    makeEmptyLabour(defaultHourlyRateCents),
                  ])
                }
                className="inline-flex items-center gap-1.5 text-sm text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 px-3 py-1.5 rounded-lg transition-colors font-medium"
              >
                <Plus size={14} /> Add Labour
              </button>
            </div>
            <InvoiceTotals
              subtotalCents={totals.subtotalCents}
              gstCents={totals.gstCents}
              totalCents={totals.totalCents}
            />
          </div>
        </div>
      </div>

      {/* Notes */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
        <Textarea
          label="Notes"
          placeholder="Payment instructions, warranty notes, or any other details…"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
        />
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-3">
        <Button
          type="button"
          variant="secondary"
          onClick={() => router.back()}
        >
          Cancel
        </Button>
        <Button type="submit" loading={isPending}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
