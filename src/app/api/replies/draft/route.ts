import { NextResponse } from "next/server";
import { isSignedIn } from "@/lib/replies-auth";
import { DraftError, draftReply, draftSchema } from "@/lib/reply-drafter";

// The AI call may take up to 30 seconds.
export const maxDuration = 40;

export async function POST(req: Request) {
  if (!(await isSignedIn())) {
    return NextResponse.json({ error: "Sign in again to continue." }, { status: 401 });
  }

  const parsed = draftSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  try {
    return NextResponse.json({ reply: await draftReply(parsed.data) });
  } catch (error) {
    if (error instanceof DraftError) {
      return NextResponse.json({ error: error.message }, { status: 502 });
    }
    console.error("Reply draft failed:", error);
    return NextResponse.json({ error: "Something went wrong. Try again." }, { status: 500 });
  }
}
