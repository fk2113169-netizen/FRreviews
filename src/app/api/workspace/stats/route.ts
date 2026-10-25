import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/store";

export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const workspaceId = searchParams.get("workspaceId") || "ws-apex-dental";

    const stats = await store.getStats(workspaceId);
    const workspace = await store.getWorkspaceById(workspaceId);
    const workspaces = await store.getWorkspaces();

    return NextResponse.json({
      success: true,
      workspace,
      workspaces,
      stats,
      isFallback: store.isUsingFallback(),
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: "Failed to fetch workspace statistics",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
