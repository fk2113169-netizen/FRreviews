import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { store } from "@/lib/store";

const UpdateFeedbackSchema = z.object({
  id: z.string().min(1),
  resolutionStatus: z.enum(["OPEN", "IN_PROGRESS", "RESOLVED", "DISMISSED"]).optional(),
  internalNotes: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validated = UpdateFeedbackSchema.parse(body);

    const updated = await store.updatePrivateFeedback(validated.id, {
      resolution_status: validated.resolutionStatus,
      internal_notes: validated.internalNotes,
      resolved_at:
        validated.resolutionStatus === "RESOLVED"
          ? new Date().toISOString()
          : undefined,
    });

    return NextResponse.json({
      success: true,
      feedback: updated,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.issues },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Failed to update feedback" },
      { status: 500 }
    );
  }
}
