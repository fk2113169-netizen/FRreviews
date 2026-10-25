/**
 * Open Redirect Prevention Validator
 * Enforces strict allowlisting for dynamic NFC redirects and destination parameters.
 */

const ALLOWED_HOSTS = new Set([
  "search.google.com",
  "maps.google.com",
  "google.com",
  "www.google.com",
  "g.page",
  "goo.gl",
  "wa.me",
  "api.whatsapp.com",
  "web.whatsapp.com",
]);

const DEFAULT_FALLBACK_REDIRECT = "https://search.google.com/local/writereview?placeid=ChIJN1t_tDeuEmsRUsoyG83frY4";

/**
 * Validates a target URL against verified Google and WhatsApp endpoints or safe internal relative paths.
 * Rejects arbitrary external sites, protocol-relative '//', and data/javascript schemes.
 */
export function isAllowedRedirectUrl(targetUrl: unknown): boolean {
  if (typeof targetUrl !== "string") {
    return false;
  }

  const trimmed = targetUrl.trim();
  if (!trimmed) {
    return false;
  }

  // Reject protocol-relative URLs (e.g., //evil.com) and backslash tricks
  if (trimmed.startsWith("//") || trimmed.startsWith("/\\") || trimmed.startsWith("\\\\")) {
    return false;
  }

  // Allow safe relative paths (e.g. /dashboard, /r/demo)
  if (trimmed.startsWith("/") && !trimmed.startsWith("/api") && !trimmed.includes("://")) {
    return true;
  }

  try {
    const parsed = new URL(trimmed);

    // Only allow secure HTTPS protocol (or HTTP in local development)
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return false;
    }

    const hostname = parsed.hostname.toLowerCase();

    // Check against exact host or legitimate subdomain of allowed domains
    for (const allowed of ALLOWED_HOSTS) {
      if (hostname === allowed || hostname.endsWith(`.${allowed}`)) {
        return true;
      }
    }

    return false;
  } catch {
    return false;
  }
}

/**
 * Resolves a safe redirect destination. If invalid, falls back to verified safe Google review destination.
 */
export function getSafeRedirectUrl(targetUrl: unknown, fallback = DEFAULT_FALLBACK_REDIRECT): string {
  if (isAllowedRedirectUrl(targetUrl)) {
    return String(targetUrl).trim();
  }
  return fallback;
}
