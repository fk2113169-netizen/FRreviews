import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/store";

export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const workspaceId = searchParams.get("workspaceId") || "ws-apex-dental";

    const logs = await store.getWebhookLogs(workspaceId);

    return NextResponse.json({
      success: true,
      logs,
      count: logs.length,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to list webhook logs" },
      { status: 500 }
    );
  }
}
