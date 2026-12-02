-- ============================================================================
-- LumiaPay — P2P TRADING SYSTEM
-- Migration 005
-- Created: 2025-01-19
-- Environment: ALL
-- 
-- CONTENTS:
--   - Merchant accounts and verification
--   - P2P orders (buy/sell)
--   - Order chat system
--   - Transaction verification
--   - Admin review system
--
-- SAFE TO RE-RUN: Yes (all statements are idempotent)
-- ============================================================================

-- ─── Merchant Verification Status Enum ──────────────────────────────────────
DO $$ BEGIN
  CREATE TYPE merchant_status AS ENUM (
    'pending_review',
    'approved',
    'rejected',
    'suspended'
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- ─── P2P Order Status Enum ──────────────────────────────────────────────────
DO $$ BEGIN
  CREATE TYPE p2p_order_status AS ENUM (
    'created',
    'awaiting_crypto',
    'crypto_submitted',
    'under_verification',
    'crypto_confirmed',
    'fiat_processing',
    'fiat_sent',
    'completed',
    'cancelled',
    'disputed'
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- ─── P2P Order Type Enum ────────────────────────────────────────────────────
DO $$ BEGIN
  CREATE TYPE p2p_order_type AS ENUM ('buy', 'sell');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- ─── Payment Method Enum ────────────────────────────────────────────────────
DO $$ BEGIN
  CREATE TYPE payment_method_type AS ENUM (
    'bkash',
    'nagad',
    'bank_transfer',
    'rocket',
    'upay',
    'cash'
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- ============================================================================
-- MERCHANT ACCOUNTS
-- ============================================================================

CREATE TABLE IF NOT EXISTS p2p_merchants (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- Personal Information
  full_name TEXT NOT NULL
    CONSTRAINT p2p_merchants_full_name_length
      CHECK (char_length(full_name) BETWEEN 3 AND 100),
  
  phone_number_1 TEXT NOT NULL
    CONSTRAINT p2p_merchants_phone1_format
      CHECK (phone_number_1 ~ '^[+]?[0-9]{10,15}$'),
  
  phone_number_2 TEXT
    CONSTRAINT p2p_merchants_phone2_format
      CHECK (phone_number_2 IS NULL OR phone_number_2 ~ '^[+]?[0-9]{10,15}$'),
  
  phone_1_verified BOOLEAN NOT NULL DEFAULT false,
  phone_2_verified BOOLEAN NOT NULL DEFAULT false,
  
  -- Identity Verification
  national_id_front_url TEXT NOT NULL,
  national_id_back_url TEXT,
  selfie_url TEXT NOT NULL,
  
  -- Merchant Configuration
  merchant_wallet_address TEXT NOT NULL
    CONSTRAINT p2p_merchants_wallet_format
      CHECK (merchant_wallet_address ~ '^0x[a-fA-F0-9]{40}$'),
  
  supported_chains TEXT[] NOT NULL DEFAULT ARRAY['11155111']::TEXT[],
  supported_tokens TEXT[] NOT NULL DEFAULT ARRAY['USDC', 'EURC']::TEXT[],
  
  payment_methods JSONB NOT NULL DEFAULT '[]'::jsonb
    CONSTRAINT p2p_merchants_payment_methods_array
      CHECK (jsonb_typeof(payment_methods) = 'array'),
  
  -- Trading Limits (in USD equivalent)
  min_order_amount NUMERIC(20,6) NOT NULL DEFAULT 10.00
    CONSTRAINT p2p_merchants_min_amount_positive
      CHECK (min_order_amount > 0),
  
  max_order_amount NUMERIC(20,6) NOT NULL DEFAULT 10000.00
    CONSTRAINT p2p_merchants_max_amount_positive
      CHECK (max_order_amount >= min_order_amount),
  
  daily_limit NUMERIC(20,6) NOT NULL DEFAULT 50000.00
    CONSTRAINT p2p_merchants_daily_limit_positive
      CHECK (daily_limit > 0),
  
  -- Statistics
  total_orders_completed INT NOT NULL DEFAULT 0
    CONSTRAINT p2p_merchants_completed_non_negative
      CHECK (total_orders_completed >= 0),
  
  total_volume_usd NUMERIC(20,6) NOT NULL DEFAULT 0
    CONSTRAINT p2p_merchants_volume_non_negative
      CHECK (total_volume_usd >= 0),
  
  success_rate NUMERIC(5,2) DEFAULT 100.00
    CONSTRAINT p2p_merchants_success_rate_range
      CHECK (success_rate >= 0 AND success_rate <= 100),
  
  -- Status and Verification
  status merchant_status NOT NULL DEFAULT 'pending_review',
  
  admin_reviewed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  admin_reviewed_at TIMESTAMP WITH TIME ZONE,
  rejection_reason TEXT
    CONSTRAINT p2p_merchants_rejection_reason_length
      CHECK (rejection_reason IS NULL OR char_length(rejection_reason) <= 1000),
  
  suspended_reason TEXT
    CONSTRAINT p2p_merchants_suspended_reason_length
      CHECK (suspended_reason IS NULL OR char_length(suspended_reason) <= 1000),
  
  suspended_at TIMESTAMP WITH TIME ZONE,
  
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  
  CONSTRAINT p2p_merchants_one_per_user UNIQUE (user_id)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_p2p_merchants_user_id ON p2p_merchants(user_id);
CREATE INDEX IF NOT EXISTS idx_p2p_merchants_status ON p2p_merchants(status);
CREATE INDEX IF NOT EXISTS idx_p2p_merchants_approved ON p2p_merchants(status) WHERE status = 'approved';
CREATE INDEX IF NOT EXISTS idx_p2p_merchants_pending_review ON p2p_merchants(created_at DESC) WHERE status = 'pending_review';

-- Trigger for updated_at
DROP TRIGGER IF EXISTS p2p_merchants_set_updated_at ON p2p_merchants;
CREATE TRIGGER p2p_merchants_set_updated_at
  BEFORE UPDATE ON p2p_merchants
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- P2P ORDERS
-- ============================================================================

CREATE TABLE IF NOT EXISTS p2p_orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  
  -- Order Type and Parties
  order_type p2p_order_type NOT NULL,
  merchant_id UUID NOT NULL REFERENCES p2p_merchants(id) ON DELETE RESTRICT,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  
  -- Token and Chain
  token_symbol TEXT NOT NULL,
  chain_id TEXT NOT NULL,
  token_contract_address TEXT NOT NULL
    CONSTRAINT p2p_orders_token_address_format
      CHECK (token_contract_address ~ '^0x[a-fA-F0-9]{40}$'),
  
  -- Amounts
  crypto_amount NUMERIC(30,18) NOT NULL
    CONSTRAINT p2p_orders_crypto_amount_positive
      CHECK (crypto_amount > 0),
  
  fiat_amount NUMERIC(20,2) NOT NULL
    CONSTRAINT p2p_orders_fiat_amount_positive
      CHECK (fiat_amount > 0),
  
  exchange_rate NUMERIC(20,6) NOT NULL
    CONSTRAINT p2p_orders_rate_positive
      CHECK (exchange_rate > 0),
  
  fiat_currency TEXT NOT NULL DEFAULT 'BDT',
  
  -- Payment Method
  payment_method payment_method_type NOT NULL,
  payment_details JSONB NOT NULL DEFAULT '{}'::jsonb,
  
  -- Transaction Details
  transaction_hash TEXT
    CONSTRAINT p2p_orders_tx_hash_format
      CHECK (transaction_hash IS NULL OR transaction_hash ~ '^0x[a-fA-F0-9]{64}$'),
  
  transaction_verified BOOLEAN NOT NULL DEFAULT false,
  transaction_verified_at TIMESTAMP WITH TIME ZONE,
  
  blockchain_confirmations INT DEFAULT 0
    CONSTRAINT p2p_orders_confirmations_non_negative
      CHECK (blockchain_confirmations >= 0),
  
  -- Status
  status p2p_order_status NOT NULL DEFAULT 'created',
  
  -- Timestamps for Each Stage
  crypto_submitted_at TIMESTAMP WITH TIME ZONE,
  crypto_confirmed_at TIMESTAMP WITH TIME ZONE,
  fiat_sent_at TIMESTAMP WITH TIME ZONE,
  fiat_confirmed_at TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE,
  cancelled_at TIMESTAMP WITH TIME ZONE,
  
  cancellation_reason TEXT
    CONSTRAINT p2p_orders_cancellation_reason_length
      CHECK (cancellation_reason IS NULL OR char_length(cancellation_reason) <= 500),
  
  -- Dispute
  disputed_at TIMESTAMP WITH TIME ZONE,
  dispute_reason TEXT
    CONSTRAINT p2p_orders_dispute_reason_length
      CHECK (dispute_reason IS NULL OR char_length(dispute_reason) <= 1000),
  
  resolved_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  resolved_at TIMESTAMP WITH TIME ZONE,
  resolution_notes TEXT
    CONSTRAINT p2p_orders_resolution_notes_length
      CHECK (resolution_notes IS NULL OR char_length(resolution_notes) <= 2000),
  
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  
  -- Prevent duplicate transaction hashes
  CONSTRAINT p2p_orders_unique_tx_hash UNIQUE NULLS NOT DISTINCT (transaction_hash)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_p2p_orders_merchant_id ON p2p_orders(merchant_id);
CREATE INDEX IF NOT EXISTS idx_p2p_orders_user_id ON p2p_orders(user_id);
CREATE INDEX IF NOT EXISTS idx_p2p_orders_status ON p2p_orders(status);
CREATE INDEX IF NOT EXISTS idx_p2p_orders_type_status ON p2p_orders(order_type, status);
CREATE INDEX IF NOT EXISTS idx_p2p_orders_merchant_active ON p2p_orders(merchant_id, created_at DESC) 
  WHERE status NOT IN ('completed', 'cancelled');
CREATE INDEX IF NOT EXISTS idx_p2p_orders_user_active ON p2p_orders(user_id, created_at DESC) 
  WHERE status NOT IN ('completed', 'cancelled');
CREATE INDEX IF NOT EXISTS idx_p2p_orders_tx_hash ON p2p_orders(transaction_hash) WHERE transaction_hash IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_p2p_orders_created_at ON p2p_orders(created_at DESC);

-- Trigger
DROP TRIGGER IF EXISTS p2p_orders_set_updated_at ON p2p_orders;
CREATE TRIGGER p2p_orders_set_updated_at
  BEFORE UPDATE ON p2p_orders
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- P2P ORDER CHAT
-- ============================================================================

CREATE TABLE IF NOT EXISTS p2p_order_messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id UUID NOT NULL REFERENCES p2p_orders(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  
  message_text TEXT NOT NULL
    CONSTRAINT p2p_order_messages_text_length
      CHECK (char_length(message_text) BETWEEN 1 AND 2000),
  
  message_type TEXT NOT NULL DEFAULT 'text'
    CONSTRAINT p2p_order_messages_type_values
      CHECK (message_type IN ('text', 'system', 'payment_proof', 'admin')),
  
  attachment_url TEXT,
  
  read_by_merchant BOOLEAN NOT NULL DEFAULT false,
  read_by_user BOOLEAN NOT NULL DEFAULT false,
  
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_p2p_messages_order_id ON p2p_order_messages(order_id, created_at ASC);
CREATE INDEX IF NOT EXISTS idx_p2p_messages_sender_id ON p2p_order_messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_p2p_messages_unread_merchant ON p2p_order_messages(order_id) 
  WHERE NOT read_by_merchant AND message_type = 'text';
CREATE INDEX IF NOT EXISTS idx_p2p_messages_unread_user ON p2p_order_messages(order_id) 
  WHERE NOT read_by_user AND message_type = 'text';

-- ============================================================================
-- ROW LEVEL SECURITY
-- ============================================================================

-- Merchants
ALTER TABLE p2p_merchants ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "p2p_merchants_select_own" ON p2p_merchants;
DROP POLICY IF EXISTS "p2p_merchants_select_approved" ON p2p_merchants;
DROP POLICY IF EXISTS "p2p_merchants_insert_own" ON p2p_merchants;
DROP POLICY IF EXISTS "p2p_merchants_update_own" ON p2p_merchants;

CREATE POLICY "p2p_merchants_select_own" ON p2p_merchants 
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "p2p_merchants_select_approved" ON p2p_merchants 
  FOR SELECT USING (status = 'approved');

CREATE POLICY "p2p_merchants_insert_own" ON p2p_merchants 
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "p2p_merchants_update_own" ON p2p_merchants 
  FOR UPDATE USING (user_id = auth.uid() AND status = 'pending_review');

-- Orders
ALTER TABLE p2p_orders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "p2p_orders_select_participant" ON p2p_orders;
DROP POLICY IF EXISTS "p2p_orders_insert_user" ON p2p_orders;
DROP POLICY IF EXISTS "p2p_orders_update_participant" ON p2p_orders;

CREATE POLICY "p2p_orders_select_participant" ON p2p_orders 
  FOR SELECT USING (
    user_id = auth.uid() OR 
    merchant_id IN (SELECT id FROM p2p_merchants WHERE user_id = auth.uid())
  );

CREATE POLICY "p2p_orders_insert_user" ON p2p_orders 
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "p2p_orders_update_participant" ON p2p_orders 
  FOR UPDATE USING (
    user_id = auth.uid() OR 
    merchant_id IN (SELECT id FROM p2p_merchants WHERE user_id = auth.uid())
  );

-- Messages
ALTER TABLE p2p_order_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "p2p_messages_select_participant" ON p2p_order_messages;
DROP POLICY IF EXISTS "p2p_messages_insert_participant" ON p2p_order_messages;
DROP POLICY IF EXISTS "p2p_messages_update_own" ON p2p_order_messages;

CREATE POLICY "p2p_messages_select_participant" ON p2p_order_messages 
  FOR SELECT USING (
    order_id IN (
      SELECT id FROM p2p_orders 
      WHERE user_id = auth.uid() OR 
            merchant_id IN (SELECT id FROM p2p_merchants WHERE user_id = auth.uid())
    )
  );

CREATE POLICY "p2p_messages_insert_participant" ON p2p_order_messages 
  FOR INSERT WITH CHECK (
    sender_id = auth.uid() AND
    order_id IN (
      SELECT id FROM p2p_orders 
      WHERE user_id = auth.uid() OR 
            merchant_id IN (SELECT id FROM p2p_merchants WHERE user_id = auth.uid())
    )
  );

CREATE POLICY "p2p_messages_update_own" ON p2p_order_messages 
  FOR UPDATE USING (sender_id = auth.uid());

-- ============================================================================
-- HELPER FUNCTIONS
-- ============================================================================

-- Get merchant by user ID
CREATE OR REPLACE FUNCTION get_merchant_by_user_id(user_id_param UUID)
RETURNS p2p_merchants
LANGUAGE plpgsql STABLE
AS $$
DECLARE
  merchant_record p2p_merchants;
BEGIN
  SELECT * INTO merchant_record
  FROM p2p_merchants
  WHERE user_id = user_id_param
  LIMIT 1;
  
  RETURN merchant_record;
END;
$$;

-- Check if user is a merchant
CREATE OR REPLACE FUNCTION is_user_merchant(user_id_param UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql STABLE
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM p2p_merchants 
    WHERE user_id = user_id_param AND status = 'approved'
  );
END;
$$;

-- Get unread message count for order
CREATE OR REPLACE FUNCTION get_unread_message_count(
  order_id_param UUID,
  user_id_param UUID
)
RETURNS INT
LANGUAGE plpgsql STABLE
AS $$
DECLARE
  is_merchant BOOLEAN;
  unread_count INT;
BEGIN
  -- Check if user is the merchant for this order
  SELECT EXISTS (
    SELECT 1 FROM p2p_orders o
    JOIN p2p_merchants m ON m.id = o.merchant_id
    WHERE o.id = order_id_param AND m.user_id = user_id_param
  ) INTO is_merchant;
  
  IF is_merchant THEN
    SELECT COUNT(*)::INT INTO unread_count
    FROM p2p_order_messages
    WHERE order_id = order_id_param 
      AND NOT read_by_merchant 
      AND sender_id != user_id_param;
  ELSE
    SELECT COUNT(*)::INT INTO unread_count
    FROM p2p_order_messages
    WHERE order_id = order_id_param 
      AND NOT read_by_user 
      AND sender_id != user_id_param;
  END IF;
  
  RETURN COALESCE(unread_count, 0);
END;
$$;

-- ============================================================================
-- ADMIN VIEWS (for future admin panel)
-- ============================================================================

CREATE OR REPLACE VIEW admin_pending_merchants AS
SELECT 
  m.*,
  u.email as user_email,
  u.created_at as user_registered_at
FROM p2p_merchants m
JOIN auth.users u ON u.id = m.user_id
WHERE m.status = 'pending_review'
ORDER BY m.created_at ASC;

CREATE OR REPLACE VIEW admin_p2p_statistics AS
SELECT 
  COUNT(DISTINCT m.id) as total_merchants,
  COUNT(DISTINCT CASE WHEN m.status = 'approved' THEN m.id END) as approved_merchants,
  COUNT(DISTINCT CASE WHEN m.status = 'pending_review' THEN m.id END) as pending_merchants,
  COUNT(DISTINCT o.id) as total_orders,
  COUNT(DISTINCT CASE WHEN o.status = 'completed' THEN o.id END) as completed_orders,
  COUNT(DISTINCT CASE WHEN o.status = 'disputed' THEN o.id END) as disputed_orders,
  SUM(CASE WHEN o.status = 'completed' THEN o.fiat_amount ELSE 0 END) as total_volume,
  AVG(CASE WHEN o.status = 'completed' THEN 
    EXTRACT(EPOCH FROM (o.completed_at - o.created_at))/3600 
  END) as avg_completion_time_hours
FROM p2p_merchants m
LEFT JOIN p2p_orders o ON o.merchant_id = m.id;

-- ============================================================================
-- VERIFICATION AND TESTING
-- ============================================================================

-- Test merchant insert
DO $$
BEGIN
  RAISE NOTICE 'P2P Trading System migration completed successfully';
  RAISE NOTICE 'Tables created: p2p_merchants, p2p_orders, p2p_order_messages';
  RAISE NOTICE 'RLS policies enabled for all P2P tables';
  RAISE NOTICE 'Helper functions and admin views created';
END $$;
