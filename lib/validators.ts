import { z } from "zod";

export const invoiceItemSchema = z.object({
  type: z.enum(["part", "labour"]),
  description: z.string().min(1, "Description is required"),
  partNumber: z.string().default(""),
  quantity: z.number().positive("Quantity must be positive"),
  unitPriceCents: z.number().int().min(0, "Price must be non-negative"),
  sortOrder: z.number().int().default(0),
});

export const createInvoiceSchema = z.object({
  customerId: z.string().min(1, "Customer is required"),
  vehicleId: z.string().min(1, "Vehicle is required"),
  status: z.enum(["draft", "sent", "paid", "overdue"]).default("draft"),
  issueDate: z.coerce.date(),
  dueDate: z.coerce.date(),
  notes: z.string().default(""),
  odometerAtService: z.number().int().positive().optional(),
  items: z.array(invoiceItemSchema).min(1, "At least one line item is required"),
});

export const updateInvoiceSchema = createInvoiceSchema.partial();

export const createCustomerSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email").or(z.literal("")).default(""),
  phone: z.string().default(""),
  address: z.string().default(""),
  notes: z.string().default(""),
});

export const updateCustomerSchema = createCustomerSchema.partial();

export const createVehicleSchema = z.object({
  customerId: z.string().min(1, "Customer is required"),
  make: z.string().min(1, "Make is required"),
  model: z.string().min(1, "Model is required"),
  year: z
    .number()
    .int()
    .min(1900)
    .max(new Date().getFullYear() + 1)
    .optional(),
  vin: z.string().default(""),
  registration: z.string().default(""),
  odometer: z.number().int().min(0).optional(),
  colour: z.string().default(""),
});

export const updateVehicleSchema = createVehicleSchema.partial();

export const workshopSettingsSchema = z.object({
  businessName: z.string().min(1, "Business name is required"),
  abn: z.string().default(""),
  address: z.string().default(""),
  phone: z.string().default(""),
  email: z.string().email("Invalid email").or(z.literal("")).default(""),
  defaultHourlyRate: z.number().int().min(0),
  bankBsb: z.string().default(""),
  bankAccount: z.string().default(""),
  bankName: z.string().default(""),
  paymentTermsDays: z.number().int().min(1).max(365),
});

export type CreateInvoiceInput = z.infer<typeof createInvoiceSchema>;
export type CreateCustomerInput = z.infer<typeof createCustomerSchema>;
export type CreateVehicleInput = z.infer<typeof createVehicleSchema>;
export type WorkshopSettingsInput = z.infer<typeof workshopSettingsSchema>;
