import { NextRequest, NextResponse } from "next/server";
import { createReviewRequest, getWorkspace, logWebhook } from "@/lib/store";
import { hasApiKey } from "@/lib/security/api-key";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ workspace_id: string }> }
) {
  try {
    if (!hasApiKey(req)) {
      return NextResponse.json({ error: "Not authorised" }, { status: 401 });
    }

    const { workspace_id } = await context.params;
    const workspace = await getWorkspace(workspace_id);

    if (!workspace) {
      return NextResponse.json(
        { error: `Workspace not found: ${workspace_id}` },
        { status: 404 }
      );
    }

    const payload = await req.json().catch(() => ({}));
    // Detect Source and Parse Contact details
    let source = "Universal POS / API";
    let customerName = "Valued Customer";
    let customerContact = "+1 (555) 019-2831";
    let eventType = "sale.completed";

    // 1. Stripe Checkout / Charge
    if (payload.type?.startsWith("checkout.") || payload.type?.startsWith("payment_intent.")) {
      source = "Stripe Webhook";
      eventType = payload.type;
      const obj = payload.data?.object || {};
      customerName =
        obj.customer_details?.name ||
        obj.billing_details?.name ||
        obj.metadata?.customer_name ||
        customerName;
      customerContact =
        obj.customer_details?.phone ||
        obj.customer_details?.email ||
        obj.receipt_email ||
        customerContact;
    }
    // 2. Shopify Order
    else if (payload.customer || payload.order_number) {
      source = "Shopify Webhook";
      eventType = payload.id ? "orders/paid" : "customer.order";
      if (payload.customer) {
        const first = payload.customer.first_name || "";
        const last = payload.customer.last_name || "";
        customerName = `${first} ${last}`.trim() || customerName;
        customerContact =
          payload.customer.phone || payload.customer.email || payload.email || customerContact;
      }
    }
    // 3. Square POS
    else if (payload.event_type?.startsWith("payment.") || payload.payment) {
      source = "Square POS";
      eventType = payload.event_type || "payment.updated";
      customerName = payload.customer_name || payload.buyer_name || customerName;
      customerContact =
        payload.customer_phone || payload.customer_email || customerContact;
    }
    // 4. Custom cURL / Direct API
    else {
      customerName =
        payload.customer_name || payload.name || payload.customerName || customerName;
      customerContact =
        payload.customer_phone ||
        payload.customer_email ||
        payload.phone ||
        payload.email ||
        customerContact;
      eventType = payload.event || payload.action || "custom.webhook.ingest";
    }

    // Log the webhook
    const logId = await logWebhook({ workspaceId: workspace.id, source, eventType, payload });

    // Auto-dispatch review request
    const slugName = customerName
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "")
      .slice(0, 6);
    const shortCode = `${slugName || "order"}${Math.floor(1000 + Math.random() * 9000)}`;

    const origin = req.nextUrl.origin;
    const smartShieldUrl = `${origin}/r/${shortCode}`;

    const reviewRequest = await createReviewRequest({
      workspaceId: workspace.id,
      customerName,
      customerContact,
      channel: customerContact.includes("@") ? "EMAIL" : "SMS",
      shortCode,
      metadata: { ingestedViaWebhook: true, webhookLogId: logId, source },
    });

    return NextResponse.json({
      success: true,
      message: "Webhook processed and automated review invitation queued",
      source,
      eventType,
      contact: {
        name: customerName,
        contact: customerContact,
      },
      dispatchedRequest: {
        id: reviewRequest.id,
        shortCode,
        smartShieldUrl,
      },
      webhookLogId: logId,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: "Failed to ingest webhook",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
