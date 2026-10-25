import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { store } from "@/lib/store";
import { synthesizeReviewReply } from "@/lib/ai-synthesizer";

const GenerateReplySchema = z.object({
  reviewId: z.string().min(1, "Review ID is required"),
  tone: z.enum(["executive", "warm", "deescalation"]).default("executive"),
  customInstructions: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validated = GenerateReplySchema.parse(body);

    const review = await store.getReviewById(validated.reviewId);
    if (!review) {
      return NextResponse.json({ error: "Review not found" }, { status: 404 });
    }

    const workspace = await store.getWorkspaceById(review.workspace_id);

    const reply = await synthesizeReviewReply({
      authorName: review.author_name,
      rating: review.rating,
      reviewText: review.text,
      businessName: workspace ? workspace.name : "our company",
      tone: validated.tone,
      customInstructions:
        validated.customInstructions ||
        workspace?.settings?.custom_prompt_instructions,
    });

    // Save as draft on the review
    const updated = await store.updateReview(review.id, {
      ai_reply_draft: reply,
      reply_tone: validated.tone,
    });

    return NextResponse.json({
      success: true,
      reviewId: review.id,
      generatedReply: reply,
      tone: validated.tone,
      updatedReview: updated,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.issues },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Failed to generate reply" },
      { status: 500 }
    );
  }
}
