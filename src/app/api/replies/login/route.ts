import { NextResponse } from "next/server";
import {
  SESSION_COOKIE,
  SESSION_SECONDS,
  createSession,
  isCorrectPassword,
} from "@/lib/replies-auth";

export async function POST(req: Request) {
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
  res.cookies.delete(SESSION_COOKIE);
  return res;
}
