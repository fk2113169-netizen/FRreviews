import { isSupabaseConfigured, supabase } from "./supabase";
import { fallbackStore } from "./db/fallback-store";
import {
  Workspace,
  Campaign,
  ReviewRequest,
  Review,
  PrivateFeedback,
  WebhookLog,
  DashboardStats,
} from "@/types";

export const store = {
  isUsingFallback(): boolean {
    return !isSupabaseConfigured;
  },

  async getWorkspaces(): Promise<Workspace[]> {
    if (!isSupabaseConfigured || !supabase) {
      return fallbackStore.getWorkspaces();
    }
    const { data, error } = await supabase.from("workspaces").select("*");
    if (error || !data || data.length === 0) {
      return fallbackStore.getWorkspaces();
    }
    return data as Workspace[];
  },

  async getWorkspaceById(id: string): Promise<Workspace> {
    if (!isSupabaseConfigured || !supabase) {
      const ws = await fallbackStore.getWorkspaceById(id);
      return ws || (await fallbackStore.getWorkspaces())[0];
    }
    const { data, error } = await supabase
      .from("workspaces")
      .select("*")
      .or(`id.eq.${id},slug.eq.${id}`)
      .single();

    if (error || !data) {
      const fallback = await fallbackStore.getWorkspaceById(id);
      return fallback || (await fallbackStore.getWorkspaces())[0];
    }
    return data as Workspace;
  },

  async updateWorkspace(
    id: string,
    updates: Partial<Workspace>
  ): Promise<Workspace> {
    if (!isSupabaseConfigured || !supabase) {
      return fallbackStore.updateWorkspace(id, updates);
    }
    const { data, error } = await supabase
      .from("workspaces")
      .update(updates)
      .eq("id", id)
      .select()
      .single();
    if (error || !data) {
      return fallbackStore.updateWorkspace(id, updates);
    }
    return data as Workspace;
  },

  async getStats(workspaceId: string): Promise<DashboardStats> {
    return fallbackStore.getStats(workspaceId);
  },

  async getReviews(
    workspaceId: string,
    filter?: { rating?: number; status?: string }
  ): Promise<Review[]> {
    if (!isSupabaseConfigured || !supabase) {
      return fallbackStore.getReviews(workspaceId, filter);
    }
    let query = supabase
      .from("reviews")
      .select("*")
      .eq("workspace_id", workspaceId)
      .order("created_at", { ascending: false });

    if (filter?.rating) query = query.eq("rating", filter.rating);
    if (filter?.status) query = query.eq("status", filter.status);

    const { data, error } = await query;
    if (error || !data) {
      return fallbackStore.getReviews(workspaceId, filter);
    }
    return data as Review[];
  },

  async getReviewById(id: string): Promise<Review | undefined> {
    if (!isSupabaseConfigured || !supabase) {
      return fallbackStore.getReviewById(id);
    }
    const { data, error } = await supabase
      .from("reviews")
      .select("*")
      .eq("id", id)
      .single();
    if (error || !data) {
      return fallbackStore.getReviewById(id);
    }
    return data as Review;
  },

  async addReview(
    review: Omit<Review, "id" | "created_at">
  ): Promise<Review> {
    if (!isSupabaseConfigured || !supabase) {
      return fallbackStore.addReview(review);
    }
    const { data, error } = await supabase
      .from("reviews")
      .insert([review])
      .select()
      .single();
    if (error || !data) {
      return fallbackStore.addReview(review);
    }
    return data as Review;
  },

  async updateReview(id: string, updates: Partial<Review>): Promise<Review> {
    if (!isSupabaseConfigured || !supabase) {
      return fallbackStore.updateReview(id, updates);
    }
    const { data, error } = await supabase
      .from("reviews")
      .update(updates)
      .eq("id", id)
      .select()
      .single();
    if (error || !data) {
      return fallbackStore.updateReview(id, updates);
    }
    return data as Review;
  },

  async getPrivateFeedback(workspaceId: string): Promise<PrivateFeedback[]> {
    if (!isSupabaseConfigured || !supabase) {
      return fallbackStore.getPrivateFeedback(workspaceId);
    }
    const { data, error } = await supabase
      .from("private_feedback")
      .select("*")
      .eq("workspace_id", workspaceId)
      .order("created_at", { ascending: false });
    if (error || !data) {
      return fallbackStore.getPrivateFeedback(workspaceId);
    }
    return data as PrivateFeedback[];
  },

  async addPrivateFeedback(
    feedback: Omit<PrivateFeedback, "id" | "created_at">
  ): Promise<PrivateFeedback> {
    if (!isSupabaseConfigured || !supabase) {
      return fallbackStore.addPrivateFeedback(feedback);
    }
    const { data, error } = await supabase
      .from("private_feedback")
      .insert([feedback])
      .select()
      .single();
    if (error || !data) {
      return fallbackStore.addPrivateFeedback(feedback);
    }
    return data as PrivateFeedback;
  },

  async updatePrivateFeedback(
    id: string,
    updates: Partial<PrivateFeedback>
  ): Promise<PrivateFeedback> {
    if (!isSupabaseConfigured || !supabase) {
      return fallbackStore.updatePrivateFeedback(id, updates);
    }
    const { data, error } = await supabase
      .from("private_feedback")
      .update(updates)
      .eq("id", id)
      .select()
      .single();
    if (error || !data) {
      return fallbackStore.updatePrivateFeedback(id, updates);
    }
    return data as PrivateFeedback;
  },

  async getCampaigns(workspaceId: string): Promise<Campaign[]> {
    if (!isSupabaseConfigured || !supabase) {
      return fallbackStore.getCampaigns(workspaceId);
    }
    const { data, error } = await supabase
      .from("campaigns")
      .select("*")
      .eq("workspace_id", workspaceId);
    if (error || !data) {
      return fallbackStore.getCampaigns(workspaceId);
    }
    return data as Campaign[];
  },

  async createCampaign(
    campaign: Omit<
      Campaign,
      "id" | "created_at" | "updated_at" | "sent_count" | "clicked_count" | "converted_count"
    >
  ): Promise<Campaign> {
    if (!isSupabaseConfigured || !supabase) {
      return fallbackStore.createCampaign(campaign);
    }
    const { data, error } = await supabase
      .from("campaigns")
      .insert([campaign])
      .select()
      .single();
    if (error || !data) {
      return fallbackStore.createCampaign(campaign);
    }
    return data as Campaign;
  },

  async updateCampaign(
    id: string,
    updates: Partial<Campaign>
  ): Promise<Campaign> {
    if (!isSupabaseConfigured || !supabase) {
      return fallbackStore.updateCampaign(id, updates);
    }
    const { data, error } = await supabase
      .from("campaigns")
      .update(updates)
      .eq("id", id)
      .select()
      .single();
    if (error || !data) {
      return fallbackStore.updateCampaign(id, updates);
    }
    return data as Campaign;
  },

  async getReviewRequests(workspaceId: string): Promise<ReviewRequest[]> {
    if (!isSupabaseConfigured || !supabase) {
      return fallbackStore.getReviewRequests(workspaceId);
    }
    const { data, error } = await supabase
      .from("review_requests")
      .select("*")
      .eq("workspace_id", workspaceId)
      .order("created_at", { ascending: false });
    if (error || !data) {
      return fallbackStore.getReviewRequests(workspaceId);
    }
    return data as ReviewRequest[];
  },

  async getReviewRequestByCode(
    code: string
  ): Promise<ReviewRequest | undefined> {
    if (!isSupabaseConfigured || !supabase) {
      return fallbackStore.getReviewRequestByCode(code);
    }
    const { data, error } = await supabase
      .from("review_requests")
      .select("*")
      .eq("short_code", code)
      .single();
    if (error || !data) {
      return fallbackStore.getReviewRequestByCode(code);
    }
    return data as ReviewRequest;
  },

  async createReviewRequest(
    req: Omit<ReviewRequest, "id" | "created_at">
  ): Promise<ReviewRequest> {
    if (!isSupabaseConfigured || !supabase) {
      return fallbackStore.createReviewRequest(req);
    }
    const { data, error } = await supabase
      .from("review_requests")
      .insert([req])
      .select()
      .single();
    if (error || !data) {
      return fallbackStore.createReviewRequest(req);
    }
    return data as ReviewRequest;
  },

  async updateReviewRequest(
    id: string,
    updates: Partial<ReviewRequest>
  ): Promise<ReviewRequest> {
    if (!isSupabaseConfigured || !supabase) {
      return fallbackStore.updateReviewRequest(id, updates);
    }
    const { data, error } = await supabase
      .from("review_requests")
      .update(updates)
      .eq("id", id)
      .select()
      .single();
    if (error || !data) {
      return fallbackStore.updateReviewRequest(id, updates);
    }
    return data as ReviewRequest;
  },

  async getWebhookLogs(workspaceId: string): Promise<WebhookLog[]> {
    if (!isSupabaseConfigured || !supabase) {
      return fallbackStore.getWebhookLogs(workspaceId);
    }
    const { data, error } = await supabase
      .from("webhook_logs")
      .select("*")
      .eq("workspace_id", workspaceId)
      .order("created_at", { ascending: false });
    if (error || !data) {
      return fallbackStore.getWebhookLogs(workspaceId);
    }
    return data as WebhookLog[];
  },

  async addWebhookLog(
    log: Omit<WebhookLog, "id" | "created_at">
  ): Promise<WebhookLog> {
    if (!isSupabaseConfigured || !supabase) {
      return fallbackStore.addWebhookLog(log);
    }
    const { data, error } = await supabase
      .from("webhook_logs")
      .insert([log])
      .select()
      .single();
    if (error || !data) {
      return fallbackStore.addWebhookLog(log);
    }
    return data as WebhookLog;
  },

  async resetDemoData(): Promise<void> {
    return fallbackStore.resetDemoData();
  },
};
