import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { store } from "@/lib/store";
import { privateFeedbackSchema } from "@/lib/validations/schemas";
import { sanitizeObject } from "@/lib/security/sanitizer";

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.json();

    // 1. Zod validation
    const parsed = privateFeedbackSchema.parse(rawBody);

    // 2. Security sanitization (strip HTML/script tags to prevent stored XSS)
    const sanitized = sanitizeObject(parsed);

    let workspaceId: string | undefined;
    let requestId: string | undefined;

    if (sanitized.shortCode) {
      const request = await store.getReviewRequestByCode(sanitized.shortCode);
      if (request) {
        workspaceId = request.workspace_id;
        requestId = request.id;
        await store.updateReviewRequest(request.id, {
          status: "INTERCEPTED_PRIVATE",
          rating_selected: sanitized.rating,
          completed_at: new Date().toISOString(),
        });
      }
    }

    if (!workspaceId) {
      const firstWs = (await store.getWorkspaces())[0];
      workspaceId = firstWs.id;
    }

    const sentiment =
      sanitized.rating === 1
        ? "NEGATIVE"
        : sanitized.rating === 2
        ? "CRITICAL"
        : "DISAPPOINTED";

    const feedback = await store.addPrivateFeedback({
      workspace_id: workspaceId,
      request_id: requestId,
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
