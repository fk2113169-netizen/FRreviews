export type ChannelType = "SMS" | "WHATSAPP" | "EMAIL";
export type ReplyTone = "executive" | "warm" | "deescalation";

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  google_place_id: string | null;
  google_review_url: string | null;
  owner_phone: string | null;
}

/** A permanent code on one physical stand or card. */
export interface StandCode {
  id: string;
  workspace_id: string;
  code: string;
  label: string;
  kind: "review" | "loyalty";
}

/** A personal link sent to one customer. */
export interface ReviewRequest {
  id: string;
  workspace_id: string;
  customer_name: string;
  customer_contact: string;
  short_code: string;
}
