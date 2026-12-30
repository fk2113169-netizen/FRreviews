-- Stamp cards. Stamps are for purchases only, and are never tied to a review.

ALTER TABLE workspaces
  ADD COLUMN loyalty_on BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN stamps_needed INTEGER NOT NULL DEFAULT 10 CHECK (stamps_needed BETWEEN 3 AND 20),
  ADD COLUMN reward TEXT NOT NULL DEFAULT 'Free coffee',
  ADD COLUMN daily_stamp_limit INTEGER NOT NULL DEFAULT 3 CHECK (daily_stamp_limit BETWEEN 1 AND 20),
  ADD COLUMN owner_password_hash TEXT,
  ADD COLUMN owner_tries INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN owner_locked_until TIMESTAMPTZ,
  ADD COLUMN staff_key_hash TEXT UNIQUE;

-- A stand opens either the review page or the stamp card, never both.
ALTER TABLE stands ADD COLUMN kind TEXT NOT NULL DEFAULT 'review' CHECK (kind IN ('review', 'loyalty'));

CREATE TABLE staff (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  pin_hash TEXT NOT NULL,
  tries INTEGER NOT NULL DEFAULT 0,
  -- Removed staff stay here so the stamp history keeps their name.
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX staff_active_name ON staff (workspace_id, lower(name)) WHERE active;

-- Owner sessions have no staff_id.
CREATE TABLE sessions (
  token_hash TEXT PRIMARY KEY,
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  staff_id UUID REFERENCES staff(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  card_key_hash TEXT NOT NULL UNIQUE,
  stamps INTEGER NOT NULL DEFAULT 0 CHECK (stamps >= 0),
  visits INTEGER NOT NULL DEFAULT 0 CHECK (visits >= 0),
  last_visit_at TIMESTAMPTZ,
  -- Stamps given on one day, for the daily limit.
  stamp_day DATE,
  day_stamps INTEGER NOT NULL DEFAULT 0,
  -- The code staff scan. It changes every two minutes.
  scan_code TEXT UNIQUE,
  scan_expires_at TIMESTAMPTZ,
  -- Moves the card to a new phone once.
  move_hash TEXT UNIQUE,
  move_expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (workspace_id, phone)
);

CREATE TABLE stamp_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  staff_id UUID NOT NULL REFERENCES staff(id) ON DELETE CASCADE,
  action TEXT NOT NULL CHECK (action IN ('stamp', 'reward')),
  -- Sent by the staff window, so a repeated tap counts once.
  request_id UUID NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  undone_at TIMESTAMPTZ
);
CREATE INDEX stamp_events_shop ON stamp_events (workspace_id, created_at DESC);
CREATE INDEX stamp_events_customer ON stamp_events (customer_id, created_at DESC);

ALTER TABLE staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE stamp_events ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM PUBLIC;
