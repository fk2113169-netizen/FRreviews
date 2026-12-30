import "server-only";
import { sql } from "@/lib/db";
import { findByCode } from "@/lib/store";
import { isAllowedRedirectUrl } from "@/lib/security/redirect-validator";
import type { ReviewRequest, StandCode, Workspace } from "@/types";

export interface Stand {
  businessName: string;
  googleReviewUrl: string;
  /** All missing for the public demo, which belongs to no business. */
  workspace?: Workspace;
  stand?: StandCode;
  request?: ReviewRequest;
}

const DEMO: Stand = {
  businessName: "Demo Shop",
  googleReviewUrl: "https://www.google.com/maps",
};

function reviewUrl(workspace: Workspace): string | undefined {
  const url = workspace.google_review_url?.trim();
  if (url && isAllowedRedirectUrl(url)) return url;
  if (workspace.google_place_id) {
    return `https://search.google.com/local/writereview?placeid=${encodeURIComponent(workspace.google_place_id)}`;
  }
  return undefined;
}

/**
 * Finds the business behind a code. Returns undefined when the code is unknown
 * or not fully set up, and throws when the database can't answer. Never
 * substitute another business for a missing one.
 */
export async function findStand(code: string): Promise<Stand | undefined> {
  if (code.toLowerCase() === "demo") return DEMO;
  if (!sql) {
    console.error("DATABASE_URL is not set, so stand codes can't be looked up.");
    return undefined;
  }
  const found = await findByCode(code);
  const googleReviewUrl = found && reviewUrl(found.workspace);
  if (!googleReviewUrl) return undefined;
  return { businessName: found.workspace.name, googleReviewUrl, ...found };
}
