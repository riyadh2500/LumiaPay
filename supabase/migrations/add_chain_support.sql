-- ============================================================================
-- Add multi-chain support to payments table
-- ============================================================================

-- Add chain_id column to store which blockchain the payment should use
ALTER TABLE payments 
ADD COLUMN IF NOT EXISTS chain_id TEXT NOT NULL DEFAULT 'arc-testnet';

-- Add index for faster chain-based queries
CREATE INDEX IF NOT EXISTS payments_chain_id_idx ON payments(chain_id);

-- Add comment for documentation
COMMENT ON COLUMN payments.chain_id IS 'Blockchain network for this payment (arc-testnet, eth-sepolia, arb-sepolia, base-sepolia, op-sepolia, matic-amoy, avax-fuji, monad-testnet)';

-- ============================================================================
-- Migration Complete
-- Users can now create payments on any supported chain
-- ============================================================================
