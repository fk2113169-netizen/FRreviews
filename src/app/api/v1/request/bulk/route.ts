import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { store } from "@/lib/store";

const BulkContactSchema = z.object({
  customerName: z.string().min(2),
  customerContact: z.string().min(5),
  channel: z.enum(["SMS", "WHATSAPP", "EMAIL"]).default("SMS"),
});

const BulkDispatchSchema = z.object({
  workspaceId: z.string().min(1),
  campaignId: z.string().optional(),
  contacts: z.array(BulkContactSchema).min(1).max(500),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validated = BulkDispatchSchema.parse(body);

    const workspace = await store.getWorkspaceById(validated.workspaceId);
    if (!workspace) {
      return NextResponse.json(
        { error: "Workspace not found" },
        { status: 404 }
      );
    }

    const origin = req.nextUrl.origin;
    const queuedRequests = [];

    for (const contact of validated.contacts) {
      const slugName = contact.customerName
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "")
        .slice(0, 6);
      const shortCode = `${slugName || "vip"}${Math.floor(1000 + Math.random() * 9000)}`;

      const created = await store.createReviewRequest({
        workspace_id: workspace.id,
        campaign_id: validated.campaignId,
        customer_name: contact.customerName,
        customer_contact: contact.customerContact,
        channel: contact.channel,
        short_code: shortCode,
        status: "SENT",
        sent_at: new Date().toISOString(),
      });

      queuedRequests.push({
        id: created.id,
        customerName: contact.customerName,
        shortCode,
        url: `${origin}/r/${shortCode}`,
      });
    }

    return NextResponse.json({
      success: true,
      totalQueued: queuedRequests.length,
      dispatches: queuedRequests,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Bulk schema validation failed", details: error.issues },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Failed to process bulk contacts" },
      { status: 500 }
    );
  }
}
