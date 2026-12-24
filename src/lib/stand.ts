import { store } from "@/lib/store";
import { isAllowedRedirectUrl } from "@/lib/security/redirect-validator";
import type { ReviewRequest, Workspace } from "@/types";

export interface Stand {
  businessName: string;
  googleReviewUrl: string;
  /** Both missing for the public demo, which belongs to no business. */
  workspace?: Workspace;
  request?: ReviewRequest;
}

const DEMO: Stand = {
  businessName: "Demo Shop",
  googleReviewUrl: "https://www.google.com/maps",
};

function reviewUrl(workspace: Workspace): string | undefined {
  if (isAllowedRedirectUrl(workspace.google_review_url)) return workspace.google_review_url.trim();
  if (workspace.google_place_id) {
    return `https://search.google.com/local/writereview?placeid=${encodeURIComponent(workspace.google_place_id)}`;
  }
  return undefined;
}

/**
 * Finds the business behind a stand code. Returns undefined when the code is
 * unknown or not fully set up; never substitute another business for it.
 */
export async function findStand(code: string): Promise<Stand | undefined> {
  if (code === "demo") return DEMO;
  const request = await store.getReviewRequestByCode(code);
  const workspace = request && (await store.getWorkspaceById(request.workspace_id));
  const googleReviewUrl = workspace && reviewUrl(workspace);
  if (!googleReviewUrl) return undefined;
  return { businessName: workspace.name, googleReviewUrl, workspace, request };
}
