import { NextResponse } from "next/server";
import { XeroAdapter } from "@/lib/accounting/xero";

export async function GET() {
  if (!process.env.XERO_CLIENT_ID) {
    return new NextResponse("Xero integration not configured (missing XERO_CLIENT_ID)", { status: 503 });
  }

  const adapter = new XeroAdapter();
  const url = await adapter.getAuthUrl();
  return NextResponse.redirect(url);
}
