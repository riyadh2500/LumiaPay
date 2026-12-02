-- ============================================================================
-- LumiaPay P2P — COMPLETE DATABASE SETUP
-- Run this ONCE in Supabase SQL Editor
-- This includes ALL migrations: 005, 006, 007, 008, 009
-- ============================================================================

-- ============================================================================
-- PART 1: Create update_updated_at_column function (if not exists)
-- ============================================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- PART 2: Enums
-- ============================================================================
DO $$ BEGIN
  CREATE TYPE merchant_status AS ENUM ('pending_review', 'approved', 'rejected', 'suspended');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  CREATE TYPE payment_method_type AS ENUM ('bkash', 'nagad', 'bank_transfer', 'rocket', 'upay', 'cash');
EXCEPTION WHEN duplicate_object THEN null; END $$;

-- ============================================================================
-- PART 3: p2p_merchants table (Updated with new columns)
-- ============================================================================
CREATE TABLE IF NOT EXISTS p2p_merchants (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- Merchant Login Credentials (NEW)
  merchant_id TEXT UNIQUE,
  merchant_password TEXT,
  email TEXT,
  
  -- Personal Information
  full_name TEXT NOT NULL,
  phone_numbers TEXT[] NOT NULL DEFAULT '{}',
  country TEXT NOT NULL DEFAULT 'Bangladesh',
  
  -- Identity Verification
  document_type TEXT NOT NULL,
  national_id TEXT NOT NULL,
  
  -- Merchant Configuration
  wallet_address TEXT NOT NULL DEFAULT '',
  supported_chains TEXT[] NOT NULL DEFAULT ARRAY['Arc Testnet']::TEXT[],
  supported_tokens TEXT[] NOT NULL DEFAULT ARRAY['USDC']::TEXT[],
  
  payment_methods JSONB NOT NULL DEFAULT '[]'::jsonb,
  
  -- Trading Limits
  min_order_amount NUMERIC(20,6) NOT NULL DEFAULT 50,
  max_order_amount NUMERIC(20,6) NOT NULL DEFAULT 50000,
  
  -- Statistics
  total_orders_completed INT NOT NULL DEFAULT 0,
  total_volume_usd NUMERIC(20,6) NOT NULL DEFAULT 0,
  success_rate NUMERIC(5,2) DEFAULT 100.00,
  
  -- Status
  status merchant_status NOT NULL DEFAULT 'pending_review',
  
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  
  CONSTRAINT p2p_merchants_one_per_user UNIQUE (user_id)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_p2p_merchants_user_id ON p2p_merchants(user_id);
CREATE INDEX IF NOT EXISTS idx_p2p_merchants_status ON p2p_merchants(status);
CREATE INDEX IF NOT EXISTS idx_p2p_merchants_merchant_id ON p2p_merchants(merchant_id);

-- ============================================================================
-- PART 4: p2p_orders table
-- ============================================================================
CREATE TABLE IF NOT EXISTS p2p_orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  
  merchant_id UUID NOT NULL REFERENCES p2p_merchants(id) ON DELETE RESTRICT,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  
  order_type TEXT NOT NULL CHECK (order_type IN ('buy', 'sell')),
  token_symbol TEXT NOT NULL,
  chain_id TEXT NOT NULL,
  amount NUMERIC(30,18) NOT NULL,
  fiat_amount NUMERIC(20,2) NOT NULL,
  payment_method TEXT NOT NULL,
  payment_details JSONB NOT NULL DEFAULT '{}'::jsonb,
  
  tx_hash TEXT,
  
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'payment_pending', 'payment_confirmed', 'completed', 'cancelled', 'disputed')),
  
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_p2p_orders_merchant_id ON p2p_orders(merchant_id);
CREATE INDEX IF NOT EXISTS idx_p2p_orders_user_id ON p2p_orders(user_id);
CREATE INDEX IF NOT EXISTS idx_p2p_orders_status ON p2p_orders(status);

-- ============================================================================
-- PART 5: p2p_order_messages table
-- ============================================================================
CREATE TABLE IF NOT EXISTS p2p_order_messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id UUID NOT NULL REFERENCES p2p_orders(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  
  message_type TEXT NOT NULL DEFAULT 'text' CHECK (message_type IN ('text', 'system', 'payment_proof')),
  content TEXT NOT NULL,
  
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_p2p_messages_order_id ON p2p_order_messages(order_id, created_at ASC);

-- ============================================================================
-- PART 6: p2p_merchant_applications table
-- ============================================================================
CREATE TABLE IF NOT EXISTS p2p_merchant_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  merchant_id TEXT UNIQUE NOT NULL,
  merchant_password TEXT NOT NULL,
  
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT NOT NULL,
  nid_number TEXT NOT NULL,
  address TEXT NOT NULL,
  
  business_name TEXT,
  trading_experience TEXT NOT NULL,
  
  preferred_tokens TEXT[] NOT NULL DEFAULT '{}',
  payment_methods JSONB NOT NULL DEFAULT '[]',
  
  nid_document_url TEXT NOT NULL,
  selfie_url TEXT NOT NULL,
  
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  rejection_reason TEXT,
  reviewed_by UUID REFERENCES auth.users(id),
  reviewed_at TIMESTAMPTZ,
  
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_merchant_applications_email ON p2p_merchant_applications(email);
CREATE INDEX IF NOT EXISTS idx_merchant_applications_status ON p2p_merchant_applications(status);

-- ============================================================================
-- PART 7: admin_users table
-- ============================================================================
CREATE TABLE IF NOT EXISTS admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  role TEXT DEFAULT 'admin' CHECK (role IN ('admin', 'super_admin')),
  is_active BOOLEAN DEFAULT true,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index
CREATE INDEX IF NOT EXISTS idx_admin_users_email ON admin_users(email);

-- Insert initial admin users
INSERT INTO admin_users (email, full_name, role, is_active, created_at) VALUES
  ('iriyadh25@gmail.com', 'Admin 1', 'super_admin', true, NOW()),
  ('ssraboni833@gmail.com', 'Admin 2', 'admin', true, NOW()),
  ('aksharanahiyan@gmail.com', 'Admin 3', 'admin', true, NOW()),
  ('iriyadh30@gmail.com', 'Admin 4', 'admin', true, NOW())
ON CONFLICT (email) DO NOTHING;

-- ============================================================================
-- PART 8: admin_activity_log table
-- ============================================================================
CREATE TABLE IF NOT EXISTS admin_activity_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_email TEXT NOT NULL,
  action TEXT NOT NULL,
  details JSONB,
  ip_address TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_admin_activity_log_email ON admin_activity_log(admin_email);
CREATE INDEX IF NOT EXISTS idx_admin_activity_log_created_at ON admin_activity_log(created_at DESC);

-- ============================================================================
-- PART 9: RLS Policies
-- ============================================================================

-- Merchants
ALTER TABLE p2p_merchants ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view approved merchants" ON p2p_merchants 
  FOR SELECT USING (status = 'approved');

CREATE POLICY "Users can insert own merchant profile" ON p2p_merchants 
  FOR INSERT WITH CHECK (user_id = auth.uid());

-- Orders
ALTER TABLE p2p_orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Order participants can view" ON p2p_orders 
  FOR SELECT USING (
    user_id = auth.uid() OR 
    merchant_id IN (SELECT id FROM p2p_merchants WHERE user_id = auth.uid())
  );

CREATE POLICY "Users can create orders" ON p2p_orders 
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Participants can update orders" ON p2p_orders 
  FOR UPDATE USING (
    user_id = auth.uid() OR 
    merchant_id IN (SELECT id FROM p2p_merchants WHERE user_id = auth.uid())
  );

-- Messages
ALTER TABLE p2p_order_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Order participants can view messages" ON p2p_order_messages 
  FOR SELECT USING (
    order_id IN (
      SELECT id FROM p2p_orders 
      WHERE user_id = auth.uid() OR 
            merchant_id IN (SELECT id FROM p2p_merchants WHERE user_id = auth.uid())
    )
  );

CREATE POLICY "Participants can send messages" ON p2p_order_messages 
  FOR INSERT WITH CHECK (
    sender_id = auth.uid() AND
    order_id IN (
      SELECT id FROM p2p_orders 
      WHERE user_id = auth.uid() OR 
            merchant_id IN (SELECT id FROM p2p_merchants WHERE user_id = auth.uid())
    )
  );

-- Applications
ALTER TABLE p2p_merchant_applications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can submit applications" ON p2p_merchant_applications
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Admins can view applications" ON p2p_merchant_applications
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE email = (SELECT email FROM auth.users WHERE id = auth.uid())
      AND is_active = true
    )
  );

CREATE POLICY "Admins can update applications" ON p2p_merchant_applications
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE email = (SELECT email FROM auth.users WHERE id = auth.uid())
      AND is_active = true
    )
  );

-- Admin users
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can check admin status" ON admin_users
  FOR SELECT USING (auth.uid() IS NOT NULL);

-- ============================================================================
-- PART 10: Functions
-- ============================================================================

-- Check if user is admin
CREATE OR REPLACE FUNCTION is_admin(user_email TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM admin_users
    WHERE email = user_email
    AND is_active = true
  );
END;
$$;

-- Log admin activity
CREATE OR REPLACE FUNCTION log_admin_activity(
  action_name TEXT,
  action_details JSONB DEFAULT '{}'
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  user_email TEXT;
BEGIN
  SELECT email INTO user_email
  FROM auth.users
  WHERE id = auth.uid();
  
  IF user_email IS NOT NULL THEN
    INSERT INTO admin_activity_log (admin_email, action, details)
    VALUES (user_email, action_name, action_details);
  END IF;
END;
$$;

-- Approve merchant application
CREATE OR REPLACE FUNCTION approve_merchant_application(
  application_id UUID,
  admin_user_id UUID
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_application RECORD;
  v_merchant_user_id UUID;
  v_merchant_id UUID;
  v_admin_email TEXT;
BEGIN
  -- Get admin email
  SELECT email INTO v_admin_email FROM auth.users WHERE id = admin_user_id;
  
  -- Check if user is admin
  IF NOT is_admin(v_admin_email) THEN
    RAISE EXCEPTION 'Access denied: User is not an admin';
  END IF;

  -- Get application
  SELECT * INTO v_application
  FROM p2p_merchant_applications
  WHERE id = application_id AND status = 'pending';

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Application not found or already processed';
  END IF;

  -- Create placeholder user
  v_merchant_user_id := gen_random_uuid();

  -- Create merchant
  INSERT INTO p2p_merchants (
    user_id, merchant_id, merchant_password, full_name, email,
    phone_numbers, country, document_type, national_id,
    wallet_address, supported_chains, supported_tokens,
    payment_methods, status, min_order_amount, max_order_amount,
    created_at, updated_at
  ) VALUES (
    v_merchant_user_id, v_application.merchant_id, v_application.merchant_password,
    v_application.full_name, v_application.email, ARRAY[v_application.phone],
    'Bangladesh', 'nid', v_application.nid_number, '',
    ARRAY['Arc Testnet', 'Base', 'Optimism', 'Arbitrum'],
    v_application.preferred_tokens, v_application.payment_methods,
    'approved', 50, 50000, NOW(), NOW()
  ) RETURNING id INTO v_merchant_id;

  -- Update application
  UPDATE p2p_merchant_applications
  SET status = 'approved', reviewed_by = admin_user_id, 
      reviewed_at = NOW(), updated_at = NOW()
  WHERE id = application_id;

  -- Log activity
  PERFORM log_admin_activity('approve_merchant_application',
    jsonb_build_object('application_id', application_id, 
                       'merchant_id', v_application.merchant_id,
                       'merchant_email', v_application.email));

  RETURN v_merchant_id;
END;
$$;

-- Reject merchant application
CREATE OR REPLACE FUNCTION reject_merchant_application(
  application_id UUID,
  admin_user_id UUID,
  reason TEXT
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_admin_email TEXT;
  v_application_email TEXT;
BEGIN
  -- Get admin email
  SELECT email INTO v_admin_email FROM auth.users WHERE id = admin_user_id;
  
  -- Check if user is admin
  IF NOT is_admin(v_admin_email) THEN
    RAISE EXCEPTION 'Access denied: User is not an admin';
  END IF;

  -- Get application email
  SELECT email INTO v_application_email
  FROM p2p_merchant_applications WHERE id = application_id;

  -- Update application
  UPDATE p2p_merchant_applications
  SET status = 'rejected', rejection_reason = reason,
      reviewed_by = admin_user_id, reviewed_at = NOW(), updated_at = NOW()
  WHERE id = application_id AND status = 'pending';

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Application not found or already processed';
  END IF;

  -- Log activity
  PERFORM log_admin_activity('reject_merchant_application',
    jsonb_build_object('application_id', application_id,
                       'merchant_email', v_application_email,
                       'reason', reason));
END;
$$;

-- Increment merchant stats (for completed orders)
CREATE OR REPLACE FUNCTION increment_merchant_stats(
  merchant_id_param UUID,
  order_amount DECIMAL
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE p2p_merchants
  SET 
    total_orders_completed = total_orders_completed + 1,
    total_volume_usd = total_volume_usd + order_amount,
    success_rate = CASE 
      WHEN total_orders_completed + 1 > 0 
      THEN ((success_rate * total_orders_completed + 100.0) / (total_orders_completed + 1))::DECIMAL(5,2)
      ELSE 100.0
    END,
    updated_at = NOW()
  WHERE id = merchant_id_param;
END;
$$;

-- ============================================================================
-- PART 11: Storage Setup
-- ============================================================================
-- Note: Storage bucket must be created manually in Supabase Dashboard
-- Bucket name: p2p-merchant-docs
-- Public: NO (private)
-- Allowed MIME types: image/jpeg, image/png, image/webp
-- Max file size: 5MB

-- ============================================================================
-- SUCCESS MESSAGE
-- ============================================================================
DO $$
BEGIN
  RAISE NOTICE '✅ ✅ ✅ DATABASE SETUP COMPLETE! ✅ ✅ ✅';
  RAISE NOTICE '';
  RAISE NOTICE 'Created tables:';
  RAISE NOTICE '  - p2p_merchants';
  RAISE NOTICE '  - p2p_orders';
  RAISE NOTICE '  - p2p_order_messages';
  RAISE NOTICE '  - p2p_merchant_applications';
  RAISE NOTICE '  - admin_users (4 admins added)';
  RAISE NOTICE '  - admin_activity_log';
  RAISE NOTICE '';
  RAISE NOTICE 'Admin users added:';
  RAISE NOTICE '  - iriyadh25@gmail.com (super_admin)';
  RAISE NOTICE '  - ssraboni833@gmail.com';
  RAISE NOTICE '  - aksharanahiyan@gmail.com';
  RAISE NOTICE '  - iriyadh30@gmail.com';
  RAISE NOTICE '';
  RAISE NOTICE 'Next step: Create storage bucket "p2p-merchant-docs" in Supabase Dashboard';
  RAISE NOTICE '';
  RAISE NOTICE 'All set! Your P2P system is ready to use! 🚀';
END $$;
