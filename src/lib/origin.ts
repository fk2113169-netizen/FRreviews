import "server-only";
import { headers } from "next/headers";

/** The address people are using to reach the site, for links inside QR codes. */
export async function siteOrigin(): Promise<string> {
  const host = (await headers()).get("host") ?? "frreviews.vercel.app";
  const local = /^(localhost|127\.|192\.168\.|10\.)/.test(host);
  return `${local ? "http" : "https"}://${host}`;
}
