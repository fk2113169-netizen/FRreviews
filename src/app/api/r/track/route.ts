import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { recordGoogleTap } from "@/lib/store";
import { trackTapSchema } from "@/lib/validations/schemas";
import { findStand } from "@/lib/stand";
import { sanitizeText } from "@/lib/security/sanitizer";

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.json();
    const { shortCode } = trackTapSchema.parse(rawBody);

    const stand = await findStand(sanitizeText(shortCode));
    if (!stand) {
      return NextResponse.json({ error: "Unknown stand code" }, { status: 404 });
    }

    // Called when a customer opens Google. A rating never decides where they go.
    await recordGoogleTap(stand);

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
