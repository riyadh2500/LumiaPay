-- Add profile_picture_url column to p2p_merchants table

ALTER TABLE p2p_merchants 
ADD COLUMN IF NOT EXISTS profile_picture_url TEXT;

-- Add comment
COMMENT ON COLUMN p2p_merchants.profile_picture_url IS 'URL or data URI for merchant profile picture';
