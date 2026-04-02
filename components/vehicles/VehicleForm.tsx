"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

interface VehicleFormProps {
  customerId: string;
  action: (data: unknown) => Promise<{ error: string } | { success: true; id?: string }>;
  defaultValues?: {
    make: string;
    model: string;
    year: number | null;
    vin: string;
    registration: string;
    odometer: number | null;
    colour: string;
  };
  onSuccess?: () => void;
  onCancel?: () => void;
  submitLabel?: string;
}

export function VehicleForm({
  customerId,
  action,
  defaultValues,
  onSuccess,
  onCancel,
  submitLabel = "Save Vehicle",
}: VehicleFormProps) {
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);

  const [make, setMake] = useState(defaultValues?.make ?? "");
  const [model, setModel] = useState(defaultValues?.model ?? "");
  const [yearStr, setYearStr] = useState(defaultValues?.year?.toString() ?? "");
  const [registration, setRegistration] = useState(defaultValues?.registration ?? "");
  const [vin, setVin] = useState(defaultValues?.vin ?? "");
  const [odometerStr, setOdometerStr] = useState(
    defaultValues?.odometer?.toString() ?? ""
  );
  const [colour, setColour] = useState(defaultValues?.colour ?? "");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    startTransition(async () => {
      const result = await action({
        customerId,
        make,
        model,
        year: yearStr ? parseInt(yearStr) : undefined,
        registration,
        vin,
        odometer: odometerStr ? parseInt(odometerStr) : undefined,
        colour,
      });
      if ("error" in result) {
        setFormError(result.error);
      } else {
        onSuccess?.();
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      {formError && (
        <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2 border border-red-200">
          {formError}
        </p>
      )}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <Input
          label="Make"
          value={make}
          onChange={(e) => setMake(e.target.value)}
          required
          placeholder="Toyota"
        />
        <Input
          label="Model"
          value={model}
          onChange={(e) => setModel(e.target.value)}
          required
          placeholder="Hilux"
        />
        <Input
          label="Year"
          type="number"
          min={1900}
          max={new Date().getFullYear() + 1}
          value={yearStr}
          onChange={(e) => setYearStr(e.target.value)}
          placeholder="2019"
        />
        <Input
          label="Registration"
          value={registration}
          onChange={(e) => setRegistration(e.target.value)}
          placeholder="123ABC"
        />
        <Input
          label="Colour"
          value={colour}
          onChange={(e) => setColour(e.target.value)}
          placeholder="White"
        />
        <Input
          label="Odometer (km)"
          type="number"
          min={0}
          value={odometerStr}
          onChange={(e) => setOdometerStr(e.target.value)}
          placeholder="85000"
        />
        <Input
          label="VIN"
          value={vin}
          onChange={(e) => setVin(e.target.value)}
          className="font-mono col-span-2 sm:col-span-3"
          placeholder="Optional — 17-character VIN"
        />
      </div>
      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" size="sm" loading={isPending}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
