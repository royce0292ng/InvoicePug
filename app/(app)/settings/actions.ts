"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { workshopSettingsSchema } from "@/lib/validators";
import type { AccountingProvider } from "@/lib/accounting/sync";

export async function updateSettings(
  data: unknown
): Promise<{ error: string } | { success: true }> {
  const parsed = workshopSettingsSchema.safeParse(data);
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  await prisma.workshopSettings.upsert({
    where: { id: "default" },
    update: parsed.data,
    create: { id: "default", ...parsed.data },
  });

  revalidatePath("/settings");
  revalidatePath("/dashboard");
  revalidatePath("/");
  return { success: true };
}

export async function disconnectAccounting(provider: AccountingProvider): Promise<void> {
  await prisma.accountingConnection.updateMany({
    where: { provider },
    data: { connected: false },
  });
  revalidatePath("/settings");
}
