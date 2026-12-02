-- ============================================================================
-- LumiaPay — P2P Merchant Stats Function
-- Migration 007
-- Created: 2025-01-19
-- 
-- CONTENTS:
--   - Function to increment merchant statistics
--   - Automatically called when orders are completed
-- ============================================================================

-- ─── Increment Merchant Stats Function ─────────────────────────────────────
CREATE OR REPLACE FUNCTION increment_merchant_stats(
  merchant_id UUID,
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
  WHERE id = merchant_id;
END;
$$;

-- ─── Automatically Update Merchant Stats on Order Completion ────────────────
CREATE OR REPLACE FUNCTION update_merchant_stats_on_order_complete()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Only update stats when order status changes to completed
  IF NEW.status = 'completed' AND OLD.status != 'completed' THEN
    UPDATE p2p_merchants
    SET 
      total_orders_completed = total_orders_completed + 1,
      total_volume_usd = total_volume_usd + NEW.fiat_amount,
      success_rate = CASE 
        WHEN total_orders_completed + 1 > 0 
        THEN ((success_rate * total_orders_completed + 100.0) / (total_orders_completed + 1))::DECIMAL(5,2)
        ELSE 100.0
      END,
      updated_at = NOW()
    WHERE id = NEW.merchant_id;
  END IF;
  
  RETURN NEW;
END;
$$;

-- ─── Create Trigger ─────────────────────────────────────────────────────────
DROP TRIGGER IF EXISTS trigger_update_merchant_stats ON p2p_orders;

CREATE TRIGGER trigger_update_merchant_stats
  AFTER UPDATE OF status ON p2p_orders
  FOR EACH ROW
  WHEN (NEW.status = 'completed' AND OLD.status IS DISTINCT FROM 'completed')
  EXECUTE FUNCTION update_merchant_stats_on_order_complete();

-- ─── Verification ───────────────────────────────────────────────────────────
DO $$
BEGIN
  RAISE NOTICE 'P2P Merchant Stats migration completed successfully';
  RAISE NOTICE 'Function created: increment_merchant_stats()';
  RAISE NOTICE 'Trigger created: trigger_update_merchant_stats';
  RAISE NOTICE 'Merchant statistics will now be automatically updated when orders complete';
END $$;
