import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { store } from "@/lib/store";
import { findStand } from "@/lib/stand";
import { privateFeedbackSchema } from "@/lib/validations/schemas";
import { sanitizeObject } from "@/lib/security/sanitizer";

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.json();

    // 1. Zod validation
    const parsed = privateFeedbackSchema.parse(rawBody);

    // 2. Security sanitization (strip HTML/script tags to prevent stored XSS)
    const sanitized = sanitizeObject(parsed);

    const stand = await findStand(sanitized.shortCode);
    if (!stand) {
      return NextResponse.json({ error: "Unknown stand code" }, { status: 404 });
    }
    // The public demo belongs to no business, so there is nowhere to save it.
    if (!stand.workspace) {
      return NextResponse.json({ success: true, demo: true });
    }

    if (stand.request) {
      await store.updateReviewRequest(stand.request.id, {
        status: "INTERCEPTED_PRIVATE",
        rating_selected: sanitized.rating,
        completed_at: new Date().toISOString(),
      });
    }

    const sentiment =
      sanitized.rating === 1
        ? "NEGATIVE"
        : sanitized.rating === 2
        ? "CRITICAL"
        : "DISAPPOINTED";

    const feedback = await store.addPrivateFeedback({
      workspace_id: stand.workspace.id,
      request_id: stand.request?.id,
      customer_name: sanitized.customerName,
      customer_contact: sanitized.customerContact,
      rating: sanitized.rating,
      sentiment,
      category: sanitized.category,
      message: sanitized.message,
      resolution_status: "OPEN",
    });

    return NextResponse.json({
      success: true,
      message:
        "Your message has been delivered directly to the executive management team. We will review this with urgency.",
      feedbackId: feedback.id,
      resolutionStatus: "OPEN",
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.issues },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Failed to submit executive feedback" },
      { status: 500 }
    );
  }
}
