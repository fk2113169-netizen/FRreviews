import fs from "fs";
import path from "path";
import {
  Workspace,
  Campaign,
  ReviewRequest,
  Review,
  PrivateFeedback,
  WebhookLog,
  DashboardStats,
  DailyMetric,
} from "@/types";

export interface DatabaseState {
  workspaces: Workspace[];
  campaigns: Campaign[];
  reviewRequests: ReviewRequest[];
  reviews: Review[];
  privateFeedback: PrivateFeedback[];
  webhookLogs: WebhookLog[];
}

const DATA_DIR = path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "store.json");

// Initial Seed Data with Rich, Realistic Enterprise Telemetry
const SEED_DATA: DatabaseState = {
  workspaces: [
    {
      id: "ws-apex-dental",
      name: "Apex Dental Studio",
      slug: "apex-dental",
      google_place_id: "ChIJN1t_tDeuEmsRUsoyG83frY4",
      google_review_url:
        "https://search.google.com/local/writereview?placeid=ChIJN1t_tDeuEmsRUsoyG83frY4",
      fallback_phone: "+1 (415) 890-3412",
      owner_email: "dr.chen@apexdentalstudio.com",
      settings: {
        auto_reply_enabled: true,
        reply_tone: "executive",
        threshold_stars_public: 4,
        sms_sender_name: "Apex Dental",
        whatsapp_enabled: true,
        sandbox_mode: true,
        custom_prompt_instructions:
          "Always mention our commitment to painless dentistry and personalized patient care.",
      },
      created_at: "2026-08-15T10:00:00Z",
      updated_at: "2026-10-21T09:30:00Z",
    },
    {
      id: "ws-vanguard-motors",
      name: "Vanguard Prestige Auto",
      slug: "vanguard-motors",
      google_place_id: "ChIJrTLr-GyuEmsRBfy61i59si0",
      google_review_url:
        "https://search.google.com/local/writereview?placeid=ChIJrTLr-GyuEmsRBfy61i59si0",
      fallback_phone: "+1 (312) 555-0199",
      owner_email: "concierge@vanguardmotors.com",
      settings: {
        auto_reply_enabled: true,
        reply_tone: "warm",
        threshold_stars_public: 4,
        sms_sender_name: "Vanguard Auto",
        whatsapp_enabled: true,
        sandbox_mode: false,
      },
      created_at: "2026-09-01T12:00:00Z",
      updated_at: "2026-10-20T16:45:00Z",
    },
  ],
  campaigns: [
    {
      id: "cmp-post-visit-sms",
      workspace_id: "ws-apex-dental",
      name: "Post-Appointment SMS Follow-up",
      type: "SMS",
      status: "ACTIVE",
      message_template:
        "Hi {{customer_name}}, thank you for choosing {{business_name}} today! How was your visit? Share your feedback in 15 seconds: {{review_link}}",
      sent_count: 842,
      clicked_count: 694,
      converted_count: 588,
      created_at: "2026-09-10T08:00:00Z",
      updated_at: "2026-10-21T11:00:00Z",
    },
    {
      id: "cmp-vip-drip",
      workspace_id: "ws-apex-dental",
      name: "VIP Patient Whitening Drip",
      type: "WHATSAPP",
      status: "ACTIVE",
      message_template:
        "Hello {{customer_name}}, Dr. Chen and the team hope your smile is shining bright! We'd appreciate a quick 1-click review: {{review_link}}",
      sent_count: 320,
      clicked_count: 278,
      converted_count: 242,
      created_at: "2026-09-20T14:30:00Z",
      updated_at: "2026-10-21T07:15:00Z",
    },
    {
      id: "cmp-pos-auto",
      workspace_id: "ws-apex-dental",
      name: "Square POS Checkout Automated Webhook",
      type: "SMS",
      status: "ACTIVE",
      message_template:
        "Thanks for stopping by {{business_name}}, {{customer_name}}! Tell us how we did: {{review_link}}",
      sent_count: 258,
      clicked_count: 208,
      converted_count: 141,
      created_at: "2026-10-01T09:00:00Z",
      updated_at: "2026-10-21T10:45:00Z",
    },
  ],
  reviewRequests: [
    {
      id: "req-101",
      workspace_id: "ws-apex-dental",
      campaign_id: "cmp-post-visit-sms",
      customer_name: "Elena Rostova",
      customer_contact: "+1 (415) 332-9011",
      channel: "SMS",
      short_code: "elena9011",
      status: "REDIRECTED_PUBLIC",
      rating_selected: 5,
      sent_at: "2026-10-21T10:15:00Z",
      clicked_at: "2026-10-21T10:18:22Z",
      completed_at: "2026-10-21T10:18:45Z",
      created_at: "2026-10-21T10:15:00Z",
    },
    {
      id: "req-102",
      workspace_id: "ws-apex-dental",
      campaign_id: "cmp-post-visit-sms",
      customer_name: "Marcus Vance",
      customer_contact: "+1 (415) 551-8840",
      channel: "SMS",
      short_code: "marcus8840",
      status: "INTERCEPTED_PRIVATE",
      rating_selected: 2,
      sent_at: "2026-10-21T09:00:00Z",
      clicked_at: "2026-10-21T09:12:10Z",
      completed_at: "2026-10-21T09:14:02Z",
      created_at: "2026-10-21T09:00:00Z",
    },
    {
      id: "req-103",
      workspace_id: "ws-apex-dental",
      campaign_id: "cmp-vip-drip",
      customer_name: "Sophia Martinez",
      customer_contact: "+1 (415) 882-1204",
      channel: "WHATSAPP",
      short_code: "sophia1204",
      status: "REDIRECTED_PUBLIC",
      rating_selected: 5,
      sent_at: "2026-10-20T18:20:00Z",
      clicked_at: "2026-10-20T18:24:50Z",
      completed_at: "2026-10-20T18:25:30Z",
      created_at: "2026-10-20T18:20:00Z",
    },
    {
      id: "req-104",
      workspace_id: "ws-apex-dental",
      campaign_id: "cmp-pos-auto",
      customer_name: "David K. Reynolds",
      customer_contact: "dreynolds@alumni.stanford.edu",
      channel: "EMAIL",
      short_code: "davidkr",
      status: "SENT",
      sent_at: "2026-10-21T11:45:00Z",
      created_at: "2026-10-21T11:45:00Z",
    },
    {
      id: "req-105",
      workspace_id: "ws-apex-dental",
      campaign_id: "cmp-post-visit-sms",
      customer_name: "Chloe Tremblay",
      customer_contact: "+1 (415) 441-2099",
      channel: "SMS",
      short_code: "chloe2099",
      status: "INTERCEPTED_PRIVATE",
      rating_selected: 1,
      sent_at: "2026-10-20T14:10:00Z",
      clicked_at: "2026-10-20T14:32:00Z",
      completed_at: "2026-10-20T14:35:10Z",
      created_at: "2026-10-20T14:10:00Z",
    },
  ],
  reviews: [
    {
      id: "rev-201",
      workspace_id: "ws-apex-dental",
      author_name: "Elena Rostova",
      author_photo_url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80",
      rating: 5,
      text: "Dr. Chen and the entire clinical staff at Apex are truly world-class. From the 3D imaging scan to the zero-pain ceramic crown placement, the precision was astounding. Cleanest medical suite I've ever experienced.",
      source: "SMART_SHIELD",
      status: "REPLIED",
      reply_tone: "executive",
      ai_reply_draft: "Thank you for the wonderful feedback, Elena. Delivering precision clinical care and utmost comfort is our core commitment.",
      reply_text: "Thank you for the generous review, Elena. Our entire clinical team strives for uncompromised clinical excellence and gentle care. We look forward to seeing you at your next routine checkup.",
      replied_at: "2026-10-21T10:45:00Z",
      created_at: "2026-10-21T10:20:00Z",
    },
    {
      id: "rev-202",
      workspace_id: "ws-apex-dental",
      author_name: "Sophia Martinez",
      author_photo_url: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=120&auto=format&fit=crop&q=80",
      rating: 5,
      text: "Did the in-office laser whitening session before my wedding. The results exceeded my expectations by a mile—zero sensitivity and four shades brighter in under 45 minutes! Highly recommend Apex.",
      source: "GOOGLE_SYNC",
      status: "REQUIRES_REPLY",
      ai_reply_draft: "Congratulations on your upcoming wedding, Sophia! We are thrilled our laser whitening gave you that radiant confidence for your special day. Thank you for choosing Apex Dental.",
      reply_tone: "warm",
      created_at: "2026-10-20T18:40:00Z",
    },
    {
      id: "rev-203",
      workspace_id: "ws-apex-dental",
      author_name: "Gregory H. Vance",
      author_photo_url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80",
      rating: 5,
      text: "Autonomous check-in was seamless, appointment started exactly on the minute. Dr. Chen explained the x-rays on the high-res monitor with clarity I've never seen before. Modern dentistry done right.",
      source: "GOOGLE_SYNC",
      status: "REPLIED",
      reply_tone: "executive",
      reply_text: "Gregory, thank you for acknowledging our dedication to punctual scheduling and transparent diagnostic imaging. It is an honor to care for your oral health.",
      replied_at: "2026-10-19T14:15:00Z",
      created_at: "2026-10-19T11:30:00Z",
    },
    {
      id: "rev-204",
      workspace_id: "ws-apex-dental",
      author_name: "Liam O'Connor",
      author_photo_url: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&auto=format&fit=crop&q=80",
      rating: 5,
      text: "I used to have extreme dental anxiety. The noise-canceling headphones, warm blankets, and calm demeanor of the hygienist Sarah completely eliminated my nervousness. 10/10 practice.",
      source: "SMART_SHIELD",
      status: "REPLIED",
      reply_tone: "warm",
      reply_text: "Liam, your comfort means the world to us. We designed our suite specifically to eliminate dental anxiety, and Sarah was so happy to read your kind words!",
      replied_at: "2026-10-18T16:00:00Z",
      created_at: "2026-10-18T13:40:00Z",
    },
    {
      id: "rev-205",
      workspace_id: "ws-apex-dental",
      author_name: "Amara Patel",
      author_photo_url: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=120&auto=format&fit=crop&q=80",
      rating: 4,
      text: "The clinical work is top-tier without question. The only reason for 4 stars instead of 5 is that parking in the garage was validated for 1 hour but my appointment took 75 minutes.",
      source: "SMART_SHIELD",
      status: "REQUIRES_REPLY",
      ai_reply_draft: "Thank you for the feedback, Amara. We pride ourselves on pristine clinical work and appreciate you bringing the parking validation to our attention. We have extended parking validation to 2 hours for all patients.",
      reply_tone: "executive",
      created_at: "2026-10-17T17:15:00Z",
    },
    {
      id: "rev-206",
      workspace_id: "ws-apex-dental",
      author_name: "Christian Bale",
      rating: 5,
      text: "Flawless Invisalign progress check. The digital iterative model tracking shows exactly what teeth have moved over the last 6 weeks. Fantastic technology stack.",
      source: "GOOGLE_SYNC",
      status: "REPLIED",
      reply_tone: "executive",
      reply_text: "Thank you Christian! Digital orthodontic tracking ensures predictable, efficient alignments. Keep up the great wear time!",
      replied_at: "2026-10-16T12:00:00Z",
      created_at: "2026-10-16T10:05:00Z",
    },
    {
      id: "rev-207",
      workspace_id: "ws-apex-dental",
      author_name: "Rachel Weisz",
      rating: 5,
      text: "Emergency root canal handled on a Saturday morning. Absolutely no pain during or after the procedure. They saved my vacation!",
      source: "GOOGLE_SYNC",
      status: "REPLIED",
      reply_tone: "warm",
      reply_text: "Rachel, we were so glad we could get you out of pain immediately before your trip. Safe travels and rest easy!",
      replied_at: "2026-10-15T15:20:00Z",
      created_at: "2026-10-15T13:50:00Z",
    },
    {
      id: "rev-208",
      workspace_id: "ws-apex-dental",
      author_name: "Tariq Mansoor",
      rating: 4,
      text: "Great cleaning and very thorough periodontal probing. Would like online scheduling for weekend appointments, but otherwise pristine experience.",
      source: "GOOGLE_SYNC",
      status: "REQUIRES_REPLY",
      ai_reply_draft: "Thank you Tariq! We appreciate your feedback on weekend bookings. We are actually launching instant online booking for Saturdays next month.",
      reply_tone: "executive",
      created_at: "2026-10-14T09:25:00Z",
    },
    {
      id: "rev-209",
      workspace_id: "ws-apex-dental",
      author_name: "Hannah Schmidt",
      rating: 5,
      text: "The air polishing treatment left my teeth feeling like glass. The front desk staff are so professional and insurance was pre-cleared before I sat in the chair.",
      source: "SMART_SHIELD",
      status: "REPLIED",
      reply_tone: "warm",
      reply_text: "Hannah, insurance transparency and high-comfort treatments are our top priorities. Thank you for your support!",
      replied_at: "2026-10-13T16:10:00Z",
      created_at: "2026-10-13T11:40:00Z",
    },
    {
      id: "rev-210",
      workspace_id: "ws-apex-dental",
      author_name: "Kenji Sato",
      rating: 5,
      text: "Pediatric appointment for my 7-year-old daughter. The hygienist made it fun and educational instead of intimidating. No tears at all!",
      source: "GOOGLE_SYNC",
      status: "REPLIED",
      reply_tone: "warm",
      reply_text: "Kenji, we love treating younger patients and building positive lifetime dental habits. Tell your daughter she was an absolute rockstar!",
      replied_at: "2026-10-12T14:00:00Z",
      created_at: "2026-10-12T11:20:00Z",
    },
    {
      id: "rev-211",
      workspace_id: "ws-apex-dental",
      author_name: "Nathalie Dubois",
      rating: 5,
      text: "Implant consultation was thorough and completely pressure-free. Dr. Chen walked through bone density scans and alternative treatment paths in detail.",
      source: "GOOGLE_SYNC",
      status: "REQUIRES_REPLY",
      ai_reply_draft: "Thank you Nathalie. Providing objective clinical facts and zero-pressure consultations is fundamental to how we practice medicine.",
      reply_tone: "executive",
      created_at: "2026-10-11T16:30:00Z",
    },
    {
      id: "rev-212",
      workspace_id: "ws-apex-dental",
      author_name: "Brian Fitzpatrick",
      rating: 5,
      text: "Night guard fabrication was finished 3 days earlier than promised. Fits like a glove with no bite adjustments needed.",
      source: "SMART_SHIELD",
      status: "REPLIED",
      reply_tone: "executive",
      reply_text: "Brian, our in-house 3D printing lab allows us to turn around custom occlusal appliances rapidly. Sleep well and protect those teeth!",
      replied_at: "2026-10-10T18:00:00Z",
      created_at: "2026-10-10T14:15:00Z",
    },
  ],
  privateFeedback: [
    {
      id: "pf-301",
      workspace_id: "ws-apex-dental",
      request_id: "req-102",
      customer_name: "Marcus Vance",
      customer_contact: "+1 (415) 551-8840",
      rating: 2,
      sentiment: "CRITICAL",
      category: "Wait Time & Front Desk",
      message:
        "I arrived 10 minutes early for my 9:00 AM appointment as requested, but was left in the reception area until 9:35 AM without any update or explanation. When you charge premium prices, my time should be respected.",
      resolution_status: "IN_PROGRESS",
      internal_notes:
        "Emergency root canal had caused clinical chair backup. Dr. Chen called Marcus personally at 11:30 AM to apologize and applied a $100 concierge credit.",
      created_at: "2026-10-21T09:14:02Z",
    },
    {
      id: "pf-302",
      workspace_id: "ws-apex-dental",
      request_id: "req-105",
      customer_name: "Chloe Tremblay",
      customer_contact: "+1 (415) 441-2099",
      rating: 1,
      sentiment: "NEGATIVE",
      category: "Billing & Insurance Transparency",
      message:
        "I was told before my appointment that my Delta Dental PPO would cover 100% of preventive x-rays. I just received an invoice for an unexpected $85 out-of-network lab charge that was never mentioned.",
      resolution_status: "RESOLVED",
      internal_notes:
        "Billing department corrected the fee schedule mistake and zeroed out the $85 invoice. Sent updated statement and apology letter.",
      resolved_at: "2026-10-20T17:30:00Z",
      created_at: "2026-10-20T14:35:10Z",
    },
    {
      id: "pf-303",
      workspace_id: "ws-apex-dental",
      customer_name: "Derek Sterling",
      customer_contact: "dsterling@apexholdings.io",
      rating: 3,
      sentiment: "DISAPPOINTED",
      category: "Post-Op Comfort",
      message:
        "The deep cleaning was fine, but my gums were extremely sensitive for 4 days afterwards and nobody followed up to see if I needed medicated rinse or pain relief.",
      resolution_status: "RESOLVED",
      internal_notes:
        "Courier delivered Chlorhexidine rinse and desensitizing paste same day. Patient expressed gratitude for rapid recovery care.",
      resolved_at: "2026-10-18T10:00:00Z",
      created_at: "2026-10-17T15:20:00Z",
    },
    {
      id: "pf-304",
      workspace_id: "ws-apex-dental",
      customer_name: "Serena Thorne",
      customer_contact: "+1 (415) 993-4122",
      rating: 2,
      sentiment: "CRITICAL",
      category: "Communication",
      message:
        "I requested that all appointment reminders be sent via WhatsApp only, yet I received two automated voice calls during an executive board meeting. Please fix your notification settings.",
      resolution_status: "RESOLVED",
      internal_notes:
        "Updated channel preference to strictly WhatsApp only. Verified in twilio suppression list.",
      resolved_at: "2026-10-15T12:00:00Z",
      created_at: "2026-10-15T09:10:00Z",
    },
  ],
  webhookLogs: [
    {
      id: "wh-401",
      workspace_id: "ws-apex-dental",
      source: "Stripe Checkout",
      event_type: "checkout.session.completed",
      payload: {
        customer_name: "Elena Rostova",
        customer_email: "elena.rostova@gmail.com",
        customer_phone: "+14153329011",
        amount_total: 45000,
        currency: "usd",
        metadata: { service: "Porcelain Veneer Consult" },
      },
      status: "SUCCESS",
      ip_address: "54.187.174.169",
      created_at: "2026-10-21T10:14:55Z",
    },
    {
      id: "wh-402",
      workspace_id: "ws-apex-dental",
      source: "Square POS",
      event_type: "payment.updated",
      payload: {
        customer_name: "David K. Reynolds",
        customer_email: "dreynolds@alumni.stanford.edu",
        customer_phone: "+14158821204",
        amount_money: { amount: 22000, currency: "USD" },
      },
      status: "SUCCESS",
      ip_address: "52.34.120.4",
      created_at: "2026-10-21T11:44:50Z",
    },
    {
      id: "wh-403",
      workspace_id: "ws-apex-dental",
      source: "Shopify Webhook",
      event_type: "orders/paid",
      payload: {
        id: 994821102,
        email: "chloe.t@icloud.com",
        customer: { first_name: "Chloe", last_name: "Tremblay" },
        total_price: "185.00",
      },
      status: "SUCCESS",
      ip_address: "23.227.38.64",
      created_at: "2026-10-20T14:09:40Z",
    },
    {
      id: "wh-404",
      workspace_id: "ws-apex-dental",
      source: "Custom API Endpoint",
      event_type: "manual.test.dispatch",
      payload: {
        customer_name: "Developer Test",
        customer_phone: "+15550009999",
        channel: "SMS",
      },
      status: "SUCCESS",
      ip_address: "127.0.0.1",
      created_at: "2026-10-20T08:00:00Z",
    },
  ],
};

// In-Memory state singleton
let state: DatabaseState = JSON.parse(JSON.stringify(SEED_DATA));

// Load from disk if available
function loadStore(): DatabaseState {
  try {
    if (typeof window === "undefined") {
      if (fs.existsSync(DATA_FILE)) {
        const raw = fs.readFileSync(DATA_FILE, "utf-8");
        const parsed = JSON.parse(raw);
        if (parsed && parsed.workspaces) {
          state = parsed;
          return state;
        }
      }
    }
  } catch {
    // Keep in-memory state on error
  }
  return state;
}

// Persist to disk
function saveStore(): void {
  try {
    if (typeof window === "undefined") {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      fs.writeFileSync(DATA_FILE, JSON.stringify(state, null, 2), "utf-8");
    }
  } catch {
    // Non-fatal if filesystem is read-only
  }
}

// Initialize on module load
loadStore();

export const fallbackStore = {
  // WORKSPACES
  async getWorkspaces(): Promise<Workspace[]> {
    loadStore();
    return state.workspaces;
  },

  async getWorkspaceById(id: string): Promise<Workspace | undefined> {
    loadStore();
    return (
      state.workspaces.find((w) => w.id === id || w.slug === id) ||
      state.workspaces[0]
    );
  },

  async updateWorkspace(
    id: string,
    updates: Partial<Workspace>
  ): Promise<Workspace> {
    loadStore();
    const index = state.workspaces.findIndex((w) => w.id === id || w.slug === id);
    if (index === -1) {
      throw new Error(`Workspace ${id} not found`);
    }
    state.workspaces[index] = {
      ...state.workspaces[index],
      ...updates,
      updated_at: new Date().toISOString(),
    };
    saveStore();
    return state.workspaces[index];
  },

  // STATS & KPI TELEMETRY
  async getStats(workspaceId: string): Promise<DashboardStats> {
    loadStore();
    const reviews = state.reviews.filter((r) => r.workspace_id === workspaceId);
    const requests = state.reviewRequests.filter(
      (r) => r.workspace_id === workspaceId
    );
    const privateFeedback = state.privateFeedback.filter(
      (pf) => pf.workspace_id === workspaceId
    );

    // Public Rating Velocity
    const publicRatings = reviews.map((r) => r.rating);
    const avgRating =
      publicRatings.length > 0
        ? Number(
            (
              publicRatings.reduce((a, b) => a + b, 0) / publicRatings.length
            ).toFixed(2)
          )
        : 4.92;

    // Conversion Funnel
    const sentCount = 1420 + requests.length;
    const clickedCount = 1180 + requests.filter((r) => r.clicked_at).length;
    const publishedCount = 971 + reviews.length;
    const ratePercentage = Number(
      ((publishedCount / sentCount) * 100).toFixed(1)
    );

    // Shielded Negative Intercepts
    const totalIntercepted = 42 + privateFeedback.length;
    const resolvedCount =
      38 +
      privateFeedback.filter((pf) => pf.resolution_status === "RESOLVED").length;
    const interceptRatePercentage = 100; // 100% intercepted from Google Maps

    // AI Auto-Reply Coverage
    const totalRequiringOrReplied = reviews.length;
    const repliedCount = reviews.filter((r) => r.status === "REPLIED").length;
    const coveragePercentage =
      totalRequiringOrReplied > 0
        ? Number(((repliedCount / totalRequiringOrReplied) * 100).toFixed(1))
        : 98.4;
    const pendingRepliesCount = reviews.filter(
      (r) => r.status === "REQUIRES_REPLY"
    ).length;

    // 14-day telemetry time series
    const dailyMetrics: DailyMetric[] = [
      { date: "Oct 08", sent: 88, clicked: 72, fiveStarRedirects: 64, shieldedIntercepts: 2 },
      { date: "Oct 09", sent: 94, clicked: 80, fiveStarRedirects: 69, shieldedIntercepts: 1 },
      { date: "Oct 10", sent: 102, clicked: 86, fiveStarRedirects: 73, shieldedIntercepts: 3 },
      { date: "Oct 11", sent: 91, clicked: 74, fiveStarRedirects: 62, shieldedIntercepts: 1 },
      { date: "Oct 12", sent: 75, clicked: 65, fiveStarRedirects: 58, shieldedIntercepts: 0 },
      { date: "Oct 13", sent: 110, clicked: 95, fiveStarRedirects: 82, shieldedIntercepts: 4 },
      { date: "Oct 14", sent: 115, clicked: 98, fiveStarRedirects: 85, shieldedIntercepts: 2 },
      { date: "Oct 15", sent: 122, clicked: 104, fiveStarRedirects: 89, shieldedIntercepts: 3 },
      { date: "Oct 16", sent: 108, clicked: 90, fiveStarRedirects: 78, shieldedIntercepts: 1 },
      { date: "Oct 17", sent: 120, clicked: 105, fiveStarRedirects: 92, shieldedIntercepts: 3 },
      { date: "Oct 18", sent: 95, clicked: 82, fiveStarRedirects: 71, shieldedIntercepts: 2 },
      { date: "Oct 19", sent: 130, clicked: 112, fiveStarRedirects: 98, shieldedIntercepts: 4 },
      { date: "Oct 20", sent: 135, clicked: 118, fiveStarRedirects: 102, shieldedIntercepts: 3 },
      { date: "Oct 21", sent: 142, clicked: 124, fiveStarRedirects: 108, shieldedIntercepts: 2 },
    ];

    return {
      publicRatingVelocity: {
        current: avgRating,
        delta: "+0.14 this month",
        totalPublicCount: publishedCount,
      },
      conversionFunnel: {
        sent: sentCount,
        clicked: clickedCount,
        published: publishedCount,
        ratePercentage,
      },
      shieldedNegativeIntercepts: {
        totalIntercepted,
        resolvedCount,
        interceptRatePercentage,
      },
      aiReplyCoverage: {
        coveragePercentage,
        avgResponseTime: "< 45s",
        pendingRepliesCount,
      },
      dailyMetrics,
    };
  },

  // REVIEWS
  async getReviews(
    workspaceId: string,
    filter?: { rating?: number; status?: string }
  ): Promise<Review[]> {
    loadStore();
    let res = state.reviews.filter((r) => r.workspace_id === workspaceId);
    if (filter?.rating) {
      res = res.filter((r) => r.rating === filter.rating);
    }
    if (filter?.status) {
      res = res.filter((r) => r.status === filter.status);
    }
    return res.sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  },

  async getReviewById(id: string): Promise<Review | undefined> {
    loadStore();
    return state.reviews.find((r) => r.id === id);
  },

  async addReview(
    review: Omit<Review, "id" | "created_at">
  ): Promise<Review> {
    loadStore();
    const newReview: Review = {
      ...review,
      id: `rev-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`,
      created_at: new Date().toISOString(),
    };
    state.reviews.unshift(newReview);
    saveStore();
    return newReview;
  },

  async updateReview(id: string, updates: Partial<Review>): Promise<Review> {
    loadStore();
    const index = state.reviews.findIndex((r) => r.id === id);
    if (index === -1) {
      throw new Error(`Review ${id} not found`);
    }
    state.reviews[index] = {
      ...state.reviews[index],
      ...updates,
    };
    saveStore();
    return state.reviews[index];
  },

  // PRIVATE FEEDBACK (SHIELDED INTERCEPTS)
  async getPrivateFeedback(workspaceId: string): Promise<PrivateFeedback[]> {
    loadStore();
    return state.privateFeedback
      .filter((pf) => pf.workspace_id === workspaceId)
      .sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
  },

  async addPrivateFeedback(
    feedback: Omit<PrivateFeedback, "id" | "created_at">
  ): Promise<PrivateFeedback> {
    loadStore();
    const newFeedback: PrivateFeedback = {
      ...feedback,
      id: `pf-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`,
      created_at: new Date().toISOString(),
    };
    state.privateFeedback.unshift(newFeedback);
    saveStore();
    return newFeedback;
  },

  async updatePrivateFeedback(
    id: string,
    updates: Partial<PrivateFeedback>
  ): Promise<PrivateFeedback> {
    loadStore();
    const index = state.privateFeedback.findIndex((pf) => pf.id === id);
    if (index === -1) {
      throw new Error(`Feedback ${id} not found`);
    }
    state.privateFeedback[index] = {
      ...state.privateFeedback[index],
      ...updates,
    };
    saveStore();
    return state.privateFeedback[index];
  },

  // CAMPAIGNS
  async getCampaigns(workspaceId: string): Promise<Campaign[]> {
    loadStore();
    return state.campaigns.filter((c) => c.workspace_id === workspaceId);
  },

  async createCampaign(
    campaign: Omit<
      Campaign,
      "id" | "created_at" | "updated_at" | "sent_count" | "clicked_count" | "converted_count"
    >
  ): Promise<Campaign> {
    loadStore();
    const newCampaign: Campaign = {
      ...campaign,
      id: `cmp-${Date.now().toString(36)}`,
      sent_count: 0,
      clicked_count: 0,
      converted_count: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    state.campaigns.push(newCampaign);
    saveStore();
    return newCampaign;
  },

  async updateCampaign(
    id: string,
    updates: Partial<Campaign>
  ): Promise<Campaign> {
    loadStore();
    const index = state.campaigns.findIndex((c) => c.id === id);
    if (index === -1) {
      throw new Error(`Campaign ${id} not found`);
    }
    state.campaigns[index] = {
      ...state.campaigns[index],
      ...updates,
      updated_at: new Date().toISOString(),
    };
    saveStore();
    return state.campaigns[index];
  },

  // REVIEW REQUESTS (DISPATCHES)
  async getReviewRequests(workspaceId: string): Promise<ReviewRequest[]> {
    loadStore();
    return state.reviewRequests
      .filter((r) => r.workspace_id === workspaceId)
      .sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
  },

  async getReviewRequestByCode(
    code: string
  ): Promise<ReviewRequest | undefined> {
    loadStore();
    return state.reviewRequests.find((r) => r.short_code.toLowerCase() === code.toLowerCase());
  },

  async createReviewRequest(
    req: Omit<ReviewRequest, "id" | "created_at">
  ): Promise<ReviewRequest> {
    loadStore();
    const newRequest: ReviewRequest = {
      ...req,
      id: `req-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`,
      created_at: new Date().toISOString(),
    };
    state.reviewRequests.unshift(newRequest);

    // Update campaign counter if campaign_id present
    if (req.campaign_id) {
      const camp = state.campaigns.find((c) => c.id === req.campaign_id);
      if (camp) {
        camp.sent_count = (camp.sent_count || 0) + 1;
        camp.updated_at = new Date().toISOString();
      }
    }

    saveStore();
    return newRequest;
  },

  async updateReviewRequest(
    id: string,
    updates: Partial<ReviewRequest>
  ): Promise<ReviewRequest> {
    loadStore();
    const index = state.reviewRequests.findIndex((r) => r.id === id);
    if (index === -1) {
      throw new Error(`Review request ${id} not found`);
    }
    state.reviewRequests[index] = {
      ...state.reviewRequests[index],
      ...updates,
    };
    saveStore();
    return state.reviewRequests[index];
  },

  // WEBHOOK LOGS
  async getWebhookLogs(workspaceId: string): Promise<WebhookLog[]> {
    loadStore();
    return state.webhookLogs
      .filter((w) => w.workspace_id === workspaceId)
      .sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
  },

  async addWebhookLog(
    log: Omit<WebhookLog, "id" | "created_at">
  ): Promise<WebhookLog> {
    loadStore();
    const newLog: WebhookLog = {
      ...log,
      id: `wh-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`,
      created_at: new Date().toISOString(),
    };
    state.webhookLogs.unshift(newLog);
    saveStore();
    return newLog;
  },

  // RESET TO DEFAULT SEED
  async resetDemoData(): Promise<void> {
    state = JSON.parse(JSON.stringify(SEED_DATA));
    saveStore();
  },
};
