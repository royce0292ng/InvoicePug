import { XeroClient, Phone, Invoice as XeroInvoice, LineAmountTypes } from "xero-node";
import { prisma } from "@/lib/prisma";
import type { AccountingAdapter, SyncResult } from "./adapter";

function makeClient(): XeroClient {
  return new XeroClient({
    clientId: process.env.XERO_CLIENT_ID ?? "",
    clientSecret: process.env.XERO_CLIENT_SECRET ?? "",
    redirectUris: [process.env.XERO_REDIRECT_URI ?? "http://localhost:3000/api/accounting/xero/callback"],
    scopes: ["accounting.contacts", "accounting.transactions", "offline_access"],
  });
}

export class XeroAdapter implements AccountingAdapter {
  provider = "xero" as const;

  async getAuthUrl(): Promise<string> {
    const client = makeClient();
    return client.buildConsentUrl();
  }

  async handleCallback(callbackUrl: string): Promise<void> {
    const client = makeClient();
    const tokenSet = await client.apiCallback(callbackUrl);
    await client.updateTenants();
    const tenantId = client.tenants[0]?.tenantId ?? "";

    const expiry = tokenSet.expires_at
      ? new Date(tokenSet.expires_at * 1000)
      : new Date(Date.now() + 30 * 60 * 1000);

    await prisma.accountingConnection.upsert({
      where: { provider: "xero" },
      create: {
        provider: "xero",
        accessToken: tokenSet.access_token!,
        refreshToken: tokenSet.refresh_token ?? "",
        tenantId,
        tokenExpiry: expiry,
        connected: true,
      },
      update: {
        accessToken: tokenSet.access_token!,
        refreshToken: tokenSet.refresh_token ?? "",
        tenantId,
        tokenExpiry: expiry,
        connected: true,
      },
    });
  }

  async refreshTokenIfNeeded(): Promise<void> {
    const conn = await prisma.accountingConnection.findUnique({ where: { provider: "xero" } });
    if (!conn?.connected) return;

    const fiveMinutes = 5 * 60 * 1000;
    if (conn.tokenExpiry.getTime() - Date.now() > fiveMinutes) return;

    const client = makeClient();
    client.setTokenSet({
      access_token: conn.accessToken,
      refresh_token: conn.refreshToken,
    });

    const newToken = await client.refreshToken();
    const expiry = newToken.expires_at
      ? new Date(newToken.expires_at * 1000)
      : new Date(Date.now() + 30 * 60 * 1000);

    await prisma.accountingConnection.update({
      where: { provider: "xero" },
      data: {
        accessToken: newToken.access_token!,
        refreshToken: newToken.refresh_token ?? conn.refreshToken,
        tokenExpiry: expiry,
      },
    });
  }

  private async loadClient(): Promise<{ client: XeroClient; tenantId: string }> {
    const conn = await prisma.accountingConnection.findUnique({ where: { provider: "xero" } });
    if (!conn?.connected) throw new Error("Xero is not connected");

    const client = makeClient();
    client.setTokenSet({
      access_token: conn.accessToken,
      refresh_token: conn.refreshToken,
      expires_at: Math.floor(conn.tokenExpiry.getTime() / 1000),
    });

    return { client, tenantId: conn.tenantId };
  }

  async syncContact(customerId: string): Promise<SyncResult> {
    const { client, tenantId } = await this.loadClient();
    const customer = await prisma.customer.findUniqueOrThrow({ where: { id: customerId } });

    const contactPayload = {
      name: customer.name,
      emailAddress: customer.email || undefined,
      phones: customer.phone
        ? [{ phoneType: Phone.PhoneTypeEnum.DEFAULT, phoneNumber: customer.phone }]
        : [],
    };

    if (customer.xeroContactId) {
      await client.accountingApi.updateContact(tenantId, customer.xeroContactId, {
        contacts: [contactPayload],
      });
      return { externalId: customer.xeroContactId };
    }

    const result = await client.accountingApi.createContacts(tenantId, {
      contacts: [contactPayload],
    });
    const xeroContactId = result.body.contacts![0].contactID!;
    await prisma.customer.update({ where: { id: customerId }, data: { xeroContactId } });
    return { externalId: xeroContactId };
  }

  async syncInvoice(invoiceId: string): Promise<SyncResult> {
    await this.refreshTokenIfNeeded();
    const { client, tenantId } = await this.loadClient();

    const invoice = await prisma.invoice.findUniqueOrThrow({
      where: { id: invoiceId },
      include: { customer: true, items: true },
    });

    const { externalId: xeroContactId } = await this.syncContact(invoice.customerId);

    const lineItems = invoice.items.map((item) => ({
      description: item.description,
      quantity: item.quantity,
      unitAmount: item.unitPriceCents / 100,
      taxType: "OUTPUT2", // Australian GST on sales (inclusive)
    }));

    // Map InvoicePug status to Xero status
    const xeroStatus =
      invoice.status === "paid"
        ? "PAID"
        : invoice.status === "sent"
        ? "AUTHORISED"
        : "DRAFT";

    const invoicePayload: XeroInvoice = {
      type: XeroInvoice.TypeEnum.ACCREC,
      contact: { contactID: xeroContactId },
      invoiceNumber: invoice.invoiceNumber,
      date: invoice.issueDate.toISOString().split("T")[0],
      dueDate: invoice.dueDate.toISOString().split("T")[0],
      lineAmountTypes: LineAmountTypes.Inclusive,
      lineItems,
      status: XeroInvoice.StatusEnum[xeroStatus as keyof typeof XeroInvoice.StatusEnum],
      reference: invoice.notes || undefined,
    };

    if (invoice.externalId) {
      await client.accountingApi.updateInvoice(tenantId, invoice.externalId, {
        invoices: [invoicePayload],
      });
      return { externalId: invoice.externalId };
    }

    const result = await client.accountingApi.createInvoices(tenantId, {
      invoices: [invoicePayload],
    });
    const externalId = result.body.invoices![0].invoiceID!;
    return { externalId };
  }
}
