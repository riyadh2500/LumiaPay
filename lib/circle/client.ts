import { initiateUserControlledWalletsClient } from '@circle-fin/user-controlled-wallets';

const CIRCLE_API_KEY = process.env.CIRCLE_API_KEY || '';

let circleClientInstance: ReturnType<typeof initiateUserControlledWalletsClient> | null = null;

export const CIRCLE_APP_ID = process.env.NEXT_PUBLIC_CIRCLE_APP_ID || '';

/** Arc Testnet blockchain identifier for Circle SDK */
export const ARC_BLOCKCHAIN = 'ARC-TESTNET' as const;

/** Check if Circle client is configured */
export function getCircleClient() {
  if (!CIRCLE_API_KEY) {
    throw new Error('Circle API not configured. Set CIRCLE_API_KEY environment variable.');
  }
  
  if (!circleClientInstance) {
    circleClientInstance = initiateUserControlledWalletsClient({ apiKey: CIRCLE_API_KEY });
  }
  
  return circleClientInstance;
}

/** Legacy export for backwards compatibility - deprecated, use getCircleClient() */
export const circleClient = null;
