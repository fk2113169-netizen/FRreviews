import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { store } from "@/lib/store";

const SimulatorPayloadSchema = z.object({
  action: z.enum([
    "TRIGGER_GOOGLE_REVIEW",
    "TRIGGER_INTERCEPT",
    "TRIGGER_DISPATCH",
    "RESET_DATA",
  ]),
  workspaceId: z.string().default("ws-apex-dental"),
  authorName: z.string().optional(),
  rating: z.number().min(1).max(5).optional(),
  text: z.string().optional(),
  customerContact: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = SimulatorPayloadSchema.parse(body);

    const workspace = await store.getWorkspaceById(data.workspaceId);
    if (!workspace) {
      return NextResponse.json({ error: "Workspace not found" }, { status: 404 });
    }

    if (data.action === "RESET_DATA") {
      await store.resetDemoData();
      return NextResponse.json({
        success: true,
        message: "Demo dataset reset to initial state",
      });
    }

    if (data.action === "TRIGGER_GOOGLE_REVIEW") {
      const rating = data.rating || 5;
      const author = data.authorName || "Simulation Test User";
      const sampleTexts: Record<number, string> = {
        5: "Exceptional clinical experience from start to finish! The modern equipment, welcoming team, and gentle care made this the best dental visit I've had.",
        4: "Very good experience overall. Fast check-in and friendly hygienist. Only minor delay was a 5-minute wait in the chair.",
        3: "Average treatment. The doctor was nice, but reception was busy and parking was hard to find.",
        2: "Was quoted one price upfront and then presented with a bill that included extra lab fees. Need more transparency.",
        1: "Waited 45 minutes past my appointment time with no updates from staff. Extremely dissatisfied.",
      };
      const reviewText = data.text || sampleTexts[rating] || "Service experience review.";

      const newReview = await store.addReview({
        workspace_id: workspace.id,
        author_name: author,
        rating,
        text: reviewText,
        source: "SIMULATED",
        status: "REQUIRES_REPLY",
      });

      return NextResponse.json({
        success: true,
        message: `Simulated ${rating}-star Google review injected!`,
        review: newReview,
      });
    }

    if (data.action === "TRIGGER_INTERCEPT") {
      const rating = data.rating && data.rating <= 3 ? data.rating : 2;
      const customerName = data.authorName || "Simulated Dissatisfied Patient";
      const contact = data.customerContact || "+1 (555) 349-1102";
      const message =
        data.text ||
        "The appointment ran 35 minutes late and I had to reschedule my afternoon meetings. Very frustrating.";

      const feedback = await store.addPrivateFeedback({
        workspace_id: workspace.id,
        customer_name: customerName,
        customer_contact: contact,
        rating,
        sentiment: rating === 1 ? "NEGATIVE" : "CRITICAL",
        category: "Scheduling & Wait Time",
        message,
        resolution_status: "OPEN",
      });

      return NextResponse.json({
        success: true,
        message: `Smart Shield simulated intercept captured! Flagged for executive resolution.`,
        feedback,
      });
    }

    if (data.action === "TRIGGER_DISPATCH") {
      const customerName = data.authorName || "Sarah Jenkins";
      const contact = data.customerContact || "+1 (555) 782-9901";
      const shortCode = `sim${Math.floor(1000 + Math.random() * 9000)}`;

      const origin = req.nextUrl.origin;
      const smartShieldUrl = `${origin}/r/${shortCode}`;

      const request = await store.createReviewRequest({
        workspace_id: workspace.id,
        customer_name: customerName,
        customer_contact: contact,
        channel: "SMS",
        short_code: shortCode,
        status: "SENT",
        sent_at: new Date().toISOString(),
      });

      return NextResponse.json({
        success: true,
        message: `Simulated SMS review invite dispatched to ${contact}`,
        request,
        smartShieldUrl,
      });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.issues },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Simulator operation failed" },
      { status: 500 }
    );
  }
}
