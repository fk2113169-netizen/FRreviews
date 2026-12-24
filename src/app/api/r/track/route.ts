import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { store } from "@/lib/store";
import { trackTapSchema } from "@/lib/validations/schemas";
import { findStand } from "@/lib/stand";
import { sanitizeText } from "@/lib/security/sanitizer";

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.json();
    const { shortCode, rating } = trackTapSchema.parse(rawBody);

    const stand = await findStand(sanitizeText(shortCode));
    if (!stand) {
      return NextResponse.json({ error: "Unknown stand code" }, { status: 404 });
    }
    const reviewRequest = stand.request;

    // Called when a customer opens Google. The rating never decides where they go.
    if (reviewRequest) {
      const now = new Date().toISOString();
      await store.updateReviewRequest(reviewRequest.id, {
        ...(rating === undefined ? {} : { rating_selected: rating }),
        clicked_at: reviewRequest.clicked_at || now,
        status: "REDIRECTED_PUBLIC",
        completed_at: now,
      });
    }

    return NextResponse.json({
      action: "REDIRECT_GOOGLE",
      googleReviewUrl: stand.googleReviewUrl,
    });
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
