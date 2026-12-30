import { NextResponse, type NextRequest } from "next/server";
import { moveCard } from "@/lib/loyalty";

export async function GET(req: NextRequest, context: { params: Promise<{ code: string }> }) {
  const { code } = await context.params;
  const stand = await moveCard(code);
  return NextResponse.redirect(new URL(stand ? `/card/${stand}` : "/scan/expired", req.url));
}
