/**
 * Test actual transaction with different amounts
 * to find the exact threshold
 */

import { initiateUserControlledWalletsClient } from '@circle-fin/user-controlled-wallets';
import dotenv from 'dotenv';
import { resolve } from 'path';

dotenv.config({ path: resolve(__dirname, '../.env.local') });

const circleClient = initiateUserControlledWalletsClient({
  apiKey: process.env.CIRCLE_API_KEY!,
});

const TEST_USER_ID = '96afe666-3b53-4b57-8014-8248dac82331';

async function testTransactionThreshold() {
  try {
    console.log('🧪 Testing transaction thresholds...\n');

    const tokenRes = await circleClient.createUserToken({ userId: TEST_USER_ID });
    const userToken = tokenRes.data?.userToken;

    if (!userToken) {
      throw new Error('Failed to create user token');
    }

    const walletsRes = await circleClient.listWallets({ userToken });
    const wallets = walletsRes.data?.wallets || [];
    const sepoliaWallet = wallets.find((w: any) => w.blockchain === 'ETH-SEPOLIA');

    if (!sepoliaWallet) {
      throw new Error('No Sepolia wallet found');
    }

    // Get current balance
    const balRes = await circleClient.getWalletTokenBalance({
      userToken,
      walletId: sepoliaWallet.id,
    });

    const balances = balRes.data?.tokenBalances || [];
    const usdcBalance = balances.find((b: any) =>
      b.token?.symbol === 'USDC' && !b.token?.isNative
    );

    if (!usdcBalance) {
      throw new Error('No USDC balance found');
    }

    const totalBalance = parseFloat(usdcBalance.amount);
    const tokenId = usdcBalance.token.id;

    console.log('💰 Current USDC Balance:', totalBalance);
    console.log('📍 Wallet:', sepoliaWallet.address);
    console.log('');

    // Test different amounts
    const testAmounts = [
      0.1,   // Very small
      1.0,   // Small
      5.0,   // Medium
      10.0,  // Large
      totalBalance * 0.5,  // 50%
      totalBalance * 0.75, // 75%
      totalBalance * 0.9,  // 90%
      totalBalance * 0.95, // 95%
      totalBalance - 5,    // Balance - $5
      totalBalance - 3,    // Balance - $3
      totalBalance - 2,    // Balance - $2
      totalBalance - 1,    // Balance - $1
      totalBalance - 0.5,  // Balance - $0.50
    ];

    console.log('Testing different amounts:\n');

    for (const amount of testAmounts) {
      if (amount <= 0 || amount > totalBalance) continue;

      try {
        console.log(`💸 Testing: $${amount.toFixed(2)} (${((amount / totalBalance) * 100).toFixed(1)}% of balance)`);

        const transferRes = await circleClient.createTransaction({
          userToken,
          walletId: sepoliaWallet.id,
          destinationAddress: '0x000000000000000000000000000000000000dEaD',
          tokenId,
          amounts: [amount.toFixed(6)],
          fee: { type: 'level', config: { feeLevel: 'MEDIUM' } } as any,
        });

        if (transferRes.data?.challengeId) {
          console.log(`   ✅ SUCCESS - Challenge created: ${transferRes.data.challengeId}`);
          console.log(`   📊 This means you can safely send up to $${amount.toFixed(2)}`);
          console.log(`   ⛽ Gas reserve needed: ~$${(totalBalance - amount).toFixed(2)}\n`);
        } else {
          console.log(`   ❌ FAILED - No challenge created\n`);
        }

      } catch (error: any) {
        const errorMsg = error?.response?.data?.message || error.message;
        
        if (errorMsg.includes('insufficient')) {
          console.log(`   ❌ INSUFFICIENT - Need more reserve`);
          console.log(`   ⛽ Suggested reserve: $${(totalBalance - amount + 1).toFixed(2)}\n`);
        } else {
          console.log(`   ❌ ERROR: ${errorMsg}\n`);
        }
      }

      // Small delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    console.log('\n🎯 Recommendation:');
    console.log(`   Safe max to send: $${(totalBalance - 2).toFixed(2)}`);
    console.log(`   Gas reserve: $2.00`);

  } catch (error: any) {
    console.error('❌ Error:', error.message);
  }
}

testTransactionThreshold();
