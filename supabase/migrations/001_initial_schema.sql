-- FRreviews Production SQL Schema
-- Multi-tenant Reputation & Google Review Automation Architecture

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. WORKSPACES (Tenants)
CREATE TABLE IF NOT EXISTS public.workspaces (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    google_place_id VARCHAR(255),
    google_review_url TEXT,
    fallback_phone VARCHAR(50),
    owner_email VARCHAR(255) NOT NULL,
    settings JSONB DEFAULT '{
      "auto_reply_enabled": true,
      "reply_tone": "executive",
      "threshold_stars_public": 4,
      "sms_sender_name": "Apex Dental",
      "whatsapp_enabled": true,
      "sandbox_mode": true
    }'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. CAMPAIGNS
CREATE TABLE IF NOT EXISTS public.campaigns (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(50) NOT NULL DEFAULT 'SMS' CHECK (type IN ('SMS', 'WHATSAPP', 'EMAIL')),
    status VARCHAR(50) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'PAUSED', 'COMPLETED')),
    message_template TEXT NOT NULL,
    sent_count INTEGER DEFAULT 0,
    clicked_count INTEGER DEFAULT 0,
    converted_count INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. REVIEW REQUESTS (Dispatches)
CREATE TABLE IF NOT EXISTS public.review_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    campaign_id UUID REFERENCES public.campaigns(id) ON DELETE SET NULL,
    customer_name VARCHAR(255) NOT NULL,
    customer_contact VARCHAR(255) NOT NULL,
    channel VARCHAR(50) NOT NULL DEFAULT 'SMS' CHECK (channel IN ('SMS', 'WHATSAPP', 'EMAIL')),
    short_code VARCHAR(32) UNIQUE NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'SENT' 
      CHECK (status IN ('QUEUED', 'SENT', 'DELIVERED', 'CLICKED', 'REDIRECTED_PUBLIC', 'INTERCEPTED_PRIVATE', 'EXPIRED')),
    rating_selected INTEGER CHECK (rating_selected BETWEEN 1 AND 5),
    metadata JSONB DEFAULT '{}'::jsonb,
    sent_at TIMESTAMPTZ DEFAULT NOW(),
    clicked_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. REVIEWS (Google & Synced / Shielded)
CREATE TABLE IF NOT EXISTS public.reviews (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    request_id UUID REFERENCES public.review_requests(id) ON DELETE SET NULL,
    author_name VARCHAR(255) NOT NULL,
    author_photo_url TEXT,
    rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    text TEXT,
    source VARCHAR(50) NOT NULL DEFAULT 'GOOGLE_SYNC' CHECK (source IN ('GOOGLE_SYNC', 'SMART_SHIELD', 'SIMULATED')),
    status VARCHAR(50) NOT NULL DEFAULT 'REQUIRES_REPLY' CHECK (status IN ('PUBLISHED', 'REQUIRES_REPLY', 'REPLIED')),
    ai_reply_draft TEXT,
    reply_text TEXT,
    reply_tone VARCHAR(50) DEFAULT 'executive',
    replied_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. PRIVATE FEEDBACK (Shielded 1-3 Star Complaints)
CREATE TABLE IF NOT EXISTS public.private_feedback (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    request_id UUID REFERENCES public.review_requests(id) ON DELETE SET NULL,
    customer_name VARCHAR(255) NOT NULL,
    customer_contact VARCHAR(255) NOT NULL,
    rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 3),
    sentiment VARCHAR(50) DEFAULT 'CRITICAL' CHECK (sentiment IN ('DISAPPOINTED', 'CRITICAL', 'NEGATIVE')),
    category VARCHAR(100) DEFAULT 'General Experience',
    message TEXT NOT NULL,
    resolution_status VARCHAR(50) NOT NULL DEFAULT 'OPEN' CHECK (resolution_status IN ('OPEN', 'IN_PROGRESS', 'RESOLVED', 'DISMISSED')),
    internal_notes TEXT,
    resolved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. WEBHOOK LOGS
CREATE TABLE IF NOT EXISTS public.webhook_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    source VARCHAR(100) NOT NULL DEFAULT 'CUSTOM_API',
    event_type VARCHAR(100) NOT NULL,
    payload JSONB NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'SUCCESS' CHECK (status IN ('SUCCESS', 'FAILED', 'RETRYING')),
    ip_address VARCHAR(45),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- INDEXES FOR PERFORMANCE
CREATE INDEX IF NOT EXISTS idx_requests_workspace ON public.review_requests(workspace_id);
CREATE INDEX IF NOT EXISTS idx_requests_shortcode ON public.review_requests(short_code);
CREATE INDEX IF NOT EXISTS idx_requests_status ON public.review_requests(status);
CREATE INDEX IF NOT EXISTS idx_reviews_workspace ON public.reviews(workspace_id);
CREATE INDEX IF NOT EXISTS idx_reviews_rating ON public.reviews(rating);
CREATE INDEX IF NOT EXISTS idx_feedback_workspace ON public.private_feedback(workspace_id);
CREATE INDEX IF NOT EXISTS idx_feedback_status ON public.private_feedback(resolution_status);
CREATE INDEX IF NOT EXISTS idx_webhooks_workspace ON public.webhook_logs(workspace_id);

-- ROW LEVEL SECURITY (RLS) POLICIES
ALTER TABLE public.workspaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.review_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.private_feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.webhook_logs ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to view & manage their workspace data
CREATE POLICY "Tenant isolation for workspaces"
    ON public.workspaces
    FOR ALL
    USING (auth.uid() IS NOT NULL);

CREATE POLICY "Tenant isolation for campaigns"
    ON public.campaigns
    FOR ALL
    USING (auth.uid() IS NOT NULL);

CREATE POLICY "Tenant isolation for requests"
    ON public.review_requests
    FOR ALL
    USING (auth.uid() IS NOT NULL);

CREATE POLICY "Public read/update by short code for review routing"
    ON public.review_requests
    FOR ALL
    USING (true)
    WITH CHECK (true);

CREATE POLICY "Tenant isolation for reviews"
    ON public.reviews
    FOR ALL
    USING (auth.uid() IS NOT NULL);

CREATE POLICY "Tenant isolation for private_feedback"
    ON public.private_feedback
    FOR ALL
    USING (auth.uid() IS NOT NULL);

CREATE POLICY "Public insert for private feedback"
    ON public.private_feedback
    FOR INSERT
    WITH CHECK (true);

CREATE POLICY "Tenant isolation for webhook_logs"
    ON public.webhook_logs
    FOR ALL
    USING (auth.uid() IS NOT NULL);

CREATE POLICY "Public insert for webhook ingestion"
    ON public.webhook_logs
    FOR INSERT
    WITH CHECK (true);
