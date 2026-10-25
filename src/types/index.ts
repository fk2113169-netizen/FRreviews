export type ChannelType = "SMS" | "WHATSAPP" | "EMAIL";
export type RequestStatus =
  | "QUEUED"
  | "SENT"
  | "DELIVERED"
  | "CLICKED"
  | "REDIRECTED_PUBLIC"
  | "INTERCEPTED_PRIVATE"
  | "EXPIRED";

export type ReviewSource = "GOOGLE_SYNC" | "SMART_SHIELD" | "SIMULATED";
export type ReviewStatus = "PUBLISHED" | "REQUIRES_REPLY" | "REPLIED";
export type FeedbackSentiment = "DISAPPOINTED" | "CRITICAL" | "NEGATIVE";
export type ResolutionStatus = "OPEN" | "IN_PROGRESS" | "RESOLVED" | "DISMISSED";
export type ReplyTone = "executive" | "warm" | "deescalation";

export interface WorkspaceSettings {
  auto_reply_enabled: boolean;
  reply_tone: ReplyTone;
  threshold_stars_public: number;
  sms_sender_name: string;
  whatsapp_enabled: boolean;
  sandbox_mode: boolean;
  custom_prompt_instructions?: string;
}

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  google_place_id: string;
  google_review_url: string;
  fallback_phone: string;
  owner_email: string;
  settings: WorkspaceSettings;
  created_at: string;
  updated_at: string;
}

export interface Campaign {
  id: string;
  workspace_id: string;
  name: string;
  type: ChannelType;
  status: "ACTIVE" | "PAUSED" | "COMPLETED";
  message_template: string;
  sent_count: number;
  clicked_count: number;
  converted_count: number;
  created_at: string;
  updated_at: string;
}

export interface ReviewRequest {
  id: string;
  workspace_id: string;
  campaign_id?: string;
  customer_name: string;
  customer_contact: string;
  channel: ChannelType;
  short_code: string;
  status: RequestStatus;
  rating_selected?: number;
  metadata?: Record<string, unknown>;
  sent_at: string;
  clicked_at?: string;
  completed_at?: string;
  created_at: string;
}

export interface Review {
  id: string;
  workspace_id: string;
  request_id?: string;
  author_name: string;
  author_photo_url?: string;
  rating: number; // 1 to 5
  text: string;
  source: ReviewSource;
  status: ReviewStatus;
  ai_reply_draft?: string;
  reply_text?: string;
  reply_tone?: ReplyTone;
  replied_at?: string;
  created_at: string;
}

export interface PrivateFeedback {
  id: string;
  workspace_id: string;
  request_id?: string;
  customer_name: string;
  customer_contact: string;
  rating: number; // 1 to 3
  sentiment: FeedbackSentiment;
  category: string;
  message: string;
  resolution_status: ResolutionStatus;
  internal_notes?: string;
  resolved_at?: string;
  created_at: string;
}

export interface WebhookLog {
  id: string;
  workspace_id: string;
  source: string;
  event_type: string;
  payload: Record<string, unknown>;
  status: "SUCCESS" | "FAILED" | "RETRYING";
  ip_address?: string;
  created_at: string;
}

export interface DailyMetric {
  date: string;
  sent: number;
  clicked: number;
  fiveStarRedirects: number;
  shieldedIntercepts: number;
}

export interface DashboardStats {
  publicRatingVelocity: {
    current: number;
    delta: string;
    totalPublicCount: number;
  };
  conversionFunnel: {
    sent: number;
    clicked: number;
    published: number;
    ratePercentage: number;
  };
  shieldedNegativeIntercepts: {
    totalIntercepted: number;
    resolvedCount: number;
    interceptRatePercentage: number;
  };
  aiReplyCoverage: {
    coveragePercentage: number;
    avgResponseTime: string;
    pendingRepliesCount: number;
  };
  dailyMetrics: DailyMetric[];
}
