import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdmin, signInAdmin, signOutAdmin } from "@/lib/admin";
import { moveOrder } from "@/lib/order-store";
import { STATUSES } from "@/lib/orders";
import { getClientIp } from "@/lib/security/rate-limiter";
import { withinLimit } from "@/lib/security/shared-limit";

const schema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("signIn"), password: z.string().min(1).max(100) }),
  z.object({ action: z.literal("signOut") }),
  z.object({ action: z.literal("move"), id: z.uuid(), from: z.enum(STATUSES), to: z.enum(STATUSES) }),
]);

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return fail("That didn’t work. Please try again.", 400);
  const input = parsed.data;

  try {
    if (input.action === "signIn") {
      const allowed =
        (await withinLimit(`admin:${getClientIp(req)}`, 10, 15)) && (await withinLimit("admin:all", 100, 60));
      if (!allowed) return fail("Too many tries. Wait 15 minutes.", 429);
      if (!(await signInAdmin(input.password))) return fail("That password isn’t right.", 401);
    } else if (input.action === "signOut") {
      await signOutAdmin();
    } else {
      if (!(await isAdmin())) return fail("Sign in again to continue.", 401);
      if (!(await moveOrder(input.id, input.from, input.to))) {
        return fail("This order was already changed. The list has been refreshed.", 409);
      }
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Admin action failed:", error instanceof Error ? error.message : "unknown");
    return fail("Something went wrong. Please try again.", 500);
  }
}
