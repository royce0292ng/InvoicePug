"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { createCustomerSchema } from "@/lib/validators";

export async function createCustomer(
  data: unknown
): Promise<{ error: string } | { success: true; id: string }> {
  const parsed = createCustomerSchema.safeParse(data);
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const customer = await prisma.customer.create({ data: parsed.data });
  revalidatePath("/customers");
  return { success: true, id: customer.id };
}

export async function updateCustomer(
  id: string,
  data: unknown
): Promise<{ error: string } | { success: true; id: string }> {
  const parsed = createCustomerSchema.safeParse(data);
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  await prisma.customer.update({ where: { id }, data: parsed.data });
  revalidatePath("/customers");
  revalidatePath(`/customers/${id}`);
  return { success: true, id };
}

export async function deleteCustomer(
  id: string
): Promise<{ error: string } | void> {
  const invoiceCount = await prisma.invoice.count({ where: { customerId: id } });
  if (invoiceCount > 0) {
    return {
      error: `Cannot delete customer with ${invoiceCount} invoice${invoiceCount !== 1 ? "s" : ""}. Remove all invoices first.`,
    };
  }
  await prisma.customer.delete({ where: { id } });
  revalidatePath("/customers");
  redirect("/customers");
}
