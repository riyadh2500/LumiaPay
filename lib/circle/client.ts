import { initiateUserControlledWalletsClient } from '@circle-fin/user-controlled-wallets';

if (!process.env.CIRCLE_API_KEY) {
  throw new Error('CIRCLE_API_KEY is not set');
}

export const circleClient = initiateUserControlledWalletsClient({
  apiKey: process.env.CIRCLE_API_KEY,
});

export const CIRCLE_APP_ID = process.env.NEXT_PUBLIC_CIRCLE_APP_ID!;

/** Arc Testnet blockchain identifier for Circle SDK */
export const ARC_BLOCKCHAIN = 'ARC-TESTNET' as const;
