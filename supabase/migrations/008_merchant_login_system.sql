-- ============================================================================
-- LumiaPay — Merchant Login System
-- Migration 008
-- Created: 2025-01-19
-- 
-- CONTENTS:
--   - Add merchant_id and merchant_password to p2p_merchants table
--   - Create p2p_merchant_applications table for new applications
--   - Application review workflow
-- ============================================================================

-- ─── Add Merchant Credentials to p2p_merchants ──────────────────────────────
ALTER TABLE p2p_merchants 
  ADD COLUMN IF NOT EXISTS merchant_id TEXT UNIQUE,
  ADD COLUMN IF NOT EXISTS merchant_password TEXT,
  ADD COLUMN IF NOT EXISTS email TEXT;

-- Create index for faster merchant_id lookups
CREATE INDEX IF NOT EXISTS idx_p2p_merchants_merchant_id ON p2p_merchants(merchant_id);

-- ─── Create Merchant Applications Table ─────────────────────────────────────
CREATE TABLE IF NOT EXISTS p2p_merchant_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  merchant_id TEXT UNIQUE NOT NULL,
  merchant_password TEXT NOT NULL,
  
  -- Personal Information
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT NOT NULL,
  nid_number TEXT NOT NULL,
  address TEXT NOT NULL,
  
  -- Business Information
  business_name TEXT,
  trading_experience TEXT NOT NULL,
  
  -- Trading Preferences
  preferred_tokens TEXT[] NOT NULL DEFAULT '{}',
  payment_methods JSONB NOT NULL DEFAULT '[]',
  
  -- Documents
  nid_document_url TEXT NOT NULL,
  selfie_url TEXT NOT NULL,
  
  -- Status
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  rejection_reason TEXT,
  reviewed_by UUID REFERENCES auth.users(id),
  reviewed_at TIMESTAMPTZ,
  
  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── Indexes ────────────────────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_merchant_applications_email ON p2p_merchant_applications(email);
CREATE INDEX IF NOT EXISTS idx_merchant_applications_status ON p2p_merchant_applications(status);
CREATE INDEX IF NOT EXISTS idx_merchant_applications_created_at ON p2p_merchant_applications(created_at DESC);

-- ─── RLS Policies ───────────────────────────────────────────────────────────
ALTER TABLE p2p_merchant_applications ENABLE ROW LEVEL SECURITY;

-- Public can insert new applications
CREATE POLICY "Anyone can submit merchant applications"
  ON p2p_merchant_applications
  FOR INSERT
  WITH CHECK (true);

-- Only admins can view and update applications
CREATE POLICY "Admins can view all applications"
  ON p2p_merchant_applications
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND auth.users.raw_user_meta_data->>'role' = 'admin'
    )
  );

CREATE POLICY "Admins can update applications"
  ON p2p_merchant_applications
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND auth.users.raw_user_meta_data->>'role' = 'admin'
    )
  );

-- ─── Function: Approve Merchant Application ─────────────────────────────────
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
BEGIN
  -- Get application details
  SELECT * INTO v_application
  FROM p2p_merchant_applications
  WHERE id = application_id
  AND status = 'pending';

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Application not found or already processed';
  END IF;

  -- Create auth user for merchant (if needed)
  -- For now, we'll use a placeholder user_id
  -- In production, you'd create an actual auth user here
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
    '', -- Wallet address to be added later
    ARRAY['Arc Testnet', 'Base', 'Optimism', 'Arbitrum'], -- Default chains
    v_application.preferred_tokens,
    v_application.payment_methods,
    'approved',
    50, -- Default min order
    50000, -- Default max order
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

  -- TODO: Send email to merchant with credentials

  RETURN v_merchant_id;
END;
$$;

-- ─── Function: Reject Merchant Application ──────────────────────────────────
CREATE OR REPLACE FUNCTION reject_merchant_application(
  application_id UUID,
  admin_user_id UUID,
  reason TEXT
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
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

  -- TODO: Send email to applicant with rejection reason
END;
$$;

-- ─── Admin View: Pending Applications ───────────────────────────────────────
CREATE OR REPLACE VIEW admin_pending_applications AS
SELECT 
  id,
  merchant_id,
  full_name,
  email,
  phone,
  nid_number,
  trading_experience,
  preferred_tokens,
  payment_methods,
  nid_document_url,
  selfie_url,
  created_at
FROM p2p_merchant_applications
WHERE status = 'pending'
ORDER BY created_at ASC;

-- ─── Verification ───────────────────────────────────────────────────────────
DO $$
BEGIN
  RAISE NOTICE 'Merchant Login System migration completed successfully';
  RAISE NOTICE 'Added: merchant_id, merchant_password columns to p2p_merchants';
  RAISE NOTICE 'Created: p2p_merchant_applications table';
  RAISE NOTICE 'Created: approve_merchant_application() function';
  RAISE NOTICE 'Created: reject_merchant_application() function';
  RAISE NOTICE 'Created: admin_pending_applications view';
END $$;
