export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/ui/PageHeader";
import { SettingsForm } from "@/app/(app)/settings/SettingsForm";
import { AccountingConnect } from "@/components/accounting/AccountingConnect";

export default async function SettingsPage() {
  const settings = await prisma.workshopSettings.findUnique({
    where: { id: "default" },
  });

  return (
    <div>
      <PageHeader
        title="Settings"
        description="Configure your workshop details and defaults"
      />
      <div className="space-y-6">
        <SettingsForm settings={settings} />
        <AccountingConnect />
      </div>
    </div>
  );
}
