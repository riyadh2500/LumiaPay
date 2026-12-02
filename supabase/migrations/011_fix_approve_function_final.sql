-- Drop and recreate approve function with correct column names
DROP FUNCTION IF EXISTS approve_merchant_application(UUID, UUID);

CREATE OR REPLACE FUNCTION approve_merchant_application(
  application_id_param UUID,
  admin_user_id UUID
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  app_record RECORD;
  new_merchant_id UUID;
  result JSON;
BEGIN
  -- Get the application details
  SELECT * INTO app_record
  FROM p2p_merchant_applications
  WHERE id = application_id_param AND status = 'pending';

  IF NOT FOUND THEN
    RETURN json_build_object(
      'success', false,
      'error', 'Application not found or already processed'
    );
  END IF;

  -- Insert into p2p_merchants table with correct column names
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
    min_order_amount,
    max_order_amount,
    total_orders_completed,
    total_volume_usd,
    success_rate,
    status,
    created_at,
    updated_at
  ) VALUES (
    admin_user_id, -- Use admin's user_id who is approving
    app_record.merchant_id,
    app_record.merchant_password,
    app_record.full_name,
    app_record.email,
    ARRAY[app_record.phone], -- Convert single phone to array
    'Bangladesh', -- Default country
    'nid', -- Document type
    app_record.nid_number,
    '', -- Empty wallet address (to be added by merchant later)
    ARRAY['Arc Testnet', 'Base', 'Optimism', 'Arbitrum']::TEXT[], -- Default supported chains
    app_record.preferred_tokens,
    app_record.payment_methods,
    50.00, -- Min order amount
    50000.00, -- Max order amount
    0, -- Initial total orders
    0, -- Initial volume
    0, -- Initial success rate
    'approved',
    NOW(),
    NOW()
  )
  RETURNING id INTO new_merchant_id;

  -- Update application status
  UPDATE p2p_merchant_applications
  SET 
    status = 'approved',
    reviewed_by = admin_user_id,
    reviewed_at = NOW(),
    updated_at = NOW()
  WHERE id = application_id_param;

  result := json_build_object(
    'success', true,
    'merchant_id', new_merchant_id,
    'credentials', json_build_object(
      'merchant_id', app_record.merchant_id,
      'merchant_password', app_record.merchant_password
    )
  );

  RETURN result;

EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object(
      'success', false,
      'error', SQLERRM
    );
END;
$$;

-- Also recreate reject function
DROP FUNCTION IF EXISTS reject_merchant_application(UUID, UUID, TEXT);

CREATE OR REPLACE FUNCTION reject_merchant_application(
  application_id_param UUID,
  admin_user_id UUID,
  rejection_reason_param TEXT
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  app_record RECORD;
  result JSON;
BEGIN
  -- Get the application details
  SELECT * INTO app_record
  FROM p2p_merchant_applications
  WHERE id = application_id_param AND status = 'pending';

  IF NOT FOUND THEN
    RETURN json_build_object(
      'success', false,
      'error', 'Application not found or already processed'
    );
  END IF;

  -- Update application status
  UPDATE p2p_merchant_applications
  SET 
    status = 'rejected',
    rejection_reason = rejection_reason_param,
    reviewed_by = admin_user_id,
    reviewed_at = NOW(),
    updated_at = NOW()
  WHERE id = application_id_param;

  result := json_build_object(
    'success', true,
    'message', 'Application rejected successfully'
  );

  RETURN result;

EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object(
      'success', false,
      'error', SQLERRM
    );
END;
$$;
