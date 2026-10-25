import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/store";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ workspace_id: string }> }
) {
  try {
    const { workspace_id } = await context.params;
    const workspace = await store.getWorkspaceById(workspace_id);

    if (!workspace) {
      return NextResponse.json(
        { error: `Workspace not found: ${workspace_id}` },
        { status: 404 }
      );
    }

    const payload = await req.json().catch(() => ({}));
    const clientIp =
      req.headers.get("x-forwarded-for")?.split(",")[0] ||
      req.headers.get("x-real-ip") ||
      "127.0.0.1";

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
    const log = await store.addWebhookLog({
      workspace_id: workspace.id,
      source,
      event_type: eventType,
      payload: payload as Record<string, unknown>,
      status: "SUCCESS",
      ip_address: clientIp,
    });

    // Auto-dispatch review request
    const slugName = customerName
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "")
      .slice(0, 6);
    const shortCode = `${slugName || "order"}${Math.floor(1000 + Math.random() * 9000)}`;

    const origin = req.nextUrl.origin;
    const smartShieldUrl = `${origin}/r/${shortCode}`;

    const reviewRequest = await store.createReviewRequest({
      workspace_id: workspace.id,
      customer_name: customerName,
      customer_contact: customerContact,
      channel: customerContact.includes("@") ? "EMAIL" : "SMS",
      short_code: shortCode,
      status: "SENT",
      metadata: {
        ingestedViaWebhook: true,
        webhookLogId: log.id,
        source,
      },
      sent_at: new Date().toISOString(),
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
      webhookLogId: log.id,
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
