import { NextResponse } from "next/server";
import { z } from "zod";
import { findShopByKey, setMessageDone } from "@/lib/owner";

const schema = z.object({ key: z.string(), id: z.string(), done: z.boolean() });

export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });

  try {
    const shop = await findShopByKey(parsed.data.key);
    if (!shop || !(await setMessageDone(shop.id, parsed.data.id, parsed.data.done))) {
      return NextResponse.json({ error: "Message not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Message not updated:", error);
    return NextResponse.json({ error: "Not saved" }, { status: 500 });
  }
}
