import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/store";

export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const workspaceId = searchParams.get("workspaceId") || "ws-apex-dental";

    const feedback = await store.getPrivateFeedback(workspaceId);

    return NextResponse.json({
      success: true,
      feedback,
      count: feedback.length,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to list private feedback" },
      { status: 500 }
    );
  }
}
