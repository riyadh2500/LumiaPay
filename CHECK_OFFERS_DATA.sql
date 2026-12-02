-- Run this in Supabase SQL Editor to check your offers data

-- Check offers with merchant data
SELECT 
  o.id,
  o.merchant_id,
  o.offer_type,
  o.token,
  o.crypto_amount,
  o.price,
  o.payment_method,
  m.full_name,
  m.profile_picture_url,
  m.phone_numbers
FROM p2p_offers o
LEFT JOIN p2p_merchants m ON o.merchant_id = m.merchant_id
WHERE o.merchant_id = 'LMP078274746'
ORDER BY o.created_at DESC;

-- Check if profile_picture_url column exists
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'p2p_merchants' 
AND column_name = 'profile_picture_url';

-- Check merchant profile data
SELECT 
  merchant_id,
  full_name,
  profile_picture_url,
  payment_methods
FROM p2p_merchants
WHERE merchant_id = 'LMP078274746';
