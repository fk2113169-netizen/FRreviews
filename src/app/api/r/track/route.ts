import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { store } from "@/lib/store";
import { trackTapSchema } from "@/lib/validations/schemas";
import { getSafeRedirectUrl } from "@/lib/security/redirect-validator";
import { sanitizeText } from "@/lib/security/sanitizer";

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.json();
    const { shortCode, rating = 5 } = trackTapSchema.parse(rawBody);

    const safeShortCode = sanitizeText(shortCode);
    const reviewRequest = await store.getReviewRequestByCode(safeShortCode);
    const workspace = reviewRequest
      ? await store.getWorkspaceById(reviewRequest.workspace_id)
      : (await store.getWorkspaces())[0];

    const threshold = workspace?.settings?.threshold_stars_public || 4;
    const isPublicPositive = rating >= threshold;

    if (reviewRequest) {
      await store.updateReviewRequest(reviewRequest.id, {
        rating_selected: rating,
        clicked_at: reviewRequest.clicked_at || new Date().toISOString(),
        status: isPublicPositive ? "REDIRECTED_PUBLIC" : "INTERCEPTED_PRIVATE",
        completed_at: new Date().toISOString(),
      });
    }

    if (isPublicPositive) {
      // Direct deep link to Google Reviews with Open Redirect Protection
      const placeId = workspace?.google_place_id || "ChIJN1t_tDeuEmsRUsoyG83frY4";
      const rawUrl =
        workspace?.google_review_url ||
        `https://search.google.com/local/writereview?placeid=${placeId}`;

      // Open redirect check against strict allowlist
      const googleReviewUrl = getSafeRedirectUrl(rawUrl);

      return NextResponse.json({
        action: "REDIRECT_GOOGLE",
        rating,
        googleReviewUrl,
        customerName: reviewRequest?.customer_name,
        businessName: workspace?.name || "FRreviews Partner",
        message: "Routing to official Google Maps review submission...",
      });
    } else {
      return NextResponse.json({
        action: "INTERCEPT_PRIVATE",
        rating,
        businessName: workspace?.name || "FRreviews Partner",
        customerName: reviewRequest?.customer_name,
        customerContact: reviewRequest?.customer_contact,
        message: "Activating Smart Shield Private Executive Resolution Drawer",
      });
    }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid rating telemetry", details: error.issues },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Failed to process rating telemetry" },
      { status: 500 }
    );
  }
}
