import { NextResponse } from "next/server";
import { MyobAdapter } from "@/lib/accounting/myob";

export async function GET() {
  if (!process.env.MYOB_CLIENT_ID) {
    return new NextResponse("MYOB integration not configured (missing MYOB_CLIENT_ID)", { status: 503 });
  }

  const adapter = new MyobAdapter();
  const url = adapter.getAuthUrl();
  return NextResponse.redirect(url);
}
