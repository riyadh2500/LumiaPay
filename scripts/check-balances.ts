/**
 * Check all wallet balances for a user
 * Usage: npx tsx scripts/check-balances.ts [userId]
 */

import { initiateUserControlledWalletsClient } from '@circle-fin/user-controlled-wallets';
import dotenv from 'dotenv';
import { resolve } from 'path';

dotenv.config({ path: resolve(__dirname, '../.env.local') });

const circleClient = initiateUserControlledWalletsClient({
  apiKey: process.env.CIRCLE_API_KEY!,
});

// Default test user
const DEFAULT_USER_ID = '96afe666-3b53-4b57-8014-8248dac82331'; // ssraboni833@gmail.com

async function checkBalances(userId: string) {
  try {
    console.log('💰 Checking wallet balances...\n');

    const tokenRes = await circleClient.createUserToken({ userId });
    const userToken = tokenRes.data?.userToken;

    if (!userToken) {
      throw new Error('Failed to create user token');
    }

    const walletsRes = await circleClient.listWallets({ userToken });
    const wallets = walletsRes.data?.wallets || [];

    console.log(`Found ${wallets.length} wallets:\n`);

    for (const wallet of wallets) {
      console.log(`\n📍 ${wallet.blockchain}`);
      console.log(`   Address: ${wallet.address}`);

      const balRes = await circleClient.getWalletTokenBalance({
        userToken,
        walletId: wallet.id,
      });

      const balances = balRes.data?.tokenBalances || [];
      const hasBalance = balances.some((b: any) => parseFloat(b.amount || '0') > 0);

      if (hasBalance) {
        balances.forEach((b: any) => {
          const amount = parseFloat(b.amount || '0');
          if (amount > 0) {
            console.log(`   ${b.token?.symbol}: ${b.amount}`);
          }
        });
      } else {
        console.log('   (No balance)');
      }
    }

    console.log('\n✅ Done!\n');

  } catch (error: any) {
    console.error('❌ Error:', error.message);
  }
}

const userId = process.argv[2] || DEFAULT_USER_ID;
checkBalances(userId);
