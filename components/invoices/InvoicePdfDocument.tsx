import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
} from "@react-pdf/renderer";
import { formatCurrency, formatDate } from "@/lib/format";
import type { Invoice, InvoiceItem, Customer, Vehicle, WorkshopSettings } from "@/app/generated/prisma/client";

type InvoicePdfProps = {
  invoice: Invoice & {
    customer: Customer;
    vehicle: Vehicle;
    items: InvoiceItem[];
  };
  settings: WorkshopSettings | null;
};

const AMBER = "#D97706";
const DARK = "#111827";
const GRAY = "#6B7280";
const LIGHT = "#F9FAFB";
const BORDER = "#E5E7EB";
const WHITE = "#FFFFFF";

const s = StyleSheet.create({
  page: {
    fontFamily: "Helvetica",
    fontSize: 10,
    color: DARK,
    backgroundColor: WHITE,
    paddingHorizontal: 40,
    paddingVertical: 36,
  },

  // ── Header ─────────────────────────────────────────────────────────────────
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  businessName: {
    fontFamily: "Helvetica-Bold",
    fontSize: 18,
    color: DARK,
    marginBottom: 4,
  },
  headerMeta: {
    fontSize: 9,
    color: GRAY,
    marginBottom: 2,
  },
  taxInvoice: {
    fontFamily: "Helvetica-Bold",
    fontSize: 22,
    color: AMBER,
    textAlign: "right",
    marginBottom: 6,
  },
  invoiceNumberText: {
    fontFamily: "Helvetica-Bold",
    fontSize: 11,
    textAlign: "right",
    color: DARK,
    marginBottom: 4,
  },
  headerDetail: {
    fontSize: 9,
    color: GRAY,
    textAlign: "right",
    marginBottom: 2,
  },
  statusPill: {
    marginTop: 6,
    alignSelf: "flex-end",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    backgroundColor: LIGHT,
  },
  statusText: {
    fontSize: 8,
    fontFamily: "Helvetica-Bold",
    color: GRAY,
    textTransform: "capitalize",
  },

  // ── Divider ────────────────────────────────────────────────────────────────
  divider: {
    height: 1,
    backgroundColor: AMBER,
    marginBottom: 16,
  },
  dividerThin: {
    height: 1,
    backgroundColor: BORDER,
    marginBottom: 12,
  },

  // ── Info section (Bill To / Vehicle) ───────────────────────────────────────
  infoSection: {
    flexDirection: "row",
    gap: 16,
    marginBottom: 20,
  },
  infoBox: {
    flex: 1,
    backgroundColor: LIGHT,
    borderRadius: 4,
    padding: 10,
  },
  infoLabel: {
    fontFamily: "Helvetica-Bold",
    fontSize: 7,
    color: GRAY,
    letterSpacing: 0.8,
    marginBottom: 5,
    textTransform: "uppercase",
  },
  infoName: {
    fontFamily: "Helvetica-Bold",
    fontSize: 11,
    color: DARK,
    marginBottom: 3,
  },
  infoText: {
    fontSize: 9,
    color: GRAY,
    marginBottom: 2,
  },

  // ── Table ─────────────────────────────────────────────────────────────────
  tableSection: {
    marginBottom: 16,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: DARK,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 3,
    marginBottom: 2,
  },
  tableHeaderText: {
    fontFamily: "Helvetica-Bold",
    fontSize: 8,
    color: WHITE,
    textTransform: "uppercase",
    letterSpacing: 0.3,
  },
  tableRow: {
    flexDirection: "row",
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
    alignItems: "flex-start",
  },
  tableRowAlt: {
    backgroundColor: LIGHT,
  },
  tableCell: {
    fontSize: 9,
    color: DARK,
  },
  tableCellGray: {
    fontSize: 9,
    color: GRAY,
  },

  // Column widths
  colType: { width: 42 },
  colDesc: { flex: 1 },
  colPart: { width: 60 },
  colQty: { width: 32, textAlign: "right" },
  colUnit: { width: 62, textAlign: "right" },
  colTotal: { width: 62, textAlign: "right" },

  // ── Totals ────────────────────────────────────────────────────────────────
  totalsSection: {
    alignItems: "flex-end",
    marginBottom: 20,
  },
  totalsTable: {
    width: 220,
  },
  totalsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 3,
  },
  totalsLabel: {
    fontSize: 9,
    color: GRAY,
  },
  totalsValue: {
    fontSize: 9,
    color: DARK,
    fontFamily: "Helvetica-Bold",
  },
  totalsDivider: {
    height: 1,
    backgroundColor: DARK,
    marginVertical: 4,
  },
  grandTotalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 3,
  },
  grandTotalLabel: {
    fontFamily: "Helvetica-Bold",
    fontSize: 11,
    color: DARK,
  },
  grandTotalValue: {
    fontFamily: "Helvetica-Bold",
    fontSize: 13,
    color: AMBER,
  },

  // ── Payment Details ───────────────────────────────────────────────────────
  paymentSection: {
    backgroundColor: LIGHT,
    borderRadius: 4,
    padding: 10,
    marginBottom: 14,
  },
  sectionLabel: {
    fontFamily: "Helvetica-Bold",
    fontSize: 7,
    color: GRAY,
    letterSpacing: 0.8,
    textTransform: "uppercase",
    marginBottom: 6,
  },
  paymentRow: {
    flexDirection: "row",
    gap: 16,
    flexWrap: "wrap",
  },
  paymentItem: {
    fontSize: 9,
    color: DARK,
  },
  paymentItemLabel: {
    fontSize: 8,
    color: GRAY,
    marginBottom: 1,
  },

  // ── Notes ─────────────────────────────────────────────────────────────────
  notesSection: {
    marginBottom: 14,
  },
  notesText: {
    fontSize: 9,
    color: GRAY,
    lineHeight: 1.5,
  },

  // ── Footer ────────────────────────────────────────────────────────────────
  footer: {
    marginTop: "auto",
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: BORDER,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  footerText: {
    fontSize: 8,
    color: GRAY,
  },
  footerBrand: {
    fontSize: 8,
    color: GRAY,
    fontFamily: "Helvetica-Bold",
  },
});

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function InvoicePdfDocument({ invoice, settings }: InvoicePdfProps) {
  const biz = {
    name: settings?.businessName ?? "My Workshop",
    abn: settings?.abn ?? "",
    address: settings?.address ?? "",
    phone: settings?.phone ?? "",
    email: settings?.email ?? "",
    bankName: settings?.bankName ?? "",
    bankBsb: settings?.bankBsb ?? "",
    bankAccount: settings?.bankAccount ?? "",
    paymentTermsDays: settings?.paymentTermsDays ?? 14,
  };

  return (
    <Document
      title={invoice.invoiceNumber}
      author={biz.name}
      creator="InvoicePug"
    >
      <Page size="A4" style={s.page}>
        {/* ── Header ── */}
        <View style={s.header}>
          {/* Left: Workshop info */}
          <View style={{ flex: 1 }}>
            <Text style={s.businessName}>{biz.name}</Text>
            {biz.abn && <Text style={s.headerMeta}>ABN: {biz.abn}</Text>}
            {biz.address && <Text style={s.headerMeta}>{biz.address}</Text>}
            {biz.phone && <Text style={s.headerMeta}>Ph: {biz.phone}</Text>}
            {biz.email && <Text style={s.headerMeta}>{biz.email}</Text>}
          </View>

          {/* Right: Invoice details */}
          <View style={{ alignItems: "flex-end" }}>
            <Text style={s.taxInvoice}>TAX INVOICE</Text>
            <Text style={s.invoiceNumberText}>{invoice.invoiceNumber}</Text>
            <Text style={s.headerDetail}>
              Issue Date: {formatDate(invoice.issueDate)}
            </Text>
            <Text style={s.headerDetail}>
              Due Date: {formatDate(invoice.dueDate)}
            </Text>
            <View style={s.statusPill}>
              <Text style={s.statusText}>{capitalize(invoice.status)}</Text>
            </View>
          </View>
        </View>

        <View style={s.divider} />

        {/* ── Bill To / Vehicle ── */}
        <View style={s.infoSection}>
          {/* Customer */}
          <View style={s.infoBox}>
            <Text style={s.infoLabel}>Bill To</Text>
            <Text style={s.infoName}>{invoice.customer.name}</Text>
            {invoice.customer.address && (
              <Text style={s.infoText}>{invoice.customer.address}</Text>
            )}
            {invoice.customer.phone && (
              <Text style={s.infoText}>{invoice.customer.phone}</Text>
            )}
            {invoice.customer.email && (
              <Text style={s.infoText}>{invoice.customer.email}</Text>
            )}
          </View>

          {/* Vehicle */}
          <View style={s.infoBox}>
            <Text style={s.infoLabel}>Vehicle</Text>
            <Text style={s.infoName}>
              {[invoice.vehicle.year, invoice.vehicle.make, invoice.vehicle.model]
                .filter(Boolean)
                .join(" ")}
            </Text>
            {invoice.vehicle.colour && (
              <Text style={s.infoText}>{invoice.vehicle.colour}</Text>
            )}
            {invoice.vehicle.registration && (
              <Text style={s.infoText}>
                Registration: {invoice.vehicle.registration}
              </Text>
            )}
            {invoice.odometerAtService != null && (
              <Text style={s.infoText}>
                Odometer: {invoice.odometerAtService.toLocaleString()} km at service
              </Text>
            )}
            {invoice.vehicle.vin && (
              <Text style={[s.infoText, { fontFamily: "Courier", fontSize: 8 }]}>
                VIN: {invoice.vehicle.vin}
              </Text>
            )}
          </View>
        </View>

        {/* ── Line Items Table ── */}
        <View style={s.tableSection}>
          {/* Table header */}
          <View style={s.tableHeader}>
            <Text style={[s.tableHeaderText, s.colType]}>Type</Text>
            <Text style={[s.tableHeaderText, s.colDesc]}>Description</Text>
            <Text style={[s.tableHeaderText, s.colPart]}>Part #</Text>
            <Text style={[s.tableHeaderText, s.colQty]}>Qty</Text>
            <Text style={[s.tableHeaderText, s.colUnit]}>Unit Price</Text>
            <Text style={[s.tableHeaderText, s.colTotal]}>Total</Text>
          </View>

          {/* Item rows */}
          {invoice.items.map((item, i) => (
            <View
              key={item.id}
              style={[s.tableRow, i % 2 === 1 ? s.tableRowAlt : {}]}
            >
              <Text style={[s.tableCellGray, s.colType]}>
                {item.type === "labour" ? "Labour" : "Part"}
              </Text>
              <Text style={[s.tableCell, s.colDesc]}>{item.description}</Text>
              <Text style={[s.tableCellGray, s.colPart, { fontFamily: "Courier", fontSize: 8 }]}>
                {item.partNumber || "—"}
              </Text>
              <Text style={[s.tableCell, s.colQty]}>{item.quantity}</Text>
              <Text style={[s.tableCell, s.colUnit]}>
                {formatCurrency(item.unitPriceCents)}
              </Text>
              <Text style={[s.tableCell, { ...s.colTotal, fontFamily: "Helvetica-Bold" }]}>
                {formatCurrency(item.totalCents)}
              </Text>
            </View>
          ))}
        </View>

        {/* ── Totals ── */}
        <View style={s.totalsSection}>
          <View style={s.totalsTable}>
            <View style={s.totalsRow}>
              <Text style={s.totalsLabel}>Subtotal (ex-GST)</Text>
              <Text style={s.totalsValue}>
                {formatCurrency(invoice.subtotalCents)}
              </Text>
            </View>
            <View style={s.totalsRow}>
              <Text style={s.totalsLabel}>GST (10%)</Text>
              <Text style={s.totalsValue}>
                {formatCurrency(invoice.gstCents)}
              </Text>
            </View>
            <View style={s.totalsDivider} />
            <View style={s.grandTotalRow}>
              <Text style={s.grandTotalLabel}>TOTAL DUE</Text>
              <Text style={s.grandTotalValue}>
                {formatCurrency(invoice.totalCents)}
              </Text>
            </View>
          </View>
        </View>

        {/* ── Payment Details ── */}
        {(biz.bankName || biz.bankBsb || biz.bankAccount) && (
          <View style={s.paymentSection}>
            <Text style={s.sectionLabel}>Payment Details</Text>
            <View style={s.paymentRow}>
              {biz.bankName && (
                <View>
                  <Text style={s.paymentItemLabel}>Bank</Text>
                  <Text style={s.paymentItem}>{biz.bankName}</Text>
                </View>
              )}
              {biz.bankBsb && (
                <View>
                  <Text style={s.paymentItemLabel}>BSB</Text>
                  <Text style={[s.paymentItem, { fontFamily: "Courier" }]}>
                    {biz.bankBsb}
                  </Text>
                </View>
              )}
              {biz.bankAccount && (
                <View>
                  <Text style={s.paymentItemLabel}>Account</Text>
                  <Text style={[s.paymentItem, { fontFamily: "Courier" }]}>
                    {biz.bankAccount}
                  </Text>
                </View>
              )}
              <View>
                <Text style={s.paymentItemLabel}>Payment Terms</Text>
                <Text style={s.paymentItem}>
                  {biz.paymentTermsDays} days from invoice date
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* ── Notes ── */}
        {invoice.notes && (
          <View style={s.notesSection}>
            <Text style={s.sectionLabel}>Notes</Text>
            <Text style={s.notesText}>{invoice.notes}</Text>
          </View>
        )}

        {/* ── Footer ── */}
        <View style={s.footer}>
          <Text style={s.footerText}>
            Thank you for your business. Please quote {invoice.invoiceNumber} when making payment.
          </Text>
          <Text style={s.footerBrand}>InvoicePug 🐾</Text>
        </View>
      </Page>
    </Document>
  );
}
