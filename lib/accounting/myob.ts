import { prisma } from "@/lib/prisma";
import type { AccountingAdapter, SyncResult } from "./adapter";

const MYOB_AUTH_URL = "https://secure.myob.com/oauth2/v1/authorize";
const MYOB_TOKEN_URL = "https://secure.myob.com/oauth2/v1/token";
const MYOB_API_BASE = "https://api.myob.com/accountright";

function getConfig() {
  return {
    clientId: process.env.MYOB_CLIENT_ID ?? "",
    clientSecret: process.env.MYOB_CLIENT_SECRET ?? "",
    redirectUri: process.env.MYOB_REDIRECT_URI ?? "http://localhost:3000/api/accounting/myob/callback",
  };
}

export class MyobAdapter implements AccountingAdapter {
  provider = "myob" as const;

  getAuthUrl(): string {
    const { clientId, redirectUri } = getConfig();
    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: "CompanyFile",
    });
    return `${MYOB_AUTH_URL}?${params}`;
  }

  async handleCallback(callbackUrl: string): Promise<void> {
    const { clientId, clientSecret, redirectUri } = getConfig();
    const url = new URL(callbackUrl);
    const code = url.searchParams.get("code");
    if (!code) throw new Error("No code in MYOB callback");

    const res = await fetch(MYOB_TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
        code,
      }),
    });

    if (!res.ok) throw new Error(`MYOB token exchange failed: ${res.status}`);
    const token = (await res.json()) as {
      access_token: string;
      refresh_token: string;
      expires_in: number;
    };

    // Fetch company files to get the companyFileId (stored as tenantId)
    const filesRes = await fetch(MYOB_API_BASE, {
      headers: {
        Authorization: `Bearer ${token.access_token}`,
        "x-myobapi-key": clientId,
      },
    });
    const files = filesRes.ok ? ((await filesRes.json()) as { Id: string; Uri: string }[]) : [];
    const tenantId = files[0]?.Id ?? "";

    const expiry = new Date(Date.now() + token.expires_in * 1000);

    await prisma.accountingConnection.upsert({
      where: { provider: "myob" },
      create: {
        provider: "myob",
        accessToken: token.access_token,
        refreshToken: token.refresh_token,
        tenantId,
        tokenExpiry: expiry,
        connected: true,
      },
      update: {
        accessToken: token.access_token,
        refreshToken: token.refresh_token,
        tenantId,
        tokenExpiry: expiry,
        connected: true,
      },
    });
  }

  async refreshTokenIfNeeded(): Promise<void> {
    const conn = await prisma.accountingConnection.findUnique({ where: { provider: "myob" } });
    if (!conn?.connected) return;

    const fiveMinutes = 5 * 60 * 1000;
    if (conn.tokenExpiry.getTime() - Date.now() > fiveMinutes) return;

    const { clientId, clientSecret, redirectUri } = getConfig();
    const res = await fetch(MYOB_TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "refresh_token",
        refresh_token: conn.refreshToken,
      }),
    });

    if (!res.ok) return;
    const token = (await res.json()) as {
      access_token: string;
      refresh_token?: string;
      expires_in: number;
    };

    await prisma.accountingConnection.update({
      where: { provider: "myob" },
      data: {
        accessToken: token.access_token,
        refreshToken: token.refresh_token ?? conn.refreshToken,
        tokenExpiry: new Date(Date.now() + token.expires_in * 1000),
      },
    });
  }

  private async getHeaders(): Promise<{ Authorization: string; "x-myobapi-key": string; "Content-Type": string; Accept: string }> {
    const conn = await prisma.accountingConnection.findUnique({ where: { provider: "myob" } });
    if (!conn?.connected) throw new Error("MYOB is not connected");
    return {
      Authorization: `Bearer ${conn.accessToken}`,
      "x-myobapi-key": getConfig().clientId,
      "Content-Type": "application/json",
      Accept: "application/json",
    };
  }

  private async getCompanyFileUri(): Promise<string> {
    const conn = await prisma.accountingConnection.findUnique({ where: { provider: "myob" } });
    if (!conn?.tenantId) throw new Error("No MYOB company file configured");
    const headers = await this.getHeaders();
    const filesRes = await fetch(MYOB_API_BASE, { headers });
    if (!filesRes.ok) throw new Error("Failed to fetch MYOB company files");
    const files = (await filesRes.json()) as { Id: string; Uri: string }[];
    const file = files.find((f) => f.Id === conn.tenantId);
    return file?.Uri ?? files[0]?.Uri ?? "";
  }

  async syncContact(customerId: string): Promise<SyncResult> {
    await this.refreshTokenIfNeeded();
    const headers = await this.getHeaders();
    const fileUri = await this.getCompanyFileUri();
    const customer = await prisma.customer.findUniqueOrThrow({ where: { id: customerId } });

    const payload = {
      CompanyName: customer.name,
      IsActive: true,
      Addresses: [
        {
          Location: 1,
          Street: customer.address || "",
          Phone1: customer.phone || "",
          Email: customer.email || "",
        },
      ],
    };

    if (customer.myobUid) {
      await fetch(`${fileUri}/Contact/Customer/${customer.myobUid}`, {
        method: "PUT",
        headers,
        body: JSON.stringify(payload),
      });
      return { externalId: customer.myobUid };
    }

    const res = await fetch(`${fileUri}/Contact/Customer`, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
    });

    if (!res.ok) throw new Error(`MYOB contact sync failed: ${res.status}`);
    // MYOB returns the UID in the Location header
    const location = res.headers.get("Location") ?? "";
    const myobUid = location.split("/").pop() ?? "";
    await prisma.customer.update({ where: { id: customerId }, data: { myobUid } });
    return { externalId: myobUid };
  }

  async syncInvoice(invoiceId: string): Promise<SyncResult> {
    await this.refreshTokenIfNeeded();
    const headers = await this.getHeaders();
    const fileUri = await this.getCompanyFileUri();

    const invoice = await prisma.invoice.findUniqueOrThrow({
      where: { id: invoiceId },
      include: { customer: true, items: true },
    });

    const { externalId: contactUid } = await this.syncContact(invoice.customerId);

    const lines = invoice.items.map((item) => ({
      Type: "Transaction",
      Description: item.description,
      UnitCount: item.quantity,
      UnitPrice: item.unitPriceCents / 100,
      Total: item.totalCents / 100,
      TaxCode: { Code: "GST" },
      Account: { DisplayID: "4-0000" }, // Default income account — configure in MYOB
    }));

    const payload = {
      Date: invoice.issueDate.toISOString().split("T")[0],
      Number: invoice.invoiceNumber,
      CustomerPurchaseOrderNumber: invoice.invoiceNumber,
      Contact: { UID: contactUid },
      Lines: lines,
      IsTaxInclusive: true,
    };

    if (invoice.externalId) {
      await fetch(`${fileUri}/Sale/Invoice/Service/${invoice.externalId}`, {
        method: "PUT",
        headers,
        body: JSON.stringify(payload),
      });
      return { externalId: invoice.externalId };
    }

    const res = await fetch(`${fileUri}/Sale/Invoice/Service`, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
    });

    if (!res.ok) throw new Error(`MYOB invoice sync failed: ${res.status}`);
    const location = res.headers.get("Location") ?? "";
    const externalId = location.split("/").pop() ?? "";
    return { externalId };
  }
}
