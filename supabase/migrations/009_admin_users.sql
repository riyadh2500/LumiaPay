-- ============================================================================
-- LumiaPay — Admin Users System
-- Migration 009
-- Created: 2025-01-19
-- 
-- CONTENTS:
--   - Admin users table
--   - Admin role management
--   - Initial admin emails
-- ============================================================================

-- ─── Create Admin Users Table ───────────────────────────────────────────────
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

-- ─── Indexes ────────────────────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_admin_users_email ON admin_users(email);
CREATE INDEX IF NOT EXISTS idx_admin_users_active ON admin_users(is_active) WHERE is_active = true;

-- ─── RLS Policies ───────────────────────────────────────────────────────────
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

-- Only authenticated users can read admin_users (to check if they're admin)
CREATE POLICY "Authenticated users can check admin status"
  ON admin_users
  FOR SELECT
  USING (auth.uid() IS NOT NULL);

-- Only super_admins can insert/update/delete admin users
CREATE POLICY "Super admins can manage admin users"
  ON admin_users
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE email = (SELECT email FROM auth.users WHERE id = auth.uid())
      AND role = 'super_admin'
      AND is_active = true
    )
  );

-- ─── Helper Function: Check if user is admin ────────────────────────────────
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

-- ─── Helper Function: Check if current user is admin ────────────────────────
CREATE OR REPLACE FUNCTION is_current_user_admin()
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  user_email TEXT;
BEGIN
  SELECT email INTO user_email
  FROM auth.users
  WHERE id = auth.uid();
  
  IF user_email IS NULL THEN
    RETURN false;
  END IF;
  
  RETURN is_admin(user_email);
END;
$$;

-- ─── Insert Initial Admin Users ─────────────────────────────────────────────
INSERT INTO admin_users (email, full_name, role, is_active, created_at) VALUES
  ('iriyadh25@gmail.com', 'Admin 1', 'super_admin', true, NOW()),
  ('ssraboni833@gmail.com', 'Admin 2', 'admin', true, NOW()),
  ('aksharanahiyan@gmail.com', 'Admin 3', 'admin', true, NOW()),
  ('iriyadh30@gmail.com', 'Admin 4', 'admin', true, NOW())
ON CONFLICT (email) DO NOTHING;

-- ─── Update RLS Policies for Applications ───────────────────────────────────
-- Drop old admin policies
DROP POLICY IF EXISTS "Admins can view all applications" ON p2p_merchant_applications;
DROP POLICY IF EXISTS "Admins can update applications" ON p2p_merchant_applications;

-- Create new policies using admin_users table
CREATE POLICY "Admin users can view all applications"
  ON p2p_merchant_applications
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE email = (SELECT email FROM auth.users WHERE id = auth.uid())
      AND is_active = true
    )
  );

CREATE POLICY "Admin users can update applications"
  ON p2p_merchant_applications
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE email = (SELECT email FROM auth.users WHERE id = auth.uid())
      AND is_active = true
    )
  );

-- ─── Admin Activity Log ─────────────────────────────────────────────────────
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

-- ─── Function: Log Admin Activity ───────────────────────────────────────────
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

-- ─── Update approve/reject functions to log activity ────────────────────────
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
  SELECT email INTO v_admin_email
  FROM auth.users
  WHERE id = admin_user_id;
  
  -- Check if user is admin
  IF NOT is_admin(v_admin_email) THEN
    RAISE EXCEPTION 'Access denied: User is not an admin';
  END IF;

  -- Get application details
  SELECT * INTO v_application
  FROM p2p_merchant_applications
  WHERE id = application_id
  AND status = 'pending';

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Application not found or already processed';
  END IF;

  -- Create auth user for merchant (placeholder)
  v_merchant_user_id := gen_random_uuid();

  -- Create merchant account
  INSERT INTO p2p_merchants (
    user_id,
    merchant_id,
    merchant_password,
    full_name,
    email,
    phone_numbers,
    country,
    document_type,
    national_id,
    wallet_address,
    supported_chains,
    supported_tokens,
    payment_methods,
    status,
    min_order_amount,
    max_order_amount,
    created_at,
    updated_at
  ) VALUES (
    v_merchant_user_id,
    v_application.merchant_id,
    v_application.merchant_password,
    v_application.full_name,
    v_application.email,
    ARRAY[v_application.phone],
    'Bangladesh',
    'nid',
    v_application.nid_number,
    '',
    ARRAY['Arc Testnet', 'Base', 'Optimism', 'Arbitrum'],
    v_application.preferred_tokens,
    v_application.payment_methods,
    'approved',
    50,
    50000,
    NOW(),
    NOW()
  )
  RETURNING id INTO v_merchant_id;

  -- Update application status
  UPDATE p2p_merchant_applications
  SET 
    status = 'approved',
    reviewed_by = admin_user_id,
    reviewed_at = NOW(),
    updated_at = NOW()
  WHERE id = application_id;

  -- Log admin activity
  PERFORM log_admin_activity(
    'approve_merchant_application',
    jsonb_build_object(
      'application_id', application_id,
      'merchant_id', v_application.merchant_id,
      'merchant_email', v_application.email
    )
  );

  RETURN v_merchant_id;
END;
$$;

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
  SELECT email INTO v_admin_email
  FROM auth.users
  WHERE id = admin_user_id;
  
  -- Check if user is admin
  IF NOT is_admin(v_admin_email) THEN
    RAISE EXCEPTION 'Access denied: User is not an admin';
  END IF;

  -- Get application email for logging
  SELECT email INTO v_application_email
  FROM p2p_merchant_applications
  WHERE id = application_id;

  UPDATE p2p_merchant_applications
  SET 
    status = 'rejected',
    rejection_reason = reason,
    reviewed_by = admin_user_id,
    reviewed_at = NOW(),
    updated_at = NOW()
  WHERE id = application_id
  AND status = 'pending';

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Application not found or already processed';
  END IF;

  -- Log admin activity
  PERFORM log_admin_activity(
    'reject_merchant_application',
    jsonb_build_object(
      'application_id', application_id,
      'merchant_email', v_application_email,
      'reason', reason
    )
  );
END;
$$;

-- ─── Verification ───────────────────────────────────────────────────────────
DO $$
BEGIN
  RAISE NOTICE 'Admin Users System migration completed successfully';
  RAISE NOTICE 'Created: admin_users table';
  RAISE NOTICE 'Created: admin_activity_log table';
  RAISE NOTICE 'Added: 4 initial admin users';
  RAISE NOTICE 'Created: is_admin() and is_current_user_admin() functions';
  RAISE NOTICE 'Updated: approve/reject functions with admin checks';
END $$;
