import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/store";

export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const workspaceId = searchParams.get("workspaceId") || "ws-apex-dental";
    const ratingParam = searchParams.get("rating");
    const statusParam = searchParams.get("status");

    const filter: { rating?: number; status?: string } = {};
    if (ratingParam) filter.rating = parseInt(ratingParam, 10);
    if (statusParam) filter.status = statusParam;

    const reviews = await store.getReviews(workspaceId, filter);

    return NextResponse.json({
      success: true,
      reviews,
      count: reviews.length,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to list reviews" },
      { status: 500 }
    );
  }
}
