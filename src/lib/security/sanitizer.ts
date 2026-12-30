/**
 * Security Sanitizer Utility
 * Strips HTML, script tags, javascript schemes, and control characters to prevent XSS.
 */

export function sanitizeText(input: unknown): string {
  if (typeof input !== "string") {
    return "";
  }

  // 1. Strip complete HTML tags only, so "<3" and "waited < 5 min" survive.
  //    Pages show this as text, never as HTML.
  let cleaned = input.replace(/<\/?[a-z!][^>]*>/gi, "");

  // 2. Strip potential JavaScript pseudo-protocols
  cleaned = cleaned.replace(/javascript:/gi, "");
  cleaned = cleaned.replace(/data:text\/html/gi, "");
  cleaned = cleaned.replace(/vbscript:/gi, "");

  // 3. Strip NULL bytes and dangerous control characters
  cleaned = cleaned.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "");

  // 4. Normalize whitespace
  return cleaned.trim();
}

/**
 * Recursively sanitize all string properties on an object
 */
export function sanitizeObject<T>(data: T): T {
  if (data === null || data === undefined) {
    return data;
  }

  if (typeof data === "string") {
    return sanitizeText(data) as unknown as T;
  }

  if (Array.isArray(data)) {
    return data.map((item) => sanitizeObject(item)) as unknown as T;
  }

  if (typeof data === "object") {
    const result: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(data)) {
      result[key] = sanitizeObject(value);
    }
    return result as T;
  }

  return data;
}
