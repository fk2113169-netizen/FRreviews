CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  -- Sent by the order form, so pressing the button twice makes one order.
  request_id UUID NOT NULL UNIQUE,
  kit TEXT NOT NULL CHECK (kit IN ('cards', 'stands', 'plan')),
  quantity INTEGER NOT NULL CHECK (quantity BETWEEN 1 AND 20),
  -- The price when it was ordered, in rupees.
  total INTEGER NOT NULL CHECK (total > 0),
  name TEXT NOT NULL,
  business TEXT NOT NULL,
  phone TEXT NOT NULL,
  city TEXT NOT NULL,
  address TEXT NOT NULL,
  maps_link TEXT,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'confirmed', 'sent', 'delivered', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX orders_status ON orders (status, created_at DESC);

-- The FRreviews login for /admin. Only ever one row.
CREATE TABLE admin_login (
  only_row BOOLEAN PRIMARY KEY DEFAULT true CHECK (only_row),
  password_hash TEXT NOT NULL
);
CREATE TABLE admin_sessions (
  token_hash TEXT PRIMARY KEY,
  expires_at TIMESTAMPTZ NOT NULL
);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_login ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_sessions ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM PUBLIC;
