import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/store";
import { getSafeRedirectUrl, isAllowedRedirectUrl } from "@/lib/security/redirect-validator";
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

  // Otherwise, lookup by NFC code from trusted database
  const safeCode = sanitizeText(rawCode || "demo");
  const reviewRequest = await store.getReviewRequestByCode(safeCode);
  const workspace = reviewRequest
    ? await store.getWorkspaceById(reviewRequest.workspace_id)
    : (await store.getWorkspaces())[0];

  const destination =
    workspace?.google_review_url ||
    "https://search.google.com/local/writereview?placeid=ChIJN1t_tDeuEmsRUsoyG83frY4";

  // Enforce allowlist check before redirecting
  const safeUrl = getSafeRedirectUrl(destination);

  return NextResponse.redirect(new URL(safeUrl));
}
