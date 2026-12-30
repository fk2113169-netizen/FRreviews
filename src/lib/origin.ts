import "server-only";
import { headers } from "next/headers";

/**
 * This site's address, for links inside QR codes and staff links. On Vercel it
 * comes from the deployment, never from the request, so a forged Host header
 * can't put another website's address in a link.
 */
export async function siteOrigin(): Promise<string> {
  const { VERCEL_ENV, VERCEL_PROJECT_PRODUCTION_URL, VERCEL_BRANCH_URL, VERCEL_URL } = process.env;
  if (VERCEL_ENV) {
    const host = VERCEL_ENV === "production" ? VERCEL_PROJECT_PRODUCTION_URL : (VERCEL_BRANCH_URL ?? VERCEL_URL);
    return `https://${host ?? "frreviews.vercel.app"}`;
  }
  const host = (await headers()).get("host") ?? "";
  return /^(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+)(:\d+)?$/.test(host)
    ? `http://${host}`
    : "https://frreviews.vercel.app";
}

/** Sends the browser to a page of this site, without naming a host. */
export function goTo(path: `/${string}`): Response {
  return new Response(null, {
    status: 303,
    headers: { Location: path, "Cache-Control": "private, no-store" },
  });
}
