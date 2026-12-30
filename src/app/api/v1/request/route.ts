import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createReviewRequest, getWorkspace } from "@/lib/store";
import { hasApiKey } from "@/lib/security/api-key";
import { siteOrigin } from "@/lib/origin";
import { randomCode } from "@/lib/secrets";

const DispatchSchema = z.object({
  workspaceId: z.string().min(1, "Workspace ID is required"),
  customerName: z.string().min(2, "Customer name must be at least 2 characters"),
  customerContact: z.string().min(5, "Valid phone or email is required"),
  channel: z.enum(["SMS", "WHATSAPP", "EMAIL"]).default("SMS"),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

export async function POST(req: NextRequest) {
  try {
    if (!hasApiKey(req)) {
      return NextResponse.json({ error: "Not authorised" }, { status: 401 });
    }

    const body = await req.json();
    const validated = DispatchSchema.parse(body);

    const workspace = await getWorkspace(validated.workspaceId);
    if (!workspace) {
      return NextResponse.json(
        { error: "Workspace not found" },
        { status: 404 }
      );
    }

    // Random, because the page it opens greets the customer by name.
    const shortCode = randomCode(10);

    const newRequest = await createReviewRequest({
      workspaceId: workspace.id,
      customerName: validated.customerName,
      customerContact: validated.customerContact,
      channel: validated.channel,
      shortCode,
      metadata: validated.metadata,
    });

    const origin = await siteOrigin();
    const smartShieldUrl = `${origin}/r/${shortCode}`;

    return NextResponse.json({
      success: true,
      request: newRequest,
      shortCode,
      smartShieldUrl,
      simulatedDispatch: {
        channel: validated.channel,
        recipient: validated.customerContact,
        previewMessage: `Hi ${validated.customerName}, thanks for visiting ${workspace.name}! How did we do? Share your feedback: ${smartShieldUrl}`,
        status: "DELIVERED_INSTANT",
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation failed", details: error.issues },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Failed to dispatch review request" },
      { status: 500 }
    );
  }
}
