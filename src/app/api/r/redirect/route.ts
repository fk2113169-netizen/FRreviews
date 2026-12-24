import { NextRequest, NextResponse } from "next/server";
import { findStand } from "@/lib/stand";
import { isAllowedRedirectUrl } from "@/lib/security/redirect-validator";
import { sanitizeText } from "@/lib/security/sanitizer";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const rawCode = searchParams.get("code");
  const rawTarget = searchParams.get("target");

  // If a direct target URL is passed as query param, rigorously validate against allowlist
  if (rawTarget) {
    if (!isAllowedRedirectUrl(rawTarget)) {
      return NextResponse.json(
        { error: "Untrusted or unallowed redirect destination." },
        { status: 400 }
      );
    }
    return NextResponse.redirect(new URL(rawTarget, req.url));
  }

  // Otherwise look the code up. Unknown codes get the "not set up yet" page.
  const code = sanitizeText(rawCode || "demo");
  const stand = await findStand(code);
  return NextResponse.redirect(
    stand ? stand.googleReviewUrl : new URL(`/r/${encodeURIComponent(code)}`, req.url)
  );
}
