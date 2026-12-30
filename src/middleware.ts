import { NextResponse, type NextRequest } from "next/server";
import { checkRateLimit, getClientIp } from "./lib/security/rate-limiter";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Only apply rate limiting to API routes
  if (pathname.startsWith("/api/")) {
    const ip = getClientIp(request);

    // Stricter rate limits for sensitive submission routes
    const isSensitive =
      pathname.startsWith("/api/feedback/submit") ||
      pathname.startsWith("/api/order") ||
      pathname.startsWith("/api/replies") ||
      pathname.startsWith("/api/v1/request");

    // Stamp cards check for updates, and a cafe's customers often share one connection.
    const limit = isSensitive ? 15 : pathname === "/api/card" ? 1200 : 120;
    const windowMs = 60 * 1000; // 1 minute

    const rateResult = checkRateLimit(`${ip}:${pathname}`, limit, windowMs);

    if (!rateResult.success) {
      return NextResponse.json(
        {
          error: "Rate limit exceeded. Too many requests, please slow down.",
          reset: rateResult.reset,
        },
        {
          status: 429,
          headers: {
            "Retry-After": "60",
            "X-RateLimit-Limit": String(rateResult.limit),
            "X-RateLimit-Remaining": "0",
            "X-RateLimit-Reset": String(rateResult.reset),
          },
        }
      );
    }

    const response = NextResponse.next();
    response.headers.set("X-RateLimit-Limit", String(rateResult.limit));
    response.headers.set("X-RateLimit-Remaining", String(rateResult.remaining));
    response.headers.set("X-RateLimit-Reset", String(rateResult.reset));
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/api/:path*"],
};
