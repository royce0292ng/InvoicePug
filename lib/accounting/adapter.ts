import type { Invoice, Customer, InvoiceItem } from "@/app/generated/prisma/client";

export type AccountingProvider = "xero" | "myob";

export interface InvoiceWithRelations extends Invoice {
  customer: Customer;
  items: InvoiceItem[];
}

export interface SyncResult {
  externalId: string;
}

export interface AccountingAdapter {
  provider: AccountingProvider;
  /** Returns the URL to redirect the user to for OAuth consent. */
  getAuthUrl(): string | Promise<string>;
  /** Exchanges the OAuth callback URL for tokens and stores them. */
  handleCallback(callbackUrl: string): Promise<void>;
  /** Refreshes the access token if it is within 5 minutes of expiry. */
  refreshTokenIfNeeded(): Promise<void>;
  /** Pushes a contact (customer) to the accounting platform. Returns external ID. */
  syncContact(customerId: string): Promise<SyncResult>;
  /** Pushes an invoice to the accounting platform. Returns external ID. */
  syncInvoice(invoiceId: string): Promise<SyncResult>;
}
