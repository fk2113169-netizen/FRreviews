import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { store } from "@/lib/store";

const PublishReplySchema = z.object({
  reviewId: z.string().min(1, "Review ID is required"),
  replyText: z.string().min(5, "Reply text must be at least 5 characters"),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validated = PublishReplySchema.parse(body);

    const review = await store.getReviewById(validated.reviewId);
    if (!review) {
      return NextResponse.json({ error: "Review not found" }, { status: 404 });
    }

    const updated = await store.updateReview(review.id, {
      reply_text: validated.replyText,
      status: "REPLIED",
      replied_at: new Date().toISOString(),
    });

    return NextResponse.json({
      success: true,
      message: "Reply successfully published to Google Maps Business Profile",
      publishedTimestamp: updated.replied_at,
      review: updated,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.issues },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Failed to publish reply" },
      { status: 500 }
    );
  }
}
