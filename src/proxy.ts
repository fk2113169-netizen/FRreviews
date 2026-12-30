import { NextResponse, type NextRequest } from "next/server";
import { checkRateLimit, getClientIp } from "./lib/security/rate-limiter";

const isDev = process.env.NODE_ENV === "development";

function refuse(error: string, status: number) {
  return NextResponse.json({ error }, { status, headers: { "Cache-Control": "private, no-store" } });
}

/** Blocks other websites from acting through a visitor's browser. */
function isFromAnotherSite(request: NextRequest): boolean {
  if (request.headers.get("sec-fetch-site") === "cross-site") return true;
  const origin = request.headers.get("origin");
  if (!origin) return false;
  return !URL.canParse(origin) || new URL(origin).host !== request.headers.get("host");
}

function guardApi(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (!["GET", "HEAD", "OPTIONS"].includes(request.method)) {
    if (isFromAnotherSite(request)) return refuse("Not allowed from another site", 403);
    const type = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
    if (request.method === "POST" && type !== "application/json") return refuse("Send JSON", 415);
  }

  // A quick first limit per server. Sensitive actions also use the shared
  // limits in lib/security/shared-limit.ts.
  const isSensitive =
    pathname.startsWith("/api/feedback/submit") ||
    pathname.startsWith("/api/replies") ||
    pathname.startsWith("/api/v1/request");
  // Stamp cards check for updates, and a cafe's customers often share one connection.
  const limit = isSensitive ? 15 : pathname === "/api/card" ? 1200 : 120;
  if (!checkRateLimit(`${getClientIp(request)}:${pathname}`, limit).success) {
    const response = refuse("Too many requests. Please slow down.", 429);
    response.headers.set("Retry-After", "60");
    return response;
  }
  return NextResponse.next();
}

/** Only scripts and styles carrying this request's nonce can run. */
function protectPage(request: NextRequest) {
  const nonce = btoa(crypto.randomUUID());
  const policy = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""}`,
    `style-src 'self' ${isDev ? "'unsafe-inline'" : `'nonce-${nonce}'`}`,
    "img-src 'self' data: blob:",
    "font-src 'self'",
    `connect-src 'self'${isDev ? " ws:" : ""}`,
    "media-src 'self' blob:",
    "object-src 'none'",
    "frame-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(process.env.VERCEL ? ["upgrade-insecure-requests"] : []),
  ].join("; ");

  const headers = new Headers(request.headers);
  headers.set("Content-Security-Policy", policy);
  const response = NextResponse.next({ request: { headers } });
  response.headers.set("Content-Security-Policy", policy);
  return response;
}

export function proxy(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith("/api/")) return guardApi(request);
  // Pages are only ever read. Every change goes through /api.
  if (request.method !== "GET" && request.method !== "HEAD") return refuse("Method not allowed", 405);
  return protectPage(request);
}

export const config = {
  // Everything except files that never contain a page.
  matcher: ["/((?!_next/static|_next/image|brand/|favicon.ico|icon.svg|apple-icon.png|opengraph-image.png|.well-known/).*)"],
};
