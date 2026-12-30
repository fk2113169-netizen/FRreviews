import { NextResponse, type NextRequest } from "next/server";
import { openLink } from "@/lib/access";

/** Remembers the secret link on this device, then moves on so it leaves the address bar. */
export async function GET(req: NextRequest, context: { params: Promise<{ key: string }> }) {
  const { key } = await context.params;
  const ok = await openLink("owner", key);
  return NextResponse.redirect(new URL(ok ? "/owner" : "/owner?link=wrong", req.url));
}
