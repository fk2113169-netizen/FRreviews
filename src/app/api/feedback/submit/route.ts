import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { savePrivateMessage } from "@/lib/store";
import { findStand } from "@/lib/stand";
import { privateFeedbackSchema } from "@/lib/validations/schemas";
import { getClientIp } from "@/lib/security/rate-limiter";
import { withinLimit } from "@/lib/security/shared-limit";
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

    // Per visitor, and per shop in case many addresses are used.
    const allowed =
      (await withinLimit(`message:${getClientIp(req)}`, 10, 10)) &&
      (await withinLimit(`messages:${stand.workspace.id}`, 100, 60));
    if (!allowed) {
      return NextResponse.json(
        { error: "Too many messages right now. Please try again later." },
        { status: 429 }
      );
    }

    // Throws if it can't be saved, so the customer is never told "sent" wrongly.
    await savePrivateMessage({
      workspaceId: stand.workspace.id,
      standId: stand.stand?.id,
      requestId: stand.request?.id,
      customerName: sanitized.customerName,
      customerContact: sanitized.customerContact,
      rating: sanitized.rating,
      message: sanitized.message,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.issues },
        { status: 400 }
      );
    }
    console.error("Private message not saved:", error);
    return NextResponse.json(
      { error: "Your message wasn’t sent. Please try again." },
      { status: 500 }
    );
  }
}
