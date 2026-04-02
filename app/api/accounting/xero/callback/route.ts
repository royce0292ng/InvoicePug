import { type NextRequest, NextResponse } from "next/server";
import { XeroAdapter } from "@/lib/accounting/xero";

export async function GET(request: NextRequest) {
  const callbackUrl = request.url;

  try {
    const adapter = new XeroAdapter();
    await adapter.handleCallback(callbackUrl);
    return NextResponse.redirect(new URL("/settings?connected=xero", request.url));
  } catch (err) {
    console.error("[xero/callback]", err);
    return NextResponse.redirect(new URL("/settings?error=xero", request.url));
  }
}
