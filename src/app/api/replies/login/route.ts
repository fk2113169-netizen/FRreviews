import { NextResponse } from "next/server";
import { getClientIp } from "@/lib/security/rate-limiter";
import { withinLimit } from "@/lib/security/shared-limit";
import {
  SESSION_COOKIE,
  SESSION_SECONDS,
  createSession,
  isCorrectPassword,
} from "@/lib/replies-auth";

export async function POST(req: Request) {
  const allowed =
    (await withinLimit(`replies:${getClientIp(req)}`, 10, 15)) && (await withinLimit("replies:all", 100, 60));
  if (!allowed) return NextResponse.json({ error: "Too many tries. Wait a while." }, { status: 429 });

  const body = await req.json().catch(() => null);
  if (typeof body?.password !== "string" || !isCorrectPassword(body.password)) {
    return NextResponse.json({ error: "That password isn’t right." }, { status: 401 });
  }

  const res = NextResponse.json({ success: true });
  res.cookies.set(SESSION_COOKIE, createSession(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ success: true });
  res.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 0,
  });
  return res;
}
