import { type NextRequest, NextResponse } from "next/server";
import { MyobAdapter } from "@/lib/accounting/myob";

export async function GET(request: NextRequest) {
  const callbackUrl = request.url;

  try {
    const adapter = new MyobAdapter();
    await adapter.handleCallback(callbackUrl);
    return NextResponse.redirect(new URL("/settings?connected=myob", request.url));
  } catch (err) {
    console.error("[myob/callback]", err);
    return NextResponse.redirect(new URL("/settings?error=myob", request.url));
  }
}
