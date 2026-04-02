"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { updateSettings } from "@/app/(app)/settings/actions";
import type { WorkshopSettings } from "@/app/generated/prisma/client";

interface SettingsFormProps {
  settings: WorkshopSettings | null;
}

export function SettingsForm({ settings }: SettingsFormProps) {
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const [businessName, setBusinessName] = useState(settings?.businessName ?? "");
  const [abn, setAbn] = useState(settings?.abn ?? "");
  const [address, setAddress] = useState(settings?.address ?? "");
  const [phone, setPhone] = useState(settings?.phone ?? "");
  const [email, setEmail] = useState(settings?.email ?? "");
  const [hourlyRateStr, setHourlyRateStr] = useState(
    ((settings?.defaultHourlyRate ?? 8500) / 100).toFixed(2)
  );
  const [bankBsb, setBankBsb] = useState(settings?.bankBsb ?? "");
  const [bankAccount, setBankAccount] = useState(settings?.bankAccount ?? "");
  const [bankName, setBankName] = useState(settings?.bankName ?? "");
  const [paymentTermsStr, setPaymentTermsStr] = useState(
    (settings?.paymentTermsDays ?? 14).toString()
  );

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    setSaved(false);
    startTransition(async () => {
      const result = await updateSettings({
        businessName,
        abn,
        address,
        phone,
        email,
        defaultHourlyRate: Math.round((parseFloat(hourlyRateStr) || 0) * 100),
        bankBsb,
        bankAccount,
        bankName,
        paymentTermsDays: parseInt(paymentTermsStr) || 14,
      });
      if ("error" in result) {
        setFormError(result.error);
      } else {
        setSaved(true);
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
      {saved && (
        <div className="rounded-lg bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-700">
          Settings saved successfully.
        </div>
      )}

      {/* Business Info */}
      <Card>
        <CardHeader>
          <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wider">
            Business Information
          </h2>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            label="Business Name"
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            required
            placeholder="Pug's Auto Workshop"
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="ABN"
              value={abn}
              onChange={(e) => setAbn(e.target.value)}
              placeholder="12 345 678 901"
            />
            <Input
              label="Phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="07 3000 0000"
            />
          </div>
          <Input
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="hello@workshop.com.au"
          />
          <Textarea
            label="Address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Street, suburb, state, postcode"
            rows={2}
          />
        </CardContent>
      </Card>

      {/* Defaults */}
      <Card>
        <CardHeader>
          <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wider">
            Invoice Defaults
          </h2>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Default Labour Rate ($/hr)"
              type="number"
              min={0}
              step={0.01}
              value={hourlyRateStr}
              onChange={(e) => setHourlyRateStr(e.target.value)}
              placeholder="95.00"
              helper="Used as default hourly rate when adding labour line items"
            />
            <Input
              label="Payment Terms (days)"
              type="number"
              min={1}
              max={365}
              value={paymentTermsStr}
              onChange={(e) => setPaymentTermsStr(e.target.value)}
              placeholder="14"
              helper="Days after issue date that payment is due"
            />
          </div>
        </CardContent>
      </Card>

      {/* Bank Details */}
      <Card>
        <CardHeader>
          <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wider">
            Bank Details
          </h2>
        </CardHeader>
        <CardContent>
          <p className="text-xs text-gray-500 mb-4">
            These details appear on invoices to allow customers to make direct transfers.
          </p>
          <div className="grid grid-cols-3 gap-4">
            <Input
              label="Bank Name"
              value={bankName}
              onChange={(e) => setBankName(e.target.value)}
              placeholder="Commonwealth Bank"
            />
            <Input
              label="BSB"
              value={bankBsb}
              onChange={(e) => setBankBsb(e.target.value)}
              placeholder="064-000"
              className="font-mono"
            />
            <Input
              label="Account Number"
              value={bankAccount}
              onChange={(e) => setBankAccount(e.target.value)}
              placeholder="12345678"
              className="font-mono"
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" loading={isPending}>
          Save Settings
        </Button>
      </div>
    </form>
  );
}
