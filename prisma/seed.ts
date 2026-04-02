import { PrismaClient } from "../app/generated/prisma/client";
import { calculateInvoiceTotals, lineTotalCents } from "../lib/gst";

const prisma = new PrismaClient();

async function main() {
  // Workshop settings
  await prisma.workshopSettings.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      businessName: "Pug's Auto Workshop",
      abn: "12 345 678 901",
      address: "42 Wrench Street, Brisbane QLD 4000",
      phone: "07 3000 0000",
      email: "hello@pugsauto.com.au",
      defaultHourlyRate: 9500, // $95.00/hr
      bankBsb: "064-000",
      bankAccount: "12345678",
      bankName: "Commonwealth Bank",
      paymentTermsDays: 14,
    },
  });

  // Customers
  const dave = await prisma.customer.upsert({
    where: { id: "seed-customer-dave" },
    update: {},
    create: {
      id: "seed-customer-dave",
      name: "Dave Nguyen",
      email: "dave.nguyen@example.com",
      phone: "0412 345 678",
      address: "15 Oak Avenue, Fortitude Valley QLD 4006",
    },
  });

  const sarah = await prisma.customer.upsert({
    where: { id: "seed-customer-sarah" },
    update: {},
    create: {
      id: "seed-customer-sarah",
      name: "Sarah Mitchell",
      email: "smitchell@example.com",
      phone: "0421 987 654",
      address: "8 Coral Street, Newstead QLD 4006",
    },
  });

  // Vehicles
  const daveCar = await prisma.vehicle.upsert({
    where: { id: "seed-vehicle-dave-1" },
    update: {},
    create: {
      id: "seed-vehicle-dave-1",
      customerId: dave.id,
      make: "Toyota",
      model: "Hilux",
      year: 2019,
      registration: "123ABC",
      odometer: 85000,
      colour: "White",
    },
  });

  const sarahCar = await prisma.vehicle.upsert({
    where: { id: "seed-vehicle-sarah-1" },
    update: {},
    create: {
      id: "seed-vehicle-sarah-1",
      customerId: sarah.id,
      make: "Mazda",
      model: "CX-5",
      year: 2021,
      registration: "456XYZ",
      odometer: 32000,
      colour: "Soul Red",
    },
  });

  // Invoice 1 — paid
  const inv1Items = [
    { type: "labour" as const, description: "Full synthetic oil change (5L)", partNumber: "", quantity: 0.5, unitPriceCents: 9500, sortOrder: 0 },
    { type: "part" as const, description: "Castrol Edge 5W-30 5L", partNumber: "CAS-EDGE-5W30", quantity: 1, unitPriceCents: 5500, sortOrder: 1 },
    { type: "part" as const, description: "Oil filter", partNumber: "TOY-OF-001", quantity: 1, unitPriceCents: 1800, sortOrder: 2 },
  ];
  const totals1 = calculateInvoiceTotals(inv1Items);

  await prisma.invoice.upsert({
    where: { invoiceNumber: "INV-0001" },
    update: {},
    create: {
      invoiceNumber: "INV-0001",
      customerId: dave.id,
      vehicleId: daveCar.id,
      status: "paid",
      issueDate: new Date("2026-02-15"),
      dueDate: new Date("2026-03-01"),
      odometerAtService: 84950,
      subtotalCents: totals1.subtotalCents,
      gstCents: totals1.gstCents,
      totalCents: totals1.totalCents,
      items: {
        create: inv1Items.map((item) => ({
          ...item,
          totalCents: lineTotalCents(item.quantity, item.unitPriceCents),
        })),
      },
    },
  });

  // Invoice 2 — sent (outstanding)
  const inv2Items = [
    { type: "labour" as const, description: "Brake pad replacement (front)", partNumber: "", quantity: 2, unitPriceCents: 9500, sortOrder: 0 },
    { type: "part" as const, description: "Front brake pads (set of 4)", partNumber: "MAZ-BP-F001", quantity: 1, unitPriceCents: 12000, sortOrder: 1 },
    { type: "labour" as const, description: "Brake fluid top-up", partNumber: "", quantity: 0.25, unitPriceCents: 9500, sortOrder: 2 },
  ];
  const totals2 = calculateInvoiceTotals(inv2Items);

  await prisma.invoice.upsert({
    where: { invoiceNumber: "INV-0002" },
    update: {},
    create: {
      invoiceNumber: "INV-0002",
      customerId: sarah.id,
      vehicleId: sarahCar.id,
      status: "sent",
      issueDate: new Date("2026-03-20"),
      dueDate: new Date("2026-04-03"),
      odometerAtService: 31800,
      subtotalCents: totals2.subtotalCents,
      gstCents: totals2.gstCents,
      totalCents: totals2.totalCents,
      items: {
        create: inv2Items.map((item) => ({
          ...item,
          totalCents: lineTotalCents(item.quantity, item.unitPriceCents),
        })),
      },
    },
  });

  // Invoice 3 — draft
  const inv3Items = [
    { type: "labour" as const, description: "Full vehicle inspection (45-point)", partNumber: "", quantity: 1.5, unitPriceCents: 9500, sortOrder: 0 },
  ];
  const totals3 = calculateInvoiceTotals(inv3Items);

  await prisma.invoice.upsert({
    where: { invoiceNumber: "INV-0003" },
    update: {},
    create: {
      invoiceNumber: "INV-0003",
      customerId: dave.id,
      vehicleId: daveCar.id,
      status: "draft",
      issueDate: new Date("2026-04-01"),
      dueDate: new Date("2026-04-15"),
      odometerAtService: 85000,
      subtotalCents: totals3.subtotalCents,
      gstCents: totals3.gstCents,
      totalCents: totals3.totalCents,
      items: {
        create: inv3Items.map((item) => ({
          ...item,
          totalCents: lineTotalCents(item.quantity, item.unitPriceCents),
        })),
      },
    },
  });

  console.log("✅ Seed complete");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
