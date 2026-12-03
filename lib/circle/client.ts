import { initiateUserControlledWalletsClient } from '@circle-fin/user-controlled-wallets';

const CIRCLE_API_KEY = process.env.CIRCLE_API_KEY || '';

export const circleClient = CIRCLE_API_KEY 
  ? initiateUserControlledWalletsClient({ apiKey: CIRCLE_API_KEY })
  : null;

export const CIRCLE_APP_ID = process.env.NEXT_PUBLIC_CIRCLE_APP_ID || '';

/** Arc Testnet blockchain identifier for Circle SDK */
export const ARC_BLOCKCHAIN = 'ARC-TESTNET' as const;

/** Check if Circle client is configured */
export function getCircleClient() {
  if (!circleClient) {
    throw new Error('Circle API not configured. Set CIRCLE_API_KEY environment variable.');
  }
  return circleClient;
}
