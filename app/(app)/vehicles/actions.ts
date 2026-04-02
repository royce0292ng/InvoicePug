"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { createVehicleSchema } from "@/lib/validators";

export async function createVehicle(
  data: unknown
): Promise<{ error: string } | { success: true; id: string }> {
  const parsed = createVehicleSchema.safeParse(data);
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const vehicle = await prisma.vehicle.create({ data: parsed.data });
  revalidatePath(`/customers/${parsed.data.customerId}`);
  return { success: true, id: vehicle.id };
}

export async function updateVehicle(
  id: string,
  data: unknown
): Promise<{ error: string } | { success: true }> {
  const parsed = createVehicleSchema.safeParse(data);
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const vehicle = await prisma.vehicle.update({ where: { id }, data: parsed.data });
  revalidatePath(`/customers/${vehicle.customerId}`);
  return { success: true };
}

export async function deleteVehicle(
  id: string
): Promise<{ error: string } | void> {
  const vehicle = await prisma.vehicle.findUnique({
    where: { id },
    select: { customerId: true },
  });
  if (!vehicle) return;

  const invoiceCount = await prisma.invoice.count({ where: { vehicleId: id } });
  if (invoiceCount > 0) {
    return {
      error: `Cannot delete vehicle with ${invoiceCount} invoice${invoiceCount !== 1 ? "s" : ""}.`,
    };
  }

  await prisma.vehicle.delete({ where: { id } });
  revalidatePath(`/customers/${vehicle.customerId}`);
}
