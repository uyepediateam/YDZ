-- Users Table (Extends Supabase Auth)
CREATE TABLE public.users (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  email TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('ADMIN', 'STAFF')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Channels Table
CREATE TABLE public.channels (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  platform_type TEXT NOT NULL CHECK (platform_type IN ('MARKETPLACE', 'SOCIAL', 'DIRECT')),
  marketplace_fee_percent NUMERIC DEFAULT 0,
  flat_fee NUMERIC DEFAULT 0,
  ads_fee_percent NUMERIC DEFAULT 0,
  withdrawal_fee NUMERIC DEFAULT 0,
  tax_percent NUMERIC DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Products Table (Unified for all 3 types)
CREATE TABLE public.products (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  type TEXT NOT NULL CHECK (type IN ('GAME_ACCOUNT', 'GAME_ITEM', 'DIGITAL_SERVICE')),

  -- Common Fields
  game_title TEXT,
  category TEXT,
  subcategory TEXT, -- Account Package / Service Category
  supplier TEXT,
  modal_price NUMERIC NOT NULL DEFAULT 0,
  sell_price_recommendation NUMERIC DEFAULT 0,
  status TEXT NOT NULL CHECK (status IN ('READY', 'SOLD', 'HOLD')),

  -- Account Specific
  account_id TEXT,
  account_password_enc TEXT, -- Encrypted
  email TEXT,
  email_password_enc TEXT, -- Encrypted
  notes_enc TEXT, -- Encrypted
  product_variables JSONB DEFAULT '{}'::JSONB, -- Gems, Rank, etc.

  -- Item Specific
  item_name TEXT,
  sku TEXT,
  stock_quantity INTEGER DEFAULT 0,

  -- Service Specific
  service_name TEXT,
  delivery_method TEXT CHECK (delivery_method IN ('INSTANT', 'MANUAL')),

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Orders Table
CREATE TABLE public.orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  channel_id UUID REFERENCES public.channels(id),
  product_id UUID REFERENCES public.products(id), -- Nullable for manual custom sales

  customer_name TEXT,
  quantity INTEGER DEFAULT 1,
  sold_price NUMERIC NOT NULL,

  -- Financial Snapshot
  net_revenue NUMERIC NOT NULL,
  profit NUMERIC NOT NULL,
  margin_percent NUMERIC NOT NULL,
  fees_breakdown JSONB NOT NULL, -- Snapshot of fees at time of sale

  product_snapshot JSONB, -- Snapshot of product details at time of sale

  created_by UUID REFERENCES public.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Audit Logs Table
CREATE TABLE public.audit_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id),
  action_type TEXT NOT NULL,
  target_entity TEXT,
  details TEXT,
  timestamp TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.channels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
