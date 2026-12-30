-- FRreviews tables for Neon Postgres.
-- Only server code connects, using DATABASE_URL, which owns the tables.
-- Neon can also offer a web Data API. Row security with no policies, at the end
-- of this file, means that route can never read or change anything.

CREATE TABLE workspaces (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  google_place_id TEXT,
  google_review_url TEXT,
  owner_phone TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (google_place_id IS NOT NULL OR google_review_url IS NOT NULL)
);

-- One permanent code per physical stand or card.
CREATE TABLE stands (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  code TEXT NOT NULL UNIQUE CHECK (code = lower(code)),
  label TEXT NOT NULL DEFAULT 'Stand',
  active BOOLEAN NOT NULL DEFAULT true,
  google_taps INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX stands_workspace ON stands (workspace_id);

-- A personal link sent to one customer.
CREATE TABLE review_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  customer_name TEXT NOT NULL,
  customer_contact TEXT NOT NULL,
  channel TEXT NOT NULL CHECK (channel IN ('SMS', 'WHATSAPP', 'EMAIL')),
  short_code TEXT NOT NULL UNIQUE CHECK (short_code = lower(short_code)),
  status TEXT NOT NULL DEFAULT 'SENT'
    CHECK (status IN ('QUEUED', 'SENT', 'DELIVERED', 'CLICKED', 'REDIRECTED_PUBLIC', 'INTERCEPTED_PRIVATE', 'EXPIRED')),
  rating_selected INTEGER CHECK (rating_selected BETWEEN 1 AND 5),
  metadata JSONB NOT NULL DEFAULT '{}',
  sent_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  clicked_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ
);
CREATE INDEX review_requests_workspace ON review_requests (workspace_id);

CREATE TABLE private_feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  stand_id UUID REFERENCES stands(id) ON DELETE SET NULL,
  request_id UUID REFERENCES review_requests(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  customer_contact TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  message TEXT NOT NULL,
  resolution_status TEXT NOT NULL DEFAULT 'OPEN'
    CHECK (resolution_status IN ('OPEN', 'IN_PROGRESS', 'RESOLVED', 'DISMISSED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX private_feedback_workspace ON private_feedback (workspace_id, created_at DESC);

CREATE TABLE webhook_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  source TEXT NOT NULL,
  event_type TEXT NOT NULL,
  payload JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE workspaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE stands ENABLE ROW LEVEL SECURITY;
ALTER TABLE review_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE private_feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE webhook_logs ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM PUBLIC;
